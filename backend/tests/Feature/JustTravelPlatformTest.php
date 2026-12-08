<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Customer;
use App\Models\Departure;
use App\Models\InventoryHold;
use App\Models\Package;
use App\Models\Payment;
use App\Models\TravelDocument;
use App\Models\User;
use App\Models\WebhookLog;
use App\Services\InventoryHoldService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class JustTravelPlatformTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.razorpay.key_secret' => 'test_key_secret',
            'services.razorpay.webhook_secret' => 'test_webhook_secret',
            'services.razorpay.mode' => 'sandbox',
            'services.otp.expose_in_response' => true,
        ]);
        $this->seed(DatabaseSeeder::class);
    }

    public function test_homepage_and_search_filtering_work_with_migrated_catalog(): void
    {
        $home = $this->getJson('/api/v1/homepage');
        $home->assertOk()
            ->assertJsonStructure(['destinations', 'packages', 'departures', 'experiences', 'offers', 'reviews', 'guides', 'services'])
            ->assertJsonCount(0, 'reviews') // No fictional reviews seeded
            ->assertJsonCount(0, 'offers'); // No fake active offers seeded

        $search = $this->getJson('/api/v1/packages?destination=vietnam&sort=price_asc');
        $search->assertOk();
        $items = $search->json('packages');
        $this->assertNotEmpty($items);
        foreach ($items as $p) {
            $this->assertSame('vietnam', $p['destination']['slug']);
        }
    }

    public function test_pricing_engine_differentiates_child_ages_occupancy_addons_and_coupons(): void
    {
        Coupon::create([
            'code' => 'EARLY5000',
            'title' => 'Early Booking Benefit',
            'discount_type' => 'fixed',
            'discount_value' => 5000,
            'min_booking_amount' => 50000,
            'valid_from' => now()->subDay(),
            'valid_until' => now()->addMonth(),
            'is_active' => true,
        ]);

        // 2 adults + 3 children of ages: 1 (infant), 4 (no bed), 9 (with bed)
        $res = $this->postJson('/api/v1/packages/thailand-pattaya-bangkok/calculate-price', [
            'adults' => 2,
            'children' => 3,
            'child_ages' => [1, 4, 9],
            'hotel_tier' => '4-star',
            'room_selection' => 'Twin Sharing',
            'coupon_code' => 'EARLY5000',
        ]);

        $res->assertOk();
        $data = $res->json();
        $this->assertSame(2, $data['breakdown_counts']['adults']);
        $this->assertSame(1, $data['breakdown_counts']['children_with_bed']);
        $this->assertSame(1, $data['breakdown_counts']['children_no_bed']);
        $this->assertSame(1, $data['breakdown_counts']['infants']);
        $this->assertNotEquals($data['unit_rates']['child_with_bed'], $data['unit_rates']['child_no_bed']);
        $this->assertNotEquals($data['unit_rates']['child_no_bed'], $data['unit_rates']['infant']);
        $this->assertEquals(5000, $data['discount_amount']);
        $this->assertTrue($data['tax_amount'] > 0);
    }

    public function test_transactional_departure_seat_holds_prevent_overbooking_and_release_expired_holds(): void
    {
        $departure = Departure::firstOrFail();
        $max = $departure->max_capacity;

        $holdService = app(InventoryHoldService::class);
        $hold1 = $holdService->holdSeats($departure->id, $max - 2, 'sess_1');
        $this->assertEquals(2, $departure->fresh()->available_seats);

        // Attempting to hold 3 seats when only 2 remain must fail
        $this->expectException(\Illuminate\Validation\ValidationException::class);
        try {
            $holdService->holdSeats($departure->id, 3, 'sess_2');
        } finally {
            // Simulate hold expiration and verify seats are restored
            $hold1->update(['expires_at' => now()->subMinute()]);
            $released = $holdService->releaseExpiredHolds($departure->id);
            $this->assertEquals($max - 2, $released);
            $this->assertEquals($max, $departure->fresh()->available_seats);
        }
    }

    public function test_booking_modes_razorpay_verification_webhook_idempotency_and_cancellation(): void
    {
        // 1. Request-to-book blocks online payment before supplier confirmation
        $reqPkg = Package::where('booking_mode', 'request')->firstOrFail();
        $reqBooking = $this->postJson('/api/v1/bookings', [
            'package_id' => $reqPkg->id,
            'adults' => 2,
            'children' => 0,
            'primary_name' => 'Test Request Guest',
            'primary_email' => 'req@example.com',
            'primary_phone' => '+919800000001',
            'terms_accepted' => true,
        ])->assertCreated();

        $reqRef = $reqBooking->json('booking.booking_ref');
        $this->postJson("/api/v1/bookings/{$reqRef}/payment-order", ['payment_stage' => 'deposit'], ['X-Booking-Token' => $reqBooking->json('booking.access_token')])
            ->assertStatus(422);

        // 2. Instant Group Departure Booking + Server-side HMAC Payment Verification
        $dep = Departure::firstOrFail();
        $instRes = $this->postJson('/api/v1/bookings', [
            'package_id' => $dep->package_id,
            'departure_id' => $dep->id,
            'adults' => 2,
            'children' => 0,
            'primary_name' => 'Rohan Sharma',
            'primary_email' => 'rohan@example.com',
            'primary_phone' => '+919800000002',
            'payment_type' => 'deposit',
            'terms_accepted' => true,
        ])->assertCreated();

        $bookingRef = $instRes->json('booking.booking_ref');
        $this->assertStringStartsWith('JT-', $bookingRef);
        $auth = ['X-Booking-Token' => $instRes->json('booking.access_token')];

        $orderRes = $this->postJson("/api/v1/bookings/{$bookingRef}/payment-order", [
            'payment_stage' => 'deposit',
        ], $auth)->assertOk();

        $orderId = $orderRes->json('order.id');
        $payId = 'pay_test_' . uniqid();

        // Tampered signature must fail
        $this->postJson("/api/v1/bookings/{$bookingRef}/verify-payment", [
            'razorpay_order_id' => $orderId,
            'razorpay_payment_id' => $payId,
            'razorpay_signature' => 'invalid_sig',
        ], $auth)->assertStatus(400);

        // Valid HMAC signature succeeds & converts hold to confirmed seat
        $validSig = hash_hmac('sha256', $orderId . '|' . $payId, 'test_key_secret');
        $verifyRes = $this->postJson("/api/v1/bookings/{$bookingRef}/verify-payment", [
            'razorpay_order_id' => $orderId,
            'razorpay_payment_id' => $payId,
            'razorpay_signature' => $validSig,
        ], $auth)->assertOk();

        $this->assertSame('partially_paid', $verifyRes->json('booking.status'));
        $this->assertEquals(2, $dep->fresh()->confirmed_bookings);
        $this->assertEquals(0, $dep->fresh()->reserved_seats);

        // Signed Razorpay webhook for balance payment + idempotency check
        $balOrder = $this->postJson("/api/v1/bookings/{$bookingRef}/payment-order", ['payment_stage' => 'balance'], $auth)->assertOk();
        $balOrderId = $balOrder->json('order.id');
        $balPayId = 'pay_wh_' . uniqid();
        $whPayload = json_encode([
            'event' => 'payment.captured',
            'payload' => ['payment' => ['entity' => ['id' => $balPayId, 'order_id' => $balOrderId]]],
        ]);
        $whSig = hash_hmac('sha256', $whPayload, 'test_webhook_secret');

        $this->call('POST', '/api/v1/webhooks/razorpay', [], [], [], [
            'HTTP_X-Razorpay-Signature' => $whSig,
            'CONTENT_TYPE' => 'application/json',
        ], $whPayload)->assertOk();

        // Duplicate webhook call must be idempotent
        $this->call('POST', '/api/v1/webhooks/razorpay', [], [], [], [
            'HTTP_X-Razorpay-Signature' => $whSig,
            'CONTENT_TYPE' => 'application/json',
        ], $whPayload)->assertOk();

        $booking = Booking::where('booking_ref', $bookingRef)->firstOrFail();
        $this->assertSame('confirmed', $booking->status);
        $this->assertEquals(0, $booking->balance_amount);

        // PDF voucher & invoice endpoints work
        $this->get("/api/v1/bookings/{$bookingRef}/voucher.pdf", $auth)->assertOk();
        $this->get("/api/v1/bookings/{$bookingRef}/invoice.pdf", $auth)->assertOk();

        // Cancellation releases seats & computes fee per policy
        $cancelRes = $this->postJson("/api/v1/bookings/{$bookingRef}/cancel", [
            'reason' => 'Change in travel plans',
        ], $auth)->assertOk();
        $this->assertSame('cancelled', $cancelRes->json('booking.status'));
        $this->assertEquals(0, $dep->fresh()->confirmed_bookings);
    }

    public function test_enquiry_quotation_versioning_conversion_and_snapshot_immutability(): void
    {
        $enqRes = $this->postJson('/api/v1/enquiries', [
            'enquiry_type' => 'custom',
            'name' => 'Kavya Rao',
            'email' => 'kavya@example.com',
            'phone' => '+919800000003',
            'destination_text' => 'Vietnam',
            'adults' => 2,
            'consent_given' => true,
        ])->assertCreated();

        $this->assertDatabaseHas('webhook_logs', ['event_name' => 'custom_trip.requested']);

        $admin = User::where('role', 'travel_consultant')->firstOrFail();
        $this->actingAs($admin, 'sanctum');

        $qRes = $this->postJson('/api/v1/admin/quotations', [
            'enquiry_id' => $enqRes->json('enquiry.id'),
            'title' => 'Bespoke Vietnam 6N/7D',
            'customer_name' => 'Kavya Rao',
            'customer_email' => 'kavya@example.com',
            'customer_phone' => '+919800000003',
            'adults' => 2,
            'adult_unit_price' => 75000,
            'taxes_amount' => 7500,
            'send_immediately' => true,
        ])->assertCreated();

        $qId = $qRes->json('quotation.id');
        $token = $qRes->json('quotation.access_token');

        // Revise quotation -> Version 2
        $this->postJson("/api/v1/admin/quotations/{$qId}/revise", [
            'adult_unit_price' => 72000,
            'taxes_amount' => 7200,
            'send' => true,
        ])->assertOk()->assertJsonPath('quotation.current_version', 2);

        // Customer views quotation -> marks viewed
        $this->getJson("/api/v1/quotations/{$token}")->assertOk()->assertJsonPath('quotation.status', 'viewed');
        $this->get("/api/v1/quotations/{$token}/pdf")->assertOk();

        // Customer accepts -> converts to booking
        $acceptRes = $this->postJson("/api/v1/quotations/{$token}/accept")->assertOk();
        $bookingRef = $acceptRes->json('booking.booking_ref');
        $originalTotal = $acceptRes->json('booking.total_amount');

        // Historical snapshot remains immutable even if catalog prices change
        Package::query()->update(['base_price_per_person' => 999999]);
        $this->assertEquals($originalTotal, Booking::where('booking_ref', $bookingRef)->value('total_amount'));
    }

    public function test_customer_otp_and_private_encrypted_document_vault_and_rbac(): void
    {
        Storage::fake('local');

        $otpReq = $this->postJson('/api/v1/customer/auth/request-otp', [
            'identifier' => 'traveler@example.com',
            'name' => 'Aditi Kulkarni',
        ])->assertOk();
        $otp = $otpReq->json('dev_otp');

        $verify = $this->postJson('/api/v1/customer/auth/verify-otp', [
            'identifier' => 'traveler@example.com',
            'otp' => $otp,
        ])->assertOk();
        $custToken = $verify->json('token');

        // Upload encrypted travel document
        $file = UploadedFile::fake()->createWithContent('passport.pdf', '%PDF-1.4 SECRET PASSPORT DATA');
        $upRes = $this->withHeader('Authorization', 'Bearer ' . $custToken)
            ->post('/api/v1/customer/documents', [
                'document_type' => 'passport',
                'file' => $file,
            ])->assertCreated();

        $docId = $upRes->json('document.id');
        $doc = TravelDocument::findOrFail($docId);
        $storedCiphertext = Storage::disk('local')->get($doc->encrypted_path);
        $this->assertStringNotContainsString('SECRET PASSPORT DATA', $storedCiphertext);

        // Unsigned download must fail
        $this->get("/api/v1/customer/documents/{$docId}/download")->assertStatus(403);

        // Signed temporary URL works and decrypts cleanly
        $signed = $this->withHeader('Authorization', 'Bearer ' . $custToken)
            ->getJson("/api/v1/customer/documents/{$docId}/signed-url")
            ->assertOk()
            ->json('download_url');
        $this->get($signed)->assertOk();

        // RBAC enforcement: content_manager cannot access finance payments/refunds
        $contentMgr = User::where('role', 'content_manager')->firstOrFail();
        $this->actingAs($contentMgr, 'sanctum')
            ->getJson('/api/v1/admin/payments')
            ->assertStatus(403);

        $finance = User::where('role', 'finance')->firstOrFail();
        $this->actingAs($finance, 'sanctum')
            ->getJson('/api/v1/admin/payments')
            ->assertOk();
    }
}
