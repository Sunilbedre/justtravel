<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_ref', 40)->unique();
            $table->string('booking_mode', 20)->default('request')->index(); // instant, request, custom
            $table->foreignId('package_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('departure_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('quotation_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('coupon_id')->nullable()->constrained()->nullOnDelete();
            $table->string('departure_city', 80)->nullable();
            $table->date('travel_date')->nullable();
            $table->date('return_date')->nullable();
            $table->string('hotel_tier', 40)->default('4-star');
            $table->string('room_selection', 80)->default('Twin Sharing');
            $table->unsignedInteger('adults')->default(2);
            $table->unsignedInteger('children')->default(0);
            $table->json('child_ages')->nullable();
            $table->json('add_ons_snapshot')->nullable();
            $table->json('pricing_snapshot'); // Historical immutable pricing breakdown
            $table->decimal('base_amount', 12, 2);
            $table->decimal('addons_amount', 12, 2)->default(0);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2);
            $table->decimal('deposit_amount', 12, 2)->default(0);
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->decimal('balance_amount', 12, 2)->default(0);
            $table->string('payment_type', 20)->default('deposit'); // full, deposit, link
            $table->string('status', 30)->default('pending_confirmation')->index(); // pending_confirmation, awaiting_payment, partially_paid, confirmed, cancelled, completed, refunded
            $table->string('primary_name');
            $table->string('primary_email')->index();
            $table->string('primary_phone', 30);
            $table->text('billing_address')->nullable();
            $table->string('gst_company')->nullable();
            $table->string('gst_number', 30)->nullable();
            $table->text('special_requests')->nullable();
            $table->timestamp('terms_accepted_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->decimal('cancellation_fee', 12, 2)->default(0);
            $table->decimal('refund_eligible_amount', 12, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('travellers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('traveller_type', 20)->default('adult'); // adult, child, infant
            $table->string('full_name');
            $table->unsignedTinyInteger('age')->nullable();
            $table->string('gender', 20)->nullable();
            $table->string('nationality', 80)->default('Indian');
            $table->date('date_of_birth')->nullable();
            $table->text('passport_number_encrypted')->nullable();
            $table->date('passport_expiry')->nullable();
            $table->string('meal_preference', 80)->nullable();
            $table->text('special_assistance')->nullable();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('gateway', 30)->default('razorpay'); // razorpay, bank_transfer, manual_link
            $table->string('gateway_order_id', 120)->nullable()->index();
            $table->string('gateway_payment_id', 120)->nullable()->unique();
            $table->string('idempotency_key', 120)->nullable()->unique();
            $table->string('payment_link_token', 80)->nullable()->unique();
            $table->decimal('amount', 12, 2);
            $table->string('currency', 10)->default('INR');
            $table->string('payment_stage', 30)->default('deposit'); // deposit, balance, full, custom_link
            $table->string('status', 30)->default('created')->index(); // created, authorized, captured, failed, refunded
            $table->string('receipt_number', 60)->nullable()->unique();
            $table->json('gateway_payload')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('refunds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payment_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->text('reason');
            $table->string('status', 30)->default('pending')->index(); // pending, processed, rejected
            $table->string('gateway_refund_id', 120)->nullable();
            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('processed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('travellers');
        Schema::dropIfExists('bookings');
    }
};
