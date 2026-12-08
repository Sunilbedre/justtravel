<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code', 'title', 'description', 'discount_type', 'discount_value',
        'min_booking_amount', 'max_discount_amount', 'valid_from', 'valid_until',
        'usage_limit', 'used_count', 'is_offer_banner', 'terms', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'discount_value' => 'float',
            'min_booking_amount' => 'float',
            'max_discount_amount' => 'float',
            'valid_from' => 'date',
            'valid_until' => 'date',
            'is_offer_banner' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
