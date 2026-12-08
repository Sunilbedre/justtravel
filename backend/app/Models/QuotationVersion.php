<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuotationVersion extends Model
{
    protected $fillable = [
        'quotation_id', 'version_number', 'itinerary', 'flights', 'hotels', 'transfers',
        'activities', 'inclusions', 'exclusions', 'pricing_breakdown', 'adult_unit_price',
        'child_unit_price', 'taxes_amount', 'service_charge', 'discount_amount',
        'total_amount', 'deposit_amount', 'payment_schedule', 'terms_text', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'itinerary' => 'array',
            'flights' => 'array',
            'hotels' => 'array',
            'transfers' => 'array',
            'activities' => 'array',
            'inclusions' => 'array',
            'exclusions' => 'array',
            'pricing_breakdown' => 'array',
            'payment_schedule' => 'array',
            'adult_unit_price' => 'float',
            'child_unit_price' => 'float',
            'taxes_amount' => 'float',
            'service_charge' => 'float',
            'discount_amount' => 'float',
            'total_amount' => 'float',
            'deposit_amount' => 'float',
        ];
    }

    public function quotation(): BelongsTo { return $this->belongsTo(Quotation::class); }
}
