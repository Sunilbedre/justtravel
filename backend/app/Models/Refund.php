<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Refund extends Model
{
    protected $fillable = [
        'booking_id', 'payment_id', 'amount', 'reason', 'status',
        'gateway_refund_id', 'processed_by', 'processed_at', 'notes',
    ];

    protected function casts(): array
    {
        return ['amount' => 'float', 'processed_at' => 'datetime'];
    }

    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
    public function payment(): BelongsTo { return $this->belongsTo(Payment::class); }
}
