<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PricingRule extends Model
{
    protected $fillable = [
        'package_id', 'name', 'season_start', 'season_end', 'departure_city', 'hotel_tier',
        'adult_price', 'child_with_bed_price', 'child_no_bed_price', 'infant_price',
        'single_supplement', 'gst_percent', 'tcs_percent', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'season_start' => 'date',
            'season_end' => 'date',
            'adult_price' => 'float',
            'child_with_bed_price' => 'float',
            'child_no_bed_price' => 'float',
            'infant_price' => 'float',
            'single_supplement' => 'float',
            'gst_percent' => 'float',
            'tcs_percent' => 'float',
            'is_active' => 'boolean',
        ];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
}
