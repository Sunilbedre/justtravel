<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Package extends Model
{
    protected $fillable = [
        'destination_id', 'title', 'slug', 'subtitle', 'summary', 'overview',
        'duration_nights', 'duration_days', 'cities_covered', 'departure_cities',
        'base_price_per_person', 'offer_price_per_person', 'currency', 'booking_mode',
        'booking_deposit_per_person', 'includes_flights', 'includes_hotel',
        'includes_meals', 'includes_sightseeing', 'includes_transfers', 'includes_visa',
        'meal_plan', 'hotel_category_summary', 'tour_type', 'is_bestselling',
        'is_featured', 'is_international', 'is_domestic', 'is_honeymoon',
        'is_family', 'is_luxury', 'is_group_tour', 'is_active', 'hero_image',
        'highlights', 'inclusions', 'exclusions', 'policies', 'faqs', 'price_note',
        'created_by', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'cities_covered' => 'array',
            'departure_cities' => 'array',
            'highlights' => 'array',
            'inclusions' => 'array',
            'exclusions' => 'array',
            'policies' => 'array',
            'faqs' => 'array',
            'base_price_per_person' => 'float',
            'offer_price_per_person' => 'float',
            'booking_deposit_per_person' => 'float',
            'includes_flights' => 'boolean',
            'includes_hotel' => 'boolean',
            'includes_meals' => 'boolean',
            'includes_sightseeing' => 'boolean',
            'includes_transfers' => 'boolean',
            'includes_visa' => 'boolean',
            'is_bestselling' => 'boolean',
            'is_featured' => 'boolean',
            'is_international' => 'boolean',
            'is_domestic' => 'boolean',
            'is_honeymoon' => 'boolean',
            'is_family' => 'boolean',
            'is_luxury' => 'boolean',
            'is_group_tour' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
    public function categories(): BelongsToMany { return $this->belongsToMany(PackageCategory::class, 'package_category_pivot'); }
    public function itineraries(): HasMany { return $this->hasMany(PackageItinerary::class)->orderBy('day_number'); }
    public function media(): HasMany { return $this->hasMany(PackageMedia::class)->orderBy('sort_order'); }
    public function hotels(): BelongsToMany { return $this->belongsToMany(Hotel::class, 'package_hotel')->withPivot(['tier_label', 'nights', 'room_category']); }
    public function roomCategories(): HasMany { return $this->hasMany(RoomCategory::class); }
    public function addOns(): HasMany { return $this->hasMany(AddOn::class); }
    public function pricingRules(): HasMany { return $this->hasMany(PricingRule::class); }
    public function departures(): HasMany { return $this->hasMany(Departure::class)->orderBy('departure_date'); }
    public function reviews(): HasMany { return $this->hasMany(Review::class); }
}
