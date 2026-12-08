<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Enquiry;
use App\Models\User;
use App\Services\WebhookDispatcherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EnquiryController extends Controller
{
    public function store(Request $request, WebhookDispatcherService $webhooks): JsonResponse
    {
        $data = $request->validate([
            'enquiry_type' => 'nullable|string|in:package,group_tour,custom,corporate,service,contact',
            'package_id' => 'nullable|exists:packages,id',
            'destination_id' => 'nullable|exists:destinations,id',
            'name' => 'required|string|max:150',
            'email' => 'required|email|max:160',
            'phone' => 'required|string|max:30',
            'company_name' => 'nullable|string|max:160',
            'designation' => 'nullable|string|max:120',
            'destination_text' => 'nullable|string|max:200',
            'departure_city' => 'nullable|string|max:100',
            'travel_month' => 'nullable|string|max:40',
            'travel_date' => 'nullable|date',
            'duration_nights' => 'nullable|integer|min:1|max:60',
            'adults' => 'nullable|integer|min:1|max:100',
            'children' => 'nullable|integer|min:0|max:50',
            'child_ages' => 'nullable|array',
            'budget_range' => 'nullable|string|max:100',
            'experiences' => 'nullable|array',
            'services_needed' => 'nullable|array',
            'event_type' => 'nullable|string|max:100',
            'special_requirements' => 'nullable|string|max:3000',
            'lead_source' => 'nullable|string|max:80',
            'utm_source' => 'nullable|string|max:120',
            'utm_medium' => 'nullable|string|max:120',
            'utm_campaign' => 'nullable|string|max:120',
            'landing_page_url' => 'nullable|string|max:500',
            'consent_given' => 'boolean',
        ]);

        $customer = Customer::firstOrCreate(
            ['email' => strtolower($data['email'])],
            [
                'name' => $data['name'],
                'phone' => $data['phone'],
                'marketing_consent' => (bool) ($data['consent_given'] ?? false),
            ]
        );

        $consultant = User::where('is_active', true)
            ->whereIn('role', ['travel_consultant', 'sales_manager'])
            ->first();

        $nextNum = (Enquiry::max('id') ?? 0) + 1;
        $ref = 'ENQ-' . now()->format('Y') . '-' . str_pad((string) $nextNum, 5, '0', STR_PAD_LEFT);

        $enquiry = Enquiry::create(array_merge($data, [
            'reference_code' => $ref,
            'enquiry_type' => $data['enquiry_type'] ?? 'package',
            'customer_id' => $customer->id,
            'assigned_to' => $consultant?->id,
            'adults' => $data['adults'] ?? 2,
            'children' => $data['children'] ?? 0,
            'status' => 'new',
            'follow_up_at' => now()->addHours(2),
        ]));

        $event = match ($enquiry->enquiry_type) {
            'group_tour' => 'group_tour.enquiry',
            'custom' => 'custom_trip.requested',
            default => 'enquiry.created',
        };

        $webhooks->dispatch($event, [
            'reference_code' => $enquiry->reference_code,
            'enquiry_type' => $enquiry->enquiry_type,
            'name' => $enquiry->name,
            'email' => $enquiry->email,
            'phone' => $enquiry->phone,
            'destination' => $enquiry->destination_text,
            'package_id' => $enquiry->package_id,
            'budget_range' => $enquiry->budget_range,
            'travel_date' => $enquiry->travel_date?->toDateString(),
            'adults' => $enquiry->adults,
            'children' => $enquiry->children,
            'lead_source' => $enquiry->lead_source,
            'utm_source' => $enquiry->utm_source,
            'utm_campaign' => $enquiry->utm_campaign,
            'landing_page_url' => $enquiry->landing_page_url,
            'consent_given' => $enquiry->consent_given,
        ], $enquiry->reference_code);

        return response()->json([
            'enquiry' => $enquiry,
            'reference_code' => $enquiry->reference_code,
            'message' => 'Thank you! Your enquiry (' . $enquiry->reference_code . ') has been assigned to a Just Travel expert.',
        ], 201);
    }
}
