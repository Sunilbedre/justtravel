<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\ContentAuditFlag;
use App\Models\Coupon;
use App\Models\Customer;
use App\Models\Departure;
use App\Models\Destination;
use App\Models\Enquiry;
use App\Models\Guide;
use App\Models\Hotel;
use App\Models\Package;
use App\Models\PackageItinerary;
use App\Models\Payment;
use App\Models\Quotation;
use App\Models\QuotationVersion;
use App\Models\Redirect;
use App\Models\Refund;
use App\Models\Review;
use App\Models\SeoMetadata;
use App\Models\Service;
use App\Models\User;
use App\Models\WebhookLog;
use App\Models\WebsiteSetting;
use App\Services\AuditLogger;
use App\Services\InventoryHoldService;
use App\Services\WebhookDispatcherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function overview(InventoryHoldService $holds): JsonResponse
    {
        $holds->releaseExpiredHolds();

        $totalEnquiries = Enquiry::count();
        $newEnquiries = Enquiry::where('status', 'new')->count();
        $pendingFollowUps = Enquiry::whereNotIn('status', ['won', 'lost'])->whereNotNull('follow_up_at')->where('follow_up_at', '<=', now()->addDay())->count();
        $quotationsGenerated = Quotation::count();
        $acceptedQuotations = Quotation::whereIn('status', ['accepted', 'converted'])->count();
        $confirmedBookings = Booking::whereIn('status', ['confirmed', 'partially_paid'])->count();
        $paymentsReceived = (float) Payment::where('status', 'captured')->sum('amount');
        $outstandingPayments = (float) Booking::whereIn('status', ['awaiting_payment', 'partially_paid'])->sum('balance_amount');

        $departures = Departure::with('package:id,title,slug')->where('departure_date', '>=', now()->toDateString())->orderBy('departure_date')->get();
        $totalSeats = (int) $departures->sum('max_capacity');
        $occupiedSeats = (int) $departures->sum('confirmed_bookings');

        $destinationPerformance = Enquiry::select('destination_text', DB::raw('COUNT(*) as enquiries_count'))
            ->whereNotNull('destination_text')
            ->groupBy('destination_text')
            ->orderByDesc('enquiries_count')
            ->limit(6)
            ->get();

        $leadSourcePerformance = Enquiry::select(DB::raw("COALESCE(lead_source, 'direct') as source"), DB::raw('COUNT(*) as count'))
            ->groupBy('source')
            ->orderByDesc('count')
            ->get();

        $conversionRate = $totalEnquiries > 0 ? round(($confirmedBookings / $totalEnquiries) * 100, 1) : 0;

        return response()->json([
            'kpis' => [
                'total_enquiries' => $totalEnquiries,
                'new_enquiries' => $newEnquiries,
                'pending_follow_ups' => $pendingFollowUps,
                'quotations_generated' => $quotationsGenerated,
                'accepted_quotations' => $acceptedQuotations,
                'confirmed_bookings' => $confirmedBookings,
                'payments_received' => $paymentsReceived,
                'outstanding_payments' => $outstandingPayments,
                'upcoming_departures_count' => $departures->count(),
                'seat_occupancy_percent' => $totalSeats > 0 ? round(($occupiedSeats / $totalSeats) * 100, 1) : 0,
                'conversion_rate_percent' => $conversionRate,
                'open_audit_flags' => ContentAuditFlag::where('status', 'open')->count(),
            ],
            'upcoming_departures' => $departures,
            'destination_performance' => $destinationPerformance,
            'lead_source_performance' => $leadSourcePerformance,
        ]);
    }

    // --- Destinations ---
    public function destinationsIndex(): JsonResponse { return response()->json(['destinations' => Destination::withCount('packages')->orderBy('sort_order')->get()]); }

    public function destinationStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'slug' => 'required|string|max:120|unique:destinations,slug',
            'country' => 'required|string|max:120',
            'region' => 'nullable|string|max:120',
            'is_international' => 'boolean',
            'tagline' => 'nullable|string|max:255',
            'overview' => 'nullable|string',
            'description' => 'nullable|string',
            'visa_info' => 'nullable|string',
            'currency_language' => 'nullable|string|max:255',
            'recommended_duration' => 'nullable|string|max:100',
            'is_trending' => 'boolean',
            'is_active' => 'boolean',
        ]);
        $dest = Destination::create($data);
        AuditLogger::log('destination.created', 'Destination', $dest->id, null, $dest->toArray(), $request);
        return response()->json(['destination' => $dest], 201);
    }

    public function destinationUpdate(Request $request, int $id): JsonResponse
    {
        $dest = Destination::findOrFail($id);
        $old = $dest->toArray();
        $dest->update($request->only(['name', 'tagline', 'overview', 'description', 'visa_info', 'currency_language', 'recommended_duration', 'top_attractions', 'things_to_do', 'best_time_to_visit', 'faqs', 'is_trending', 'is_active', 'seo_title', 'seo_description']));
        AuditLogger::log('destination.updated', 'Destination', $dest->id, $old, $dest->toArray(), $request);
        return response()->json(['destination' => $dest]);
    }

    // --- Packages & Itineraries ---
    public function packagesIndex(): JsonResponse
    {
        return response()->json(['packages' => Package::with(['destination:id,name,slug', 'itineraries', 'departures'])->orderBy('id')->get()]);
    }

    public function packageStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'destination_id' => 'required|exists:destinations,id',
            'title' => 'required|string|max:200',
            'slug' => 'required|string|max:200|unique:packages,slug',
            'subtitle' => 'nullable|string|max:255',
            'summary' => 'nullable|string',
            'overview' => 'nullable|string',
            'duration_nights' => 'required|integer|min:1|max:60',
            'duration_days' => 'required|integer|min:1|max:61',
            'base_price_per_person' => 'required|numeric|min:0',
            'offer_price_per_person' => 'nullable|numeric|min:0',
            'booking_mode' => 'required|in:instant,request,custom',
            'booking_deposit_per_person' => 'numeric|min:0',
            'tour_type' => 'in:private,group,both',
            'cities_covered' => 'nullable|array',
            'inclusions' => 'nullable|array',
            'exclusions' => 'nullable|array',
            'highlights' => 'nullable|array',
            'itinerary' => 'nullable|array',
        ]);
        $itinerary = $data['itinerary'] ?? [];
        unset($data['itinerary']);
        $data['created_by'] = $request->user()?->id;
        $pkg = Package::create($data);
        foreach ($itinerary as $idx => $day) {
            PackageItinerary::create([
                'package_id' => $pkg->id,
                'day_number' => $day['day_number'] ?? ($idx + 1),
                'title' => $day['title'] ?? 'Day ' . ($idx + 1),
                'description' => $day['description'] ?? '',
                'activities' => $day['activities'] ?? [],
                'meals' => $day['meals'] ?? [],
                'accommodation' => $day['accommodation'] ?? null,
                'transportation' => $day['transportation'] ?? null,
            ]);
        }
        AuditLogger::log('package.created', 'Package', $pkg->id, null, ['slug' => $pkg->slug, 'price' => $pkg->base_price_per_person], $request);
        return response()->json(['package' => $pkg->load('itineraries')], 201);
    }

    public function packageUpdate(Request $request, int $id): JsonResponse
    {
        $pkg = Package::findOrFail($id);
        $old = ['base_price_per_person' => $pkg->base_price_per_person, 'offer_price_per_person' => $pkg->offer_price_per_person, 'is_active' => $pkg->is_active];
        $pkg->update(array_merge($request->only([
            'title', 'subtitle', 'summary', 'overview', 'base_price_per_person', 'offer_price_per_person',
            'booking_mode', 'booking_deposit_per_person', 'is_bestselling', 'is_featured', 'is_active',
            'inclusions', 'exclusions', 'highlights', 'policies', 'faqs', 'price_note',
        ]), ['updated_by' => $request->user()?->id]));
        AuditLogger::log('package.updated', 'Package', $pkg->id, $old, $pkg->only(array_keys($old)), $request);
        return response()->json(['package' => $pkg]);
    }

    // --- Departures ---
    public function departuresIndex(): JsonResponse
    {
        return response()->json(['departures' => Departure::with('package:id,title,slug')->orderBy('departure_date')->get()]);
    }

    public function departureStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'package_id' => 'required|exists:packages,id',
            'departure_date' => 'required|date',
            'return_date' => 'required|date|after_or_equal:departure_date',
            'departure_airport' => 'required|string|max:120',
            'departure_city' => 'required|string|max:80',
            'max_capacity' => 'required|integer|min:1|max:500',
            'adult_price' => 'required|numeric|min:0',
            'child_with_bed_price' => 'required|numeric|min:0',
            'child_no_bed_price' => 'required|numeric|min:0',
            'infant_price' => 'numeric|min:0',
            'single_supplement' => 'numeric|min:0',
            'twin_sharing_price' => 'required|numeric|min:0',
            'triple_sharing_price' => 'nullable|numeric|min:0',
            'booking_deposit' => 'numeric|min:0',
            'booking_deadline' => 'nullable|date',
            'status' => 'in:upcoming,open,limited,sold_out,closed,confirmed,cancelled',
        ]);
        $data['available_seats'] = $data['max_capacity'];
        $dep = Departure::create($data);
        AuditLogger::log('departure.created', 'Departure', $dep->id, null, $dep->toArray(), $request);
        return response()->json(['departure' => $dep], 201);
    }

    public function departureUpdate(Request $request, int $id): JsonResponse
    {
        $dep = Departure::findOrFail($id);
        $old = $dep->toArray();
        $dep->update($request->only(['max_capacity', 'adult_price', 'child_with_bed_price', 'child_no_bed_price', 'single_supplement', 'booking_deposit', 'booking_deadline', 'status', 'notes']));
        $dep->syncAvailabilityStatus();
        $dep->save();
        AuditLogger::log('departure.updated', 'Departure', $dep->id, $old, $dep->toArray(), $request);
        return response()->json(['departure' => $dep]);
    }

    // --- Enquiries ---
    public function enquiriesIndex(Request $request): JsonResponse
    {
        $q = Enquiry::with(['package:id,title,slug', 'destination:id,name', 'assignee:id,name'])
            ->when($request->input('status'), fn ($query, $s) => $query->where('status', $s))
            ->when($request->input('type'), fn ($query, $t) => $query->where('enquiry_type', $t))
            ->latest();

        return response()->json(['enquiries' => $q->paginate(25)]);
    }

    public function enquiryUpdate(Request $request, int $id): JsonResponse
    {
        $enq = Enquiry::findOrFail($id);
        $enq->update($request->only(['status', 'assigned_to', 'follow_up_at', 'special_requirements']));
        return response()->json(['enquiry' => $enq]);
    }

    // --- Quotations & Versioning ---
    public function quotationsIndex(): JsonResponse
    {
        return response()->json(['quotations' => Quotation::with(['versions', 'package:id,title'])->latest()->paginate(25)]);
    }

    public function quotationStore(Request $request, WebhookDispatcherService $webhooks): JsonResponse
    {
        $data = $request->validate([
            'enquiry_id' => 'nullable|exists:enquiries,id',
            'package_id' => 'nullable|exists:packages,id',
            'title' => 'required|string|max:200',
            'customer_name' => 'required|string|max:150',
            'customer_email' => 'required|email|max:160',
            'customer_phone' => 'required|string|max:30',
            'destinations' => 'nullable|array',
            'travel_start_date' => 'nullable|date',
            'travel_end_date' => 'nullable|date',
            'adults' => 'required|integer|min:1',
            'children' => 'integer|min:0',
            'valid_until' => 'nullable|date',
            'itinerary' => 'nullable|array',
            'flights' => 'nullable|array',
            'hotels' => 'nullable|array',
            'transfers' => 'nullable|array',
            'activities' => 'nullable|array',
            'inclusions' => 'nullable|array',
            'exclusions' => 'nullable|array',
            'adult_unit_price' => 'required|numeric|min:0',
            'child_unit_price' => 'numeric|min:0',
            'taxes_amount' => 'numeric|min:0',
            'service_charge' => 'numeric|min:0',
            'discount_amount' => 'numeric|min:0',
            'deposit_amount' => 'numeric|min:0',
            'terms_text' => 'nullable|string',
            'send_immediately' => 'boolean',
        ]);

        $quotation = DB::transaction(function () use ($data, $request) {
            $customer = Customer::firstOrCreate(
                ['email' => strtolower($data['customer_email'])],
                ['name' => $data['customer_name'], 'phone' => $data['customer_phone']]
            );

            $nextId = (Quotation::max('id') ?? 0) + 1;
            $ref = 'QTN-' . now()->format('Y') . '-' . str_pad((string) $nextId, 5, '0', STR_PAD_LEFT);
            $children = $data['children'] ?? 0;
            $childPrice = $data['child_unit_price'] ?? 0;
            $taxes = $data['taxes_amount'] ?? 0;
            $service = $data['service_charge'] ?? 0;
            $discount = $data['discount_amount'] ?? 0;
            $base = ($data['adults'] * $data['adult_unit_price']) + ($children * $childPrice);
            $total = max(0, round($base + $taxes + $service - $discount, 2));
            $deposit = min($total, $data['deposit_amount'] ?? ($data['adults'] + $children) * 25000);

            $quotation = Quotation::create([
                'reference_code' => $ref,
                'access_token' => Str::random(32),
                'enquiry_id' => $data['enquiry_id'] ?? null,
                'customer_id' => $customer->id,
                'package_id' => $data['package_id'] ?? null,
                'created_by' => $request->user()?->id,
                'title' => $data['title'],
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $data['customer_phone'],
                'destinations' => $data['destinations'] ?? [],
                'travel_start_date' => $data['travel_start_date'] ?? null,
                'travel_end_date' => $data['travel_end_date'] ?? null,
                'adults' => $data['adults'],
                'children' => $children,
                'status' => !empty($data['send_immediately']) ? 'sent' : 'draft',
                'current_version' => 1,
                'valid_until' => $data['valid_until'] ?? now()->addDays(7)->toDateString(),
                'deposit_required' => $deposit,
                'total_amount' => $total,
            ]);

            QuotationVersion::create([
                'quotation_id' => $quotation->id,
                'version_number' => 1,
                'itinerary' => $data['itinerary'] ?? [],
                'flights' => $data['flights'] ?? [],
                'hotels' => $data['hotels'] ?? [],
                'transfers' => $data['transfers'] ?? [],
                'activities' => $data['activities'] ?? [],
                'inclusions' => $data['inclusions'] ?? [],
                'exclusions' => $data['exclusions'] ?? [],
                'pricing_breakdown' => [
                    'base' => $base,
                    'taxes' => $taxes,
                    'service_charge' => $service,
                    'discount' => $discount,
                    'total' => $total,
                ],
                'adult_unit_price' => $data['adult_unit_price'],
                'child_unit_price' => $childPrice,
                'taxes_amount' => $taxes,
                'service_charge' => $service,
                'discount_amount' => $discount,
                'total_amount' => $total,
                'deposit_amount' => $deposit,
                'payment_schedule' => [
                    ['stage' => 'Booking Deposit', 'amount' => $deposit, 'due' => 'Upon Acceptance'],
                    ['stage' => 'Balance Payment', 'amount' => max(0, $total - $deposit), 'due' => '45 Days Before Departure'],
                ],
                'terms_text' => $data['terms_text'] ?? null,
                'created_by' => $request->user()?->id,
            ]);

            if (!empty($data['enquiry_id'])) {
                Enquiry::whereKey($data['enquiry_id'])->update(['status' => 'quoted']);
            }

            return $quotation;
        });

        AuditLogger::log('quotation.created', 'Quotation', $quotation->id, null, ['ref' => $quotation->reference_code], $request);
        $webhooks->dispatch('quotation.generated', [
            'reference_code' => $quotation->reference_code,
            'customer_email' => $quotation->customer_email,
            'total_amount' => $quotation->total_amount,
            'share_url' => rtrim((string) config('app.frontend_url'), '/') . '/quotations/' . $quotation->access_token,
        ], 'qtn:' . $quotation->reference_code);

        return response()->json(['quotation' => $quotation->load('versions')], 201);
    }

    public function quotationRevise(Request $request, int $id): JsonResponse
    {
        $quotation = Quotation::with('versions')->findOrFail($id);
        $data = $request->validate([
            'adult_unit_price' => 'required|numeric|min:0',
            'child_unit_price' => 'numeric|min:0',
            'taxes_amount' => 'numeric|min:0',
            'service_charge' => 'numeric|min:0',
            'discount_amount' => 'numeric|min:0',
            'deposit_amount' => 'numeric|min:0',
            'itinerary' => 'nullable|array',
            'inclusions' => 'nullable|array',
            'exclusions' => 'nullable|array',
            'send' => 'boolean',
        ]);

        $newVersionNum = $quotation->current_version + 1;
        $childPrice = $data['child_unit_price'] ?? 0;
        $taxes = $data['taxes_amount'] ?? 0;
        $service = $data['service_charge'] ?? 0;
        $discount = $data['discount_amount'] ?? 0;
        $base = ($quotation->adults * $data['adult_unit_price']) + ($quotation->children * $childPrice);
        $total = max(0, round($base + $taxes + $service - $discount, 2));
        $deposit = min($total, $data['deposit_amount'] ?? $quotation->deposit_required);

        $prev = $quotation->versions->first();

        QuotationVersion::create([
            'quotation_id' => $quotation->id,
            'version_number' => $newVersionNum,
            'itinerary' => $data['itinerary'] ?? ($prev?->itinerary ?? []),
            'flights' => $prev?->flights ?? [],
            'hotels' => $prev?->hotels ?? [],
            'transfers' => $prev?->transfers ?? [],
            'activities' => $prev?->activities ?? [],
            'inclusions' => $data['inclusions'] ?? ($prev?->inclusions ?? []),
            'exclusions' => $data['exclusions'] ?? ($prev?->exclusions ?? []),
            'pricing_breakdown' => ['base' => $base, 'taxes' => $taxes, 'service_charge' => $service, 'discount' => $discount, 'total' => $total],
            'adult_unit_price' => $data['adult_unit_price'],
            'child_unit_price' => $childPrice,
            'taxes_amount' => $taxes,
            'service_charge' => $service,
            'discount_amount' => $discount,
            'total_amount' => $total,
            'deposit_amount' => $deposit,
            'payment_schedule' => [
                ['stage' => 'Booking Deposit', 'amount' => $deposit, 'due' => 'Upon Acceptance'],
                ['stage' => 'Balance Payment', 'amount' => max(0, $total - $deposit), 'due' => '45 Days Before Departure'],
            ],
            'created_by' => $request->user()?->id,
        ]);

        $quotation->update([
            'current_version' => $newVersionNum,
            'total_amount' => $total,
            'deposit_required' => $deposit,
            'status' => !empty($data['send']) ? 'sent' : $quotation->status,
        ]);

        AuditLogger::log('quotation.revised', 'Quotation', $quotation->id, null, ['version' => $newVersionNum, 'total' => $total], $request);
        return response()->json(['quotation' => $quotation->fresh('versions')]);
    }

    // --- Bookings, Payment Links & Refunds ---
    public function bookingsIndex(): JsonResponse
    {
        $bookings = Booking::with(['package:id,title,slug', 'departure', 'payments', 'refunds'])->latest()->paginate(25);
        $bookings->getCollection()->each->makeVisible('access_token'); // staff need it to open the customer's checkout page

        return response()->json(['bookings' => $bookings]);
    }

    public function bookingConfirmSupplier(Request $request, int $id): JsonResponse
    {
        $booking = Booking::findOrFail($id);
        $old = $booking->status;
        $booking->update(['status' => $booking->balance_amount <= 0 ? 'confirmed' : 'awaiting_payment']);
        AuditLogger::log('booking.supplier_confirmed', 'Booking', $booking->id, ['status' => $old], ['status' => $booking->status], $request);
        return response()->json(['booking' => $booking]);
    }

    public function createPaymentLink(Request $request, int $id): JsonResponse
    {
        $booking = Booking::findOrFail($id);
        $data = $request->validate(['amount' => 'required|numeric|min:1', 'stage' => 'in:deposit,balance,full,custom_link']);

        $token = Str::random(24);
        $payment = Payment::create([
            'booking_id' => $booking->id,
            'gateway' => 'manual_link',
            'payment_link_token' => $token,
            'idempotency_key' => 'link:' . $token,
            'amount' => min((float) $booking->balance_amount ?: (float) $data['amount'], (float) $data['amount']),
            'currency' => 'INR',
            'payment_stage' => $data['stage'] ?? 'custom_link',
            'status' => 'created',
        ]);

        if ($booking->status === 'pending_confirmation') {
            $booking->update(['status' => 'awaiting_payment']);
        }

        return response()->json([
            'payment' => $payment,
            'payment_url' => rtrim((string) config('app.frontend_url'), '/') . '/checkout/' . $booking->booking_ref . '?link=' . $token . '#token=' . $booking->access_token,
        ], 201);
    }

    public function paymentsIndex(): JsonResponse
    {
        return response()->json(['payments' => Payment::with('booking:id,booking_ref,primary_name')->latest()->paginate(30)]);
    }

    public function processRefund(Request $request, int $bookingId): JsonResponse
    {
        $booking = Booking::with('payments')->findOrFail($bookingId);
        $data = $request->validate([
            'payment_id' => 'required|exists:payments,id',
            'amount' => 'required|numeric|min:1',
            'reason' => 'required|string|max:1000',
            'notes' => 'nullable|string|max:1000',
        ]);

        $refund = Refund::create([
            'booking_id' => $booking->id,
            'payment_id' => $data['payment_id'],
            'amount' => $data['amount'],
            'reason' => $data['reason'],
            'status' => 'processed',
            'gateway_refund_id' => 'rfnd_' . Str::random(12),
            'processed_by' => $request->user()?->id,
            'processed_at' => now(),
            'notes' => $data['notes'] ?? null,
        ]);

        $booking->update(['status' => 'refunded']);
        AuditLogger::log('refund.processed', 'Refund', $refund->id, null, ['booking_ref' => $booking->booking_ref, 'amount' => $refund->amount], $request);
        return response()->json(['refund' => $refund], 201);
    }

    // --- Customers, Coupons, Reviews, Guides, Hotels, Services, SEO, Redirects, Users, Settings, Webhooks, Audit ---
    public function customersIndex(): JsonResponse { return response()->json(['customers' => Customer::withCount(['bookings', 'enquiries'])->latest()->paginate(30)]); }
    public function couponsIndex(): JsonResponse { return response()->json(['coupons' => Coupon::latest()->get()]); }
    public function couponStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:50|unique:coupons,code',
            'title' => 'required|string|max:180',
            'description' => 'nullable|string',
            'discount_type' => 'required|in:fixed,percentage',
            'discount_value' => 'required|numeric|min:1',
            'min_booking_amount' => 'numeric|min:0',
            'max_discount_amount' => 'nullable|numeric|min:0',
            'valid_from' => 'required|date',
            'valid_until' => 'required|date|after_or_equal:valid_from',
            'is_offer_banner' => 'boolean',
            'terms' => 'nullable|string',
            'is_active' => 'boolean',
        ]);
        $data['code'] = strtoupper($data['code']);
        return response()->json(['coupon' => Coupon::create($data)], 201);
    }

    public function reviewsIndex(): JsonResponse { return response()->json(['reviews' => Review::with('package:id,title')->latest()->get()]); }
    public function reviewStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'package_id' => 'nullable|exists:packages,id',
            'destination_id' => 'nullable|exists:destinations,id',
            'customer_name' => 'required|string|max:120',
            'customer_location' => 'nullable|string|max:120',
            'trip_title' => 'nullable|string|max:160',
            'rating' => 'required|integer|min:1|max:5',
            'content' => 'required|string',
            'is_approved' => 'boolean',
            'is_featured' => 'boolean',
        ]);
        return response()->json(['review' => Review::create($data)], 201);
    }
    public function reviewApprove(int $id): JsonResponse
    {
        $r = Review::findOrFail($id);
        $r->update(['is_approved' => !$r->is_approved]);
        return response()->json(['review' => $r]);
    }

    public function hotelsIndex(): JsonResponse { return response()->json(['hotels' => Hotel::with('destination:id,name')->get()]); }
    public function guidesIndex(): JsonResponse { return response()->json(['guides' => Guide::with('destination:id,name')->latest()->get()]); }
    public function guideStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'slug' => 'required|string|max:200|unique:guides,slug',
            'category' => 'required|string|max:50',
            'destination_id' => 'nullable|exists:destinations,id',
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'cover_image' => 'nullable|string',
            'is_published' => 'boolean',
        ]);
        $data['published_at'] = !empty($data['is_published']) ? now() : null;
        return response()->json(['guide' => Guide::create($data)], 201);
    }

    public function seoIndex(): JsonResponse { return response()->json(['seo' => SeoMetadata::all(), 'redirects' => Redirect::all()]); }
    public function redirectStore(Request $request): JsonResponse
    {
        $data = $request->validate(['from_path' => 'required|string|unique:redirects,from_path', 'to_path' => 'required|string', 'status_code' => 'integer|in:301,302']);
        return response()->json(['redirect' => Redirect::create($data)], 201);
    }

    public function usersIndex(): JsonResponse { return response()->json(['users' => User::all()]); }
    public function userStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|in:' . implode(',', User::ROLES),
            'phone' => 'nullable|string|max:30',
            'department' => 'nullable|string|max:80',
        ]);
        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);
        AuditLogger::log('user.created', 'User', $user->id, null, ['role' => $user->role], $request);
        return response()->json(['user' => $user], 201);
    }

    public function settingsIndex(): JsonResponse { return response()->json(['settings' => WebsiteSetting::all()]); }
    public function settingsUpdate(Request $request): JsonResponse
    {
        $data = $request->validate(['key' => 'required|string', 'value' => 'required|array']);
        $setting = WebsiteSetting::updateOrCreate(['key' => $data['key']], ['value' => $data['value']]);
        AuditLogger::log('settings.updated', 'WebsiteSetting', $setting->id, null, $data, $request);
        return response()->json(['setting' => $setting]);
    }

    public function webhookLogsIndex(): JsonResponse { return response()->json(['webhook_logs' => WebhookLog::latest()->paginate(30)]); }
    public function auditLogsIndex(): JsonResponse { return response()->json(['audit_logs' => AuditLog::with('user:id,name,role')->latest()->paginate(40)]); }

    public function auditFlagsIndex(): JsonResponse
    {
        return response()->json(['flags' => ContentAuditFlag::orderByRaw("CASE WHEN status='open' THEN 0 ELSE 1 END")->orderBy('id')->get()]);
    }
    public function auditFlagResolve(Request $request, int $id): JsonResponse
    {
        $flag = ContentAuditFlag::findOrFail($id);
        $status = $request->input('status', 'resolved');
        $flag->update(['status' => $status, 'resolved_by' => $request->user()?->id, 'resolved_at' => now()]);
        return response()->json(['flag' => $flag]);
    }

    public function exportReport(string $type): StreamedResponse
    {
        $filename = "just-travel-{$type}-" . now()->format('Ymd-His') . '.csv';
        return response()->streamDownload(function () use ($type) {
            $out = fopen('php://output', 'w');
            if ($type === 'bookings') {
                fputcsv($out, ['Booking Ref', 'Mode', 'Primary Name', 'Email', 'Phone', 'Total', 'Paid', 'Balance', 'Status', 'Created At']);
                foreach (Booking::cursor() as $b) {
                    fputcsv($out, [$b->booking_ref, $b->booking_mode, $b->primary_name, $b->primary_email, $b->primary_phone, $b->total_amount, $b->paid_amount, $b->balance_amount, $b->status, $b->created_at]);
                }
            } else {
                fputcsv($out, ['Reference', 'Type', 'Name', 'Email', 'Phone', 'Destination', 'Budget', 'Status', 'Lead Source', 'Created At']);
                foreach (Enquiry::cursor() as $e) {
                    fputcsv($out, [$e->reference_code, $e->enquiry_type, $e->name, $e->email, $e->phone, $e->destination_text, $e->budget_range, $e->status, $e->lead_source, $e->created_at]);
                }
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv']);
    }
}
