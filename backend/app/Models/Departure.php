<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Departure extends Model
{
    protected $fillable = [
        'package_id', 'departure_date', 'return_date', 'departure_airport', 'departure_city',
        'max_capacity', 'confirmed_bookings', 'reserved_seats', 'available_seats',
        'adult_price', 'child_with_bed_price', 'child_no_bed_price', 'infant_price',
        'single_supplement', 'twin_sharing_price', 'triple_sharing_price',
        'booking_deposit', 'booking_deadline', 'status', 'notes',
    ];

    protected function casts(): array
    {
        return [
            'departure_date' => 'date',
            'return_date' => 'date',
            'booking_deadline' => 'date',
            'adult_price' => 'float',
            'child_with_bed_price' => 'float',
            'child_no_bed_price' => 'float',
            'infant_price' => 'float',
            'single_supplement' => 'float',
            'twin_sharing_price' => 'float',
            'triple_sharing_price' => 'float',
            'booking_deposit' => 'float',
        ];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
    public function holds(): HasMany { return $this->hasMany(InventoryHold::class); }
    public function waitlistEntries(): HasMany { return $this->hasMany(WaitlistEntry::class); }
    public function bookings(): HasMany { return $this->hasMany(Booking::class); }

    public function syncAvailabilityStatus(): void
    {
        $remaining = max(0, $this->max_capacity - $this->confirmed_bookings - $this->reserved_seats);
        $this->available_seats = $remaining;

        if ($this->status === 'cancelled' || $this->status === 'closed') {
            return;
        }
        if ($this->booking_deadline && $this->booking_deadline->isPast()) {
            $this->status = 'closed';
        } elseif ($remaining <= 0) {
            $this->status = 'sold_out';
        } elseif ($remaining <= max(3, (int) floor($this->max_capacity * 0.25))) {
            $this->status = 'limited';
        } elseif ($this->confirmed_bookings >= 6) {
            $this->status = 'confirmed';
        } else {
            $this->status = 'open';
        }
    }
}
