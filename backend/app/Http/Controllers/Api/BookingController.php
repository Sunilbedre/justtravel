<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Customer;
use App\Models\Departure;
use App\Models\Package;
use App\Models\Payment;
use App\Models\Traveller;
use App\Services\AuditLogger;
use App\Services\InventoryHoldService;
use App\Services\PdfGeneratorService;
use App\Services\PricingEngineService;
use App\Services\RazorpayService;
use App\Services\WebhookDispatcherService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function store(
        Request $request,
        PricingEngineService $pricing,
        InventoryHoldService $holds,
        WebhookDispatcherService $webhooks
    ): JsonResponse {
        $data = $request->validate([
            'package_id' => 'required|exists:packages,id',
            'departure_id' => 'nullable|exists:departures,id',
            'departure_city' => 'nullable|string|max:80',
            'travel_date' => 'nullable|date',
            'hotel_tier' => 'nullable|string|max:40',
            'room_selection' => 'nullable|string|max:80',
            'adults' => 'required|integer|min:1|max:30',
            'children' => 'integer|min:0|max:20',
            'child_ages' => 'nullable|array',
            'add_on_ids' => 'nullable|array',
            'coupon_code' => 'nullable|string|max:50',
            'payment_type' => 'nullable|string|in:full,deposit',
            'primary_name' => 'required|string|max:150',
            'primary_email' => 'required|email|max:160',
            'primary_phone' => 'required|string|max:30',
            'billing_address' => 'nullable|string|max:500',
            'gst_company' => 'nullable|string|max:160',
            'gst_number' => 'nullable|string|max:30',
            'special_requests' => 'nullable|string|max:2000',
            'terms_accepted' => 'accepted',
            'travellers' => 'nullable|array',
            'travellers.*.full_name' => 'required|string|max:150',
            'travellers.*.traveller_type' => 'required|string|in:adult,child,infant',
            'travellers.*.age' => 'nullable|integer|min:0|max:120',
            'travellers.*.gender' => 'nullable|string|max:20',
            'travellers.*.nationality' => 'nullable|string|max:80',
            'travellers.*.passport_number' => 'nullable|string|max:40',
            'travellers.*.passport_expiry' => 'nullable|date',
            'session_key' => 'nullable|string|max:120',
        ]);

        $package = Package::findOrFail($data['package_id']);
        $departure = !empty($data['departure_id']) ? Departure::findOrFail($data['departure_id']) : null;
        $mode = $departure ? 'instant' : $package->booking_mode;

        $calc = $pricing->calculate($package, $data);

        $booking = DB::transaction(function () use ($data, $package, $departure, $mode, $calc, $holds) {
            $customer = Customer::firstOrCreate(
                ['email' => strtolower($data['primary_email'])],
                [
                    'name' => $data['primary_name'],
                    'phone' => $data['primary_phone'],
                    'billing_address' => $data['billing_address'] ?? null,
                    'gst_company' => $data['gst_company'] ?? null,
                    'gstin' => $data['gst_number'] ?? null,
                ]
            );

            $nextId = (Booking::max('id') ?? 0) + 1;
            $ref = 'JT-' . now()->format('Y') . '-' . str_pad((string) $nextId, 5, '0', STR_PAD_LEFT);

            $couponId = $calc['applied_coupon']['id'] ?? null;
            if ($couponId) {
                Coupon::whereKey($couponId)->increment('used_count');
            }

            $travelDate = $departure ? $departure->departure_date : (!empty($data['travel_date']) ? Carbon::parse($data['travel_date']) : null);
            $returnDate = $departure ? $departure->return_date : ($travelDate ? $travelDate->copy()->addDays($package->duration_nights) : null);

            $initialStatus = $mode === 'instant' ? 'awaiting_payment' : 'pending_confirmation';

            $booking = Booking::create([
                'booking_ref' => $ref,
                'booking_mode' => $mode,
                'package_id' => $package->id,
                'departure_id' => $departure?->id,
                'customer_id' => $customer->id,
                'coupon_id' => $couponId,
                'departure_city' => $departure?->departure_city ?? ($data['departure_city'] ?? 'Bengaluru'),
                'travel_date' => $travelDate,
                'return_date' => $returnDate,
                'hotel_tier' => $data['hotel_tier'] ?? '4-star',
                'room_selection' => $data['room_selection'] ?? 'Twin Sharing',
                'adults' => $data['adults'],
                'children' => $data['children'] ?? 0,
                'child_ages' => $data['child_ages'] ?? [],
                'add_ons_snapshot' => $calc['selected_add_ons'] ?? [],
                'pricing_snapshot' => $calc,
                'base_amount' => $calc['base_amount'],
                'addons_amount' => $calc['addons_amount'],
                'discount_amount' => $calc['discount_amount'],
                'tax_amount' => $calc['tax_amount'],
                'total_amount' => $calc['total_amount'],
                'deposit_amount' => $calc['deposit_amount'],
                'paid_amount' => 0,
                'balance_amount' => $calc['total_amount'],
                'payment_type' => $data['payment_type'] ?? 'deposit',
                'status' => $initialStatus,
                'primary_name' => $data['primary_name'],
                'primary_email' => $data['primary_email'],
                'primary_phone' => $data['primary_phone'],
                'billing_address' => $data['billing_address'] ?? null,
                'gst_company' => $data['gst_company'] ?? null,
                'gst_number' => $data['gst_number'] ?? null,
                'special_requests' => $data['special_requests'] ?? null,
                'terms_accepted_at' => now(),
            ]);

            if (!empty($data['travellers'])) {
                foreach ($data['travellers'] as $t) {
                    Traveller::create([
                        'booking_id' => $booking->id,
                        'traveller_type' => $t['traveller_type'],
                        'full_name' => $t['full_name'],
                        'age' => $t['age'] ?? null,
                        'gender' => $t['gender'] ?? null,
                        'nationality' => $t['nationality'] ?? 'Indian',
                        'passport_number_encrypted' => $t['passport_number'] ?? null,
                        'passport_expiry' => $t['passport_expiry'] ?? null,
                    ]);
                }
            } else {
                Traveller::create([
                    'booking_id' => $booking->id,
                    'traveller_type' => 'adult',
                    'full_name' => $data['primary_name'],
                    'nationality' => 'Indian',
                ]);
            }

            if ($departure) {
                $seats = max(1, (int) $data['adults'] + (int) ($data['children'] ?? 0));
                $holds->holdSeats($departure->id, $seats, $data['session_key'] ?? $ref, $booking->id);
            }

            return $booking;
        });

        AuditLogger::log('booking.created', 'Booking', $booking->id, null, ['booking_ref' => $booking->booking_ref, 'mode' => $mode], $request);
        $webhooks->dispatch('booking.requested', [
            'booking_ref' => $booking->booking_ref,
            'booking_mode' => $booking->booking_mode,
            'status' => $booking->status,
            'total_amount' => $booking->total_amount,
            'primary_email' => $booking->primary_email,
            'primary_phone' => $booking->primary_phone,
        ], 'booking_req:' . $booking->booking_ref);

        return response()->json([
            'booking' => $booking->load(['package:id,title,slug,hero_image', 'departure', 'travellers', 'payments'])
                ->makeVisible('access_token'),
            'requires_supplier_confirmation' => $booking->status === 'pending_confirmation',
        ], 201);
    }

    /**
     * Booking refs are sequential and guessable, so they never grant access on their own.
     * A wrong or missing token gets the same 404 as an unknown ref.
     */
    private function ownedBooking(Request $request, string $bookingRef): Booking
    {
        $booking = Booking::where('booking_ref', $bookingRef)->first();
        $token = (string) $request->header('X-Booking-Token', '');

        abort_unless(
            $booking && $token !== '' && hash_equals((string) $booking->access_token, $token),
            404,
            'Booking not found.'
        );

        return $booking;
    }

    public function show(Request $request, string $bookingRef): JsonResponse
    {
        $booking = $this->ownedBooking($request, $bookingRef)
            ->load(['package:id,title,slug,hero_image,duration_nights,duration_days,cities_covered', 'departure', 'travellers', 'payments', 'refunds']);

        return response()->json(['booking' => $booking]);
    }

    public function createPaymentOrder(Request $request, string $bookingRef, RazorpayService $razorpay): JsonResponse
    {
        $booking = $this->ownedBooking($request, $bookingRef);

        if ($booking->status === 'pending_confirmation') {
            return response()->json([
                'message' => 'This request-to-book package requires supplier confirmation before collecting payment.',
            ], 422);
        }

        if ($booking->status === 'cancelled' || $booking->balance_amount <= 0) {
            return response()->json(['message' => 'No payable balance on this booking.'], 422);
        }

        $stage = $request->input('payment_stage', $booking->paid_amount > 0 ? 'balance' : $booking->payment_type);
        $amount = match ($stage) {
            'full' => (float) $booking->balance_amount,
            'balance' => (float) $booking->balance_amount,
            default => min((float) $booking->balance_amount, (float) $booking->deposit_amount ?: (float) $booking->balance_amount),
        };

        // Always prefixed with the booking, so one booking's key can never return another's payment.
        $clientKey = (string) $request->header('X-Idempotency-Key', '');
        $idempotencyKey = $booking->booking_ref . ':' . ($clientKey !== '' ? sha1($clientKey) : $stage . ':' . number_format($amount, 2, '.', ''));

        $existing = Payment::where('idempotency_key', $idempotencyKey)
            ->where('status', 'created')
            ->first();

        if ($existing) {
            return response()->json([
                'payment' => $existing,
                'razorpay_key' => $razorpay->publicKey(),
                'order' => ['id' => $existing->gateway_order_id, 'amount' => (int) round($existing->amount * 100), 'currency' => 'INR'],
            ]);
        }

        $order = $razorpay->createOrder($amount, $booking->booking_ref, [
            'booking_ref' => $booking->booking_ref,
            'stage' => $stage,
        ]);

        $payment = Payment::create([
            'booking_id' => $booking->id,
            'gateway' => 'razorpay',
            'gateway_order_id' => $order['id'],
            'idempotency_key' => $idempotencyKey,
            'amount' => $amount,
            'currency' => 'INR',
            'payment_stage' => $stage,
            'status' => 'created',
            'gateway_payload' => $order,
        ]);

        return response()->json([
            'payment' => $payment,
            'razorpay_key' => $razorpay->publicKey(),
            'order' => $order,
            'sandbox_mode' => !$razorpay->isLiveConfigured(),
        ]);
    }

    public function verifyPayment(
        Request $request,
        string $bookingRef,
        RazorpayService $razorpay,
        InventoryHoldService $holds,
        WebhookDispatcherService $webhooks
    ): JsonResponse {
        $owned = $this->ownedBooking($request, $bookingRef);

        $data = $request->validate([
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        if (!$razorpay->verifyPaymentSignature($data['razorpay_order_id'], $data['razorpay_payment_id'], $data['razorpay_signature'])) {
            Payment::where('booking_id', $owned->id)
                ->where('gateway_order_id', $data['razorpay_order_id'])
                ->where('status', 'created')
                ->update(['status' => 'failed']);
            return response()->json(['message' => 'Payment signature verification failed.'], 400);
        }

        $booking = DB::transaction(function () use ($bookingRef, $data, $holds) {
            $booking = Booking::where('booking_ref', $bookingRef)->lockForUpdate()->firstOrFail();
            $payment = Payment::where('booking_id', $booking->id)
                ->where('gateway_order_id', $data['razorpay_order_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ($payment->status === 'captured') {
                return $booking;
            }

            $receiptNo = 'RCP-' . now()->format('Y') . '-' . str_pad((string) $payment->id, 5, '0', STR_PAD_LEFT);
            $payment->update([
                'gateway_payment_id' => $data['razorpay_payment_id'],
                'status' => 'captured',
                'receipt_number' => $receiptNo,
                'verified_at' => now(),
            ]);

            $newPaid = round((float) $booking->paid_amount + (float) $payment->amount, 2);
            $newBalance = round(max(0, (float) $booking->total_amount - $newPaid), 2);
            $newStatus = $newBalance <= 0 ? 'confirmed' : 'partially_paid';

            $booking->update([
                'paid_amount' => $newPaid,
                'balance_amount' => $newBalance,
                'status' => $newStatus,
            ]);

            $holds->confirmHoldForBooking($booking);

            return $booking;
        });

        AuditLogger::log('payment.verified', 'Booking', $booking->id, null, ['payment_id' => $data['razorpay_payment_id'], 'status' => $booking->status], $request);
        $webhooks->dispatch('payment.received', [
            'booking_ref' => $booking->booking_ref,
            'paid_amount' => $booking->paid_amount,
            'balance_amount' => $booking->balance_amount,
            'status' => $booking->status,
            'gateway_payment_id' => $data['razorpay_payment_id'],
        ], 'pay:' . $data['razorpay_payment_id']);

        if ($booking->status === 'confirmed') {
            $webhooks->dispatch('booking.confirmed', [
                'booking_ref' => $booking->booking_ref,
                'primary_name' => $booking->primary_name,
                'primary_email' => $booking->primary_email,
                'total_amount' => $booking->total_amount,
            ], 'confirmed:' . $booking->booking_ref);
        }

        return response()->json([
            'booking' => $booking->fresh(['package:id,title,slug', 'departure', 'payments', 'travellers']),
            'message' => 'Payment verified and recorded.',
        ]);
    }

    public function razorpayWebhook(Request $request, RazorpayService $razorpay, InventoryHoldService $holds, WebhookDispatcherService $webhooks): JsonResponse
    {
        $signature = (string) $request->header('X-Razorpay-Signature', '');
        $raw = $request->getContent();

        if (!$razorpay->verifyWebhookSignature($raw, $signature)) {
            return response()->json(['message' => 'Invalid webhook signature.'], 401);
        }

        $payload = $request->all();
        $event = $payload['event'] ?? '';
        $entity = $payload['payload']['payment']['entity'] ?? [];
        $orderId = $entity['order_id'] ?? null;
        $paymentId = $entity['id'] ?? null;

        if ($event === 'payment.captured' && $orderId && $paymentId) {
            DB::transaction(function () use ($orderId, $paymentId, $entity, $holds, $webhooks) {
                $payment = Payment::where('gateway_order_id', $orderId)->lockForUpdate()->first();
                if (!$payment || $payment->status === 'captured') {
                    return;
                }
                $booking = Booking::whereKey($payment->booking_id)->lockForUpdate()->first();
                if (!$booking) {
                    return;
                }

                $payment->update([
                    'gateway_payment_id' => $paymentId,
                    'status' => 'captured',
                    'receipt_number' => 'RCP-' . now()->format('Y') . '-' . str_pad((string) $payment->id, 5, '0', STR_PAD_LEFT),
                    'gateway_payload' => $entity,
                    'verified_at' => now(),
                ]);

                $newPaid = round((float) $booking->paid_amount + (float) $payment->amount, 2);
                $newBalance = round(max(0, (float) $booking->total_amount - $newPaid), 2);
                $booking->update([
                    'paid_amount' => $newPaid,
                    'balance_amount' => $newBalance,
                    'status' => $newBalance <= 0 ? 'confirmed' : 'partially_paid',
                ]);
                $holds->confirmHoldForBooking($booking);
                $webhooks->dispatch('payment.received', ['booking_ref' => $booking->booking_ref, 'gateway_payment_id' => $paymentId], 'wh_pay:' . $paymentId);
            });
        } elseif ($event === 'payment.failed' && $orderId) {
            Payment::where('gateway_order_id', $orderId)->where('status', 'created')->update(['status' => 'failed', 'gateway_payload' => $entity]);
        }

        return response()->json(['received' => true]);
    }

    public function cancel(Request $request, string $bookingRef, InventoryHoldService $holds, WebhookDispatcherService $webhooks): JsonResponse
    {
        $booking = $this->ownedBooking($request, $bookingRef);
        $request->validate(['reason' => 'required|string|max:1000']);

        if ($booking->status === 'cancelled') {
            return response()->json(['message' => 'Booking is already cancelled.'], 422);
        }

        $daysBefore = $booking->travel_date ? max(0, (int) now()->startOfDay()->diffInDays($booking->travel_date->startOfDay(), false)) : 90;
        $total = (float) $booking->total_amount;
        $deposit = (float) $booking->deposit_amount;

        // Per Just Travel Charges & Cancellation Policy:
        if ($daysBefore >= 90) {
            $fee = max($deposit, round($total * 0.25, 2));
        } elseif ($daysBefore >= 60) {
            $fee = $deposit + round($total * 0.50, 2);
        } elseif ($daysBefore >= 45) {
            $fee = $deposit + round($total * 0.75, 2);
        } else {
            $fee = $total;
        }
        $fee = min($total, $fee);
        $refundEligible = max(0, round((float) $booking->paid_amount - $fee, 2));

        DB::transaction(function () use ($booking, $request, $fee, $refundEligible, $holds) {
            $holds->releaseBookingSeats($booking);
            $booking->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
                'cancellation_reason' => $request->input('reason'),
                'cancellation_fee' => $fee,
                'refund_eligible_amount' => $refundEligible,
            ]);
        });

        AuditLogger::log('booking.cancelled', 'Booking', $booking->id, null, ['fee' => $fee, 'refund_eligible' => $refundEligible], $request);
        $webhooks->dispatch('booking.cancelled', [
            'booking_ref' => $booking->booking_ref,
            'cancellation_fee' => $fee,
            'refund_eligible_amount' => $refundEligible,
        ], 'cancel:' . $booking->booking_ref);

        return response()->json([
            'booking' => $booking->fresh(),
            'days_before_departure' => $daysBefore,
            'cancellation_fee' => $fee,
            'refund_eligible_amount' => $refundEligible,
        ]);
    }

    public function voucherPdf(Request $request, string $bookingRef, PdfGeneratorService $pdf)
    {
        return $pdf->bookingVoucher($this->ownedBooking($request, $bookingRef));
    }

    public function invoicePdf(Request $request, string $bookingRef, PdfGeneratorService $pdf)
    {
        return $pdf->paymentInvoice($this->ownedBooking($request, $bookingRef));
    }
}
