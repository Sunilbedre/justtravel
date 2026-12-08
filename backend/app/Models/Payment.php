<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Payment extends Model
{
    protected $fillable = [
        'booking_id', 'gateway', 'gateway_order_id', 'gateway_payment_id',
        'idempotency_key', 'payment_link_token', 'amount', 'currency',
        'payment_stage', 'status', 'receipt_number', 'gateway_payload', 'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'gateway_payload' => 'array',
            'verified_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
    public function refunds(): HasMany { return $this->hasMany(Refund::class); }
}
