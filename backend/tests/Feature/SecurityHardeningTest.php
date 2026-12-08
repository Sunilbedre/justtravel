<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Departure;
use App\Models\Payment;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\UsersAndSettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Set explicitly so a developer's own .env cannot change what is being tested.
        config([
            'services.razorpay.key_id' => null,
            'services.razorpay.key_secret' => null,
            'services.razorpay.webhook_secret' => null,
            'services.razorpay.mode' => 'sandbox',
            'services.otp.expose_in_response' => false,
            'services.seed_staff_password' => null,
        ]);
        $this->seed(DatabaseSeeder::class);
    }

    private function makeBooking(string $email): Booking
    {
        $departure = Departure::firstOrFail();
        $ref = $this->postJson('/api/v1/bookings', [
            'package_id' => $departure->package_id,
            'departure_id' => $departure->id,
            'adults' => 1,
            'primary_name' => 'Test Guest',
            'primary_email' => $email,
            'primary_phone' => '+919800000000',
            'terms_accepted' => true,
        ])->assertCreated()->json('booking.booking_ref');

        return Booking::where('booking_ref', $ref)->firstOrFail();
    }

    private function signIn(string $identifier): string
    {
        config(['services.otp.expose_in_response' => true]);
        $otp = $this->postJson('/api/v1/customer/auth/request-otp', ['identifier' => $identifier])->json('dev_otp');

        return $this->postJson('/api/v1/customer/auth/verify-otp', ['identifier' => $identifier, 'otp' => $otp])
            ->assertOk()->json('token');
    }

    public function test_a_booking_reference_alone_gives_no_access(): void
    {
        $victim = $this->makeBooking('victim@example.com');
        $attacker = $this->makeBooking('attacker@example.com');
        $url = "/api/v1/bookings/{$victim->booking_ref}";

        foreach ([[], ['X-Booking-Token' => 'wrong'], ['X-Booking-Token' => $attacker->access_token]] as $headers) {
            $this->getJson($url, $headers)->assertNotFound();
            $this->getJson("{$url}/voucher.pdf", $headers)->assertNotFound();
            $this->getJson("{$url}/invoice.pdf", $headers)->assertNotFound();
            $this->postJson("{$url}/payment-order", [], $headers)->assertNotFound();
            $this->postJson("{$url}/verify-payment", [], $headers)->assertNotFound();
            $this->postJson("{$url}/cancel", ['reason' => 'not mine'], $headers)->assertNotFound();
        }

        $this->assertSame('awaiting_payment', $victim->fresh()->status);

        $this->getJson($url, ['X-Booking-Token' => $victim->access_token])
            ->assertOk()
            ->assertJsonMissingPath('booking.access_token');
    }

    public function test_nothing_can_be_marked_paid_without_configured_secrets(): void
    {
        $booking = $this->makeBooking('guest@example.com');
        $auth = ['X-Booking-Token' => $booking->access_token];
        $orderId = $this->postJson("/api/v1/bookings/{$booking->booking_ref}/payment-order", ['payment_stage' => 'full'], $auth)
            ->assertOk()->json('order.id');

        foreach (['just_travel_sandbox_secret', ''] as $guess) {
            $this->postJson("/api/v1/bookings/{$booking->booking_ref}/verify-payment", [
                'razorpay_order_id' => $orderId,
                'razorpay_payment_id' => 'pay_fake',
                'razorpay_signature' => hash_hmac('sha256', "{$orderId}|pay_fake", $guess),
            ], $auth)->assertStatus(400);
        }

        $body = json_encode(['event' => 'payment.captured', 'payload' => ['payment' => ['entity' => ['id' => 'pay_fake', 'order_id' => $orderId]]]]);
        foreach (['just_travel_sandbox_webhook_secret', ''] as $guess) {
            $this->call('POST', '/api/v1/webhooks/razorpay', [], [], [], [
                'HTTP_X-Razorpay-Signature' => hash_hmac('sha256', $body, $guess),
                'CONTENT_TYPE' => 'application/json',
            ], $body)->assertStatus(401);
        }

        $this->assertEquals(0, $booking->fresh()->paid_amount);
        $this->assertSame('awaiting_payment', $booking->fresh()->status);
    }

    public function test_one_booking_cannot_touch_another_bookings_payment(): void
    {
        $victim = $this->makeBooking('victim@example.com');
        $attacker = $this->makeBooking('attacker@example.com');

        $victimOrder = $this->postJson("/api/v1/bookings/{$victim->booking_ref}/payment-order", [], [
            'X-Booking-Token' => $victim->access_token,
            'X-Idempotency-Key' => 'shared-key',
        ])->assertOk()->json('order.id');

        $attackerAuth = ['X-Booking-Token' => $attacker->access_token];
        $attackerOrder = $this->postJson("/api/v1/bookings/{$attacker->booking_ref}/payment-order", [], $attackerAuth + ['X-Idempotency-Key' => 'shared-key'])
            ->assertOk()->json('order.id');
        $this->assertNotSame($victimOrder, $attackerOrder);

        $this->postJson("/api/v1/bookings/{$attacker->booking_ref}/verify-payment", [
            'razorpay_order_id' => $victimOrder,
            'razorpay_payment_id' => 'pay_fake',
            'razorpay_signature' => 'bad',
        ], $attackerAuth)->assertStatus(400);

        $this->assertSame('created', Payment::where('gateway_order_id', $victimOrder)->value('status'));
    }

    public function test_login_code_is_not_returned_unless_enabled_and_never_in_production(): void
    {
        $request = fn () => $this->postJson('/api/v1/customer/auth/request-otp', ['identifier' => 'someone@example.com'])->assertOk();

        $request()->assertJsonMissingPath('dev_otp');

        config(['services.otp.expose_in_response' => true]);
        $this->app['env'] = 'production';
        $request()->assertJsonMissingPath('dev_otp');
    }

    public function test_login_code_guesses_are_limited(): void
    {
        config(['services.otp.expose_in_response' => true]);
        $otp = $this->postJson('/api/v1/customer/auth/request-otp', ['identifier' => 'someone@example.com'])->json('dev_otp');
        $wrong = $otp === '000000' ? '111111' : '000000';

        $verify = fn (string $code) => $this->postJson('/api/v1/customer/auth/verify-otp', ['identifier' => 'someone@example.com', 'otp' => $code]);

        for ($i = 0; $i < 5; $i++) {
            $verify($wrong)->assertStatus(422);
        }
        $verify($otp)->assertStatus(429);
    }

    public function test_customers_only_receive_tokens_for_their_own_bookings(): void
    {
        $mine = $this->makeBooking('mine@example.com');
        $this->makeBooking('other@example.com');

        $dashboard = $this->withHeader('Authorization', 'Bearer ' . $this->signIn('mine@example.com'))
            ->getJson('/api/v1/customer/dashboard')->assertOk();

        $this->assertSame([$mine->access_token], array_column($dashboard->json('upcoming_trips'), 'access_token'));
    }

    public function test_reseeding_never_resets_or_reenables_staff_accounts(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $admin->update(['password' => Hash::make('a-brand-new-password'), 'is_active' => false]);

        $this->seed(UsersAndSettingsSeeder::class);

        $this->assertTrue(Hash::check('a-brand-new-password', $admin->fresh()->password));
        $this->assertFalse($admin->fresh()->is_active);
    }

    public function test_staff_password_command_sets_password_and_signs_out_sessions(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $admin->createToken('old-session');

        $this->artisan('justtravel:staff-password', ['email' => $admin->email])
            ->expectsQuestion('New password (at least 12 characters)', 'correct-horse-battery')
            ->expectsQuestion('Repeat the password', 'correct-horse-battery')
            ->assertSuccessful();

        $this->assertTrue(Hash::check('correct-horse-battery', $admin->fresh()->password));
        $this->assertSame(0, $admin->tokens()->count());
    }
}
