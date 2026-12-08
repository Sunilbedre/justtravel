<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Booking extends Model
{
    protected $fillable = [
        'booking_ref', 'booking_mode', 'package_id', 'departure_id', 'quotation_id',
        'customer_id', 'coupon_id', 'departure_city', 'travel_date', 'return_date',
        'hotel_tier', 'room_selection', 'adults', 'children', 'child_ages',
        'add_ons_snapshot', 'pricing_snapshot', 'base_amount', 'addons_amount',
        'discount_amount', 'tax_amount', 'total_amount', 'deposit_amount',
        'paid_amount', 'balance_amount', 'payment_type', 'status',
        'primary_name', 'primary_email', 'primary_phone', 'billing_address',
        'gst_company', 'gst_number', 'special_requests', 'terms_accepted_at',
        'cancelled_at', 'cancellation_reason', 'cancellation_fee', 'refund_eligible_amount',
    ];

    // Secret that proves the caller owns this booking. Only revealed where explicitly made visible.
    protected $hidden = ['access_token'];

    protected static function booted(): void
    {
        static::creating(function (Booking $booking) {
            $booking->access_token ??= Str::random(40);
        });
    }

    protected function casts(): array
    {
        return [
            'travel_date' => 'date',
            'return_date' => 'date',
            'child_ages' => 'array',
            'add_ons_snapshot' => 'array',
            'pricing_snapshot' => 'array',
            'base_amount' => 'float',
            'addons_amount' => 'float',
            'discount_amount' => 'float',
            'tax_amount' => 'float',
            'total_amount' => 'float',
            'deposit_amount' => 'float',
            'paid_amount' => 'float',
            'balance_amount' => 'float',
            'cancellation_fee' => 'float',
            'refund_eligible_amount' => 'float',
            'terms_accepted_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
    public function departure(): BelongsTo { return $this->belongsTo(Departure::class); }
    public function quotation(): BelongsTo { return $this->belongsTo(Quotation::class); }
    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }
    public function coupon(): BelongsTo { return $this->belongsTo(Coupon::class); }
    public function travellers(): HasMany { return $this->hasMany(Traveller::class); }
    public function payments(): HasMany { return $this->hasMany(Payment::class); }
    public function refunds(): HasMany { return $this->hasMany(Refund::class); }
}
