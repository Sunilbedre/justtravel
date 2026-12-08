<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('destinations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('country', 120)->index();
            $table->string('region', 120)->nullable()->index();
            $table->boolean('is_international')->default(true)->index();
            $table->string('tagline')->nullable();
            $table->text('overview')->nullable();
            $table->longText('description')->nullable();
            $table->json('best_time_to_visit')->nullable();
            $table->text('visa_info')->nullable();
            $table->string('currency_language')->nullable();
            $table->string('recommended_duration', 100)->nullable();
            $table->json('top_attractions')->nullable();
            $table->json('things_to_do')->nullable();
            $table->json('gallery')->nullable();
            $table->json('faqs')->nullable();
            $table->string('hero_image')->nullable();
            $table->string('card_image')->nullable();
            $table->boolean('is_trending')->default(false)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->integer('sort_order')->default(0);
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();
        });

        Schema::create('cities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('destination_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug');
            $table->text('overview')->nullable();
            $table->json('highlights')->nullable();
            $table->string('best_time_to_visit')->nullable();
            $table->string('recommended_duration', 80)->nullable();
            $table->string('hero_image')->nullable();
            $table->boolean('is_popular')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['destination_id', 'slug']);
        });

        Schema::create('package_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->boolean('is_experience')->default(true)->index();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();
        });

        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('destination_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('subtitle')->nullable();
            $table->text('summary')->nullable();
            $table->longText('overview')->nullable();
            $table->unsignedInteger('duration_nights')->index();
            $table->unsignedInteger('duration_days');
            $table->json('cities_covered')->nullable();
            $table->json('departure_cities')->nullable();
            $table->decimal('base_price_per_person', 12, 2)->index();
            $table->decimal('offer_price_per_person', 12, 2)->nullable();
            $table->string('currency', 10)->default('INR');
            $table->string('booking_mode', 20)->default('request')->index(); // instant, request, custom
            $table->decimal('booking_deposit_per_person', 12, 2)->default(25000);
            $table->boolean('includes_flights')->default(false)->index();
            $table->boolean('includes_hotel')->default(true);
            $table->boolean('includes_meals')->default(true);
            $table->boolean('includes_sightseeing')->default(true);
            $table->boolean('includes_transfers')->default(true);
            $table->boolean('includes_visa')->default(false);
            $table->string('meal_plan', 80)->nullable(); // Daily Breakfast, Half Board, Full Board, Selected Meals
            $table->string('hotel_category_summary', 80)->nullable(); // 3-Star, 4-Star, 5-Star, Luxury Resort
            $table->string('tour_type', 20)->default('private')->index(); // private, group, both
            $table->boolean('is_bestselling')->default(false)->index();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_international')->default(true)->index();
            $table->boolean('is_domestic')->default(false)->index();
            $table->boolean('is_honeymoon')->default(false)->index();
            $table->boolean('is_family')->default(false)->index();
            $table->boolean('is_luxury')->default(false)->index();
            $table->boolean('is_group_tour')->default(false)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->string('hero_image')->nullable();
            $table->json('highlights')->nullable();
            $table->json('inclusions')->nullable();
            $table->json('exclusions')->nullable();
            $table->json('policies')->nullable();
            $table->json('faqs')->nullable();
            $table->string('price_note')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('package_category_pivot', function (Blueprint $table) {
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->foreignId('package_category_id')->constrained()->cascadeOnDelete();
            $table->primary(['package_id', 'package_category_id']);
        });

        Schema::create('package_itineraries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('day_number');
            $table->string('title');
            $table->longText('description')->nullable();
            $table->json('activities')->nullable();
            $table->json('meals')->nullable();
            $table->string('accommodation')->nullable();
            $table->string('transportation')->nullable();
            $table->string('image_url')->nullable();
            $table->string('duration_text', 80)->nullable();
            $table->timestamps();
            $table->unique(['package_id', 'day_number']);
        });

        Schema::create('package_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->string('url');
            $table->string('alt_text')->nullable();
            $table->string('caption')->nullable();
            $table->string('media_type', 20)->default('image');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        Schema::create('hotels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('destination_id')->constrained()->cascadeOnDelete();
            $table->foreignId('city_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->unsignedTinyInteger('star_rating')->default(4);
            $table->string('location')->nullable();
            $table->text('description')->nullable();
            $table->json('amenities')->nullable();
            $table->string('image_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('package_hotel', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->foreignId('hotel_id')->constrained()->cascadeOnDelete();
            $table->string('tier_label', 40)->default('4-star'); // 3-star, 4-star, 5-star
            $table->unsignedInteger('nights')->default(1);
            $table->string('room_category', 100)->nullable();
            $table->timestamps();
        });

        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('destination_id')->constrained()->cascadeOnDelete();
            $table->foreignId('city_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('duration', 60)->nullable();
            $table->string('category', 80)->nullable();
            $table->decimal('price_per_person', 12, 2)->nullable();
            $table->string('image_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('room_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->string('name', 80); // Twin Sharing, Single Occupancy, Triple Sharing, Family Room
            $table->string('hotel_tier', 40)->default('4-star'); // 3-star, 4-star, 5-star
            $table->decimal('adult_price_delta', 12, 2)->default(0);
            $table->decimal('child_with_bed_price', 12, 2);
            $table->decimal('child_no_bed_price', 12, 2);
            $table->decimal('infant_price', 12, 2)->default(0);
            $table->decimal('single_supplement', 12, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('add_ons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2);
            $table->string('pricing_type', 20)->default('per_person'); // per_person, per_booking, per_night
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('pricing_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->date('season_start')->nullable();
            $table->date('season_end')->nullable();
            $table->string('departure_city', 80)->nullable();
            $table->string('hotel_tier', 40)->nullable();
            $table->decimal('adult_price', 12, 2);
            $table->decimal('child_with_bed_price', 12, 2);
            $table->decimal('child_no_bed_price', 12, 2);
            $table->decimal('infant_price', 12, 2)->default(0);
            $table->decimal('single_supplement', 12, 2)->default(0);
            $table->decimal('gst_percent', 5, 2)->default(5.00);
            $table->decimal('tcs_percent', 5, 2)->default(5.00);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('saved_packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['customer_id', 'package_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saved_packages');
        Schema::dropIfExists('pricing_rules');
        Schema::dropIfExists('add_ons');
        Schema::dropIfExists('room_categories');
        Schema::dropIfExists('activities');
        Schema::dropIfExists('package_hotel');
        Schema::dropIfExists('hotels');
        Schema::dropIfExists('package_media');
        Schema::dropIfExists('package_itineraries');
        Schema::dropIfExists('package_category_pivot');
        Schema::dropIfExists('packages');
        Schema::dropIfExists('package_categories');
        Schema::dropIfExists('cities');
        Schema::dropIfExists('destinations');
    }
};
