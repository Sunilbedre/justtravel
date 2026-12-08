<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->date('departure_date')->index();
            $table->date('return_date');
            $table->string('departure_airport', 120);
            $table->string('departure_city', 80)->index();
            $table->unsignedInteger('max_capacity');
            $table->unsignedInteger('confirmed_bookings')->default(0);
            $table->unsignedInteger('reserved_seats')->default(0);
            $table->unsignedInteger('available_seats')->index();
            $table->decimal('adult_price', 12, 2);
            $table->decimal('child_with_bed_price', 12, 2);
            $table->decimal('child_no_bed_price', 12, 2);
            $table->decimal('infant_price', 12, 2)->default(0);
            $table->decimal('single_supplement', 12, 2)->default(0);
            $table->decimal('twin_sharing_price', 12, 2);
            $table->decimal('triple_sharing_price', 12, 2)->nullable();
            $table->decimal('booking_deposit', 12, 2)->default(25000);
            $table->date('booking_deadline')->nullable();
            $table->string('status', 30)->default('open')->index(); // upcoming, open, limited, sold_out, closed, confirmed, cancelled
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_holds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('departure_id')->constrained()->cascadeOnDelete();
            $table->string('session_key', 120)->index();
            $table->unsignedBigInteger('booking_id')->nullable()->index();
            $table->unsignedInteger('seats_held');
            $table->string('status', 20)->default('active')->index(); // active, converted, expired, released
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });

        Schema::create('waitlist_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('departure_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('email')->index();
            $table->string('phone', 30);
            $table->unsignedInteger('seats_requested')->default(1);
            $table->string('status', 20)->default('waiting'); // waiting, notified, converted
            $table->timestamps();
        });

        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('discount_type', 20)->default('fixed'); // fixed, percentage
            $table->decimal('discount_value', 12, 2);
            $table->decimal('min_booking_amount', 12, 2)->default(0);
            $table->decimal('max_discount_amount', 12, 2)->nullable();
            $table->date('valid_from');
            $table->date('valid_until')->index();
            $table->unsignedInteger('usage_limit')->nullable();
            $table->unsignedInteger('used_count')->default(0);
            $table->boolean('is_offer_banner')->default(false);
            $table->text('terms')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupons');
        Schema::dropIfExists('waitlist_entries');
        Schema::dropIfExists('inventory_holds');
        Schema::dropIfExists('departures');
    }
};
