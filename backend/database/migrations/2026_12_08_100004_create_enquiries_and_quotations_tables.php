<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code', 40)->unique();
            $table->string('enquiry_type', 30)->default('package')->index(); // package, group_tour, custom, corporate, service, contact
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('package_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('destination_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('email')->index();
            $table->string('phone', 30)->index();
            $table->string('company_name')->nullable();
            $table->string('designation')->nullable();
            $table->string('destination_text')->nullable();
            $table->string('departure_city', 100)->nullable();
            $table->string('travel_month', 40)->nullable();
            $table->date('travel_date')->nullable();
            $table->unsignedInteger('duration_nights')->nullable();
            $table->unsignedInteger('adults')->default(2);
            $table->unsignedInteger('children')->default(0);
            $table->json('child_ages')->nullable();
            $table->string('budget_range', 100)->nullable();
            $table->json('experiences')->nullable();
            $table->json('services_needed')->nullable();
            $table->string('event_type', 100)->nullable();
            $table->text('special_requirements')->nullable();
            $table->string('lead_source', 80)->nullable()->index();
            $table->string('utm_source', 120)->nullable();
            $table->string('utm_medium', 120)->nullable();
            $table->string('utm_campaign', 120)->nullable();
            $table->string('landing_page_url', 500)->nullable();
            $table->boolean('consent_given')->default(false);
            $table->string('status', 30)->default('new')->index(); // new, contacted, quoted, won, lost
            $table->timestamp('follow_up_at')->nullable();
            $table->timestamps();
        });

        Schema::create('quotations', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code', 40)->unique();
            $table->string('access_token', 80)->unique();
            $table->foreignId('enquiry_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('package_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title');
            $table->string('customer_name');
            $table->string('customer_email')->index();
            $table->string('customer_phone', 30);
            $table->json('destinations')->nullable();
            $table->date('travel_start_date')->nullable();
            $table->date('travel_end_date')->nullable();
            $table->unsignedInteger('adults')->default(2);
            $table->unsignedInteger('children')->default(0);
            $table->json('child_ages')->nullable();
            $table->string('status', 30)->default('draft')->index(); // draft, sent, viewed, changes_requested, accepted, payment_pending, converted, expired
            $table->unsignedInteger('current_version')->default(1);
            $table->date('valid_until')->nullable();
            $table->decimal('deposit_required', 12, 2)->default(25000);
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->string('currency', 10)->default('INR');
            $table->text('change_request_notes')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->unsignedBigInteger('converted_booking_id')->nullable();
            $table->timestamps();
        });

        Schema::create('quotation_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quotation_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version_number');
            $table->json('itinerary')->nullable();
            $table->json('flights')->nullable();
            $table->json('hotels')->nullable();
            $table->json('transfers')->nullable();
            $table->json('activities')->nullable();
            $table->json('inclusions')->nullable();
            $table->json('exclusions')->nullable();
            $table->json('pricing_breakdown')->nullable();
            $table->decimal('adult_unit_price', 12, 2)->default(0);
            $table->decimal('child_unit_price', 12, 2)->default(0);
            $table->decimal('taxes_amount', 12, 2)->default(0);
            $table->decimal('service_charge', 12, 2)->default(0);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->decimal('deposit_amount', 12, 2)->default(25000);
            $table->json('payment_schedule')->nullable();
            $table->longText('terms_text')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['quotation_id', 'version_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotation_versions');
        Schema::dropIfExists('quotations');
        Schema::dropIfExists('enquiries');
    }
};
