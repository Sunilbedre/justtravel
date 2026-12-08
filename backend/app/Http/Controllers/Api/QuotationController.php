<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Quotation;
use App\Services\AuditLogger;
use App\Services\PdfGeneratorService;
use App\Services\WebhookDispatcherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuotationController extends Controller
{
    public function showByToken(string $token): JsonResponse
    {
        $quotation = Quotation::where('access_token', $token)
            ->with(['versions', 'package:id,title,slug,hero_image,duration_nights,duration_days', 'enquiry'])
            ->firstOrFail();

        if ($quotation->status === 'sent') {
            $quotation->update(['status' => 'viewed']);
        }

        return response()->json([
            'quotation' => $quotation,
            'latest_version' => $quotation->versions->first(),
        ]);
    }

    public function accept(Request $request, string $token, WebhookDispatcherService $webhooks): JsonResponse
    {
        $quotation = Quotation::where('access_token', $token)->with('versions')->firstOrFail();

        if ($quotation->converted_booking_id) {
            $existing = Booking::find($quotation->converted_booking_id);
            return response()->json(['quotation' => $quotation, 'booking' => $existing?->makeVisible('access_token')]);
        }

        $version = $quotation->versions->first();
        if (!$version) {
            return response()->json(['message' => 'Quotation has no finalized version.'], 422);
        }

        $booking = DB::transaction(function () use ($quotation, $version) {
            $customer = $quotation->customer_id
                ? Customer::find($quotation->customer_id)
                : Customer::firstOrCreate(
                    ['email' => strtolower($quotation->customer_email)],
                    ['name' => $quotation->customer_name, 'phone' => $quotation->customer_phone]
                );

            $nextId = (Booking::max('id') ?? 0) + 1;
            $ref = 'JT-' . now()->format('Y') . '-' . str_pad((string) $nextId, 5, '0', STR_PAD_LEFT);

            $total = (float) $version->total_amount;
            $deposit = min($total, (float) $version->deposit_amount ?: 25000);
            $base = max(0, $total - (float) $version->taxes_amount + (float) $version->discount_amount);

            $booking = Booking::create([
                'booking_ref' => $ref,
                'booking_mode' => 'custom',
                'package_id' => $quotation->package_id,
                'quotation_id' => $quotation->id,
                'customer_id' => $customer->id,
                'travel_date' => $quotation->travel_start_date,
                'return_date' => $quotation->travel_end_date,
                'adults' => $quotation->adults,
                'children' => $quotation->children,
                'child_ages' => $quotation->child_ages ?? [],
                'pricing_snapshot' => [
                    'quotation_ref' => $quotation->reference_code,
                    'version' => $version->version_number,
                    'breakdown' => $version->pricing_breakdown,
                    'payment_schedule' => $version->payment_schedule,
                    'total_amount' => $total,
                    'deposit_amount' => $deposit,
                ],
                'base_amount' => $base,
                'addons_amount' => 0,
                'discount_amount' => (float) $version->discount_amount,
                'tax_amount' => (float) $version->taxes_amount,
                'total_amount' => $total,
                'deposit_amount' => $deposit,
                'paid_amount' => 0,
                'balance_amount' => $total,
                'payment_type' => 'deposit',
                'status' => 'awaiting_payment',
                'primary_name' => $quotation->customer_name,
                'primary_email' => $quotation->customer_email,
                'primary_phone' => $quotation->customer_phone,
                'terms_accepted_at' => now(),
            ]);

            $quotation->update([
                'status' => 'converted',
                'accepted_at' => now(),
                'converted_booking_id' => $booking->id,
            ]);

            if ($quotation->enquiry) {
                $quotation->enquiry->update(['status' => 'won']);
            }

            return $booking;
        });

        AuditLogger::log('quotation.accepted', 'Quotation', $quotation->id, null, ['booking_ref' => $booking->booking_ref], $request);
        $webhooks->dispatch('quotation.accepted', [
            'quotation_ref' => $quotation->reference_code,
            'booking_ref' => $booking->booking_ref,
            'total_amount' => $booking->total_amount,
            'customer_email' => $quotation->customer_email,
        ], 'q_accept:' . $quotation->reference_code);

        return response()->json([
            'quotation' => $quotation->fresh(),
            'booking' => $booking->makeVisible('access_token'),
            'message' => 'Quotation accepted and converted to booking ' . $booking->booking_ref . '.',
        ]);
    }

    public function requestChanges(Request $request, string $token): JsonResponse
    {
        $data = $request->validate(['notes' => 'required|string|max:2000']);
        $quotation = Quotation::where('access_token', $token)->firstOrFail();

        $quotation->update([
            'status' => 'changes_requested',
            'change_request_notes' => $data['notes'],
        ]);

        return response()->json(['quotation' => $quotation, 'message' => 'Your change request has been sent to your travel consultant.']);
    }

    public function downloadPdf(string $token, PdfGeneratorService $pdf)
    {
        $quotation = Quotation::where('access_token', $token)->firstOrFail();
        return $pdf->quotation($quotation);
    }
}
