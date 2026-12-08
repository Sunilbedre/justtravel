<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoomCategory extends Model
{
    protected $fillable = [
        'package_id', 'name', 'hotel_tier', 'adult_price_delta',
        'child_with_bed_price', 'child_no_bed_price', 'infant_price', 'single_supplement', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'adult_price_delta' => 'float',
            'child_with_bed_price' => 'float',
            'child_no_bed_price' => 'float',
            'infant_price' => 'float',
            'single_supplement' => 'float',
            'is_active' => 'boolean',
        ];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
}
