<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryHold extends Model
{
    protected $fillable = ['departure_id', 'session_key', 'booking_id', 'seats_held', 'status', 'expires_at'];

    protected function casts(): array
    {
        return ['expires_at' => 'datetime'];
    }

    public function departure(): BelongsTo { return $this->belongsTo(Departure::class); }
    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
}
