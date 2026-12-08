<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Traveller extends Model
{
    protected $fillable = [
        'booking_id', 'traveller_type', 'full_name', 'age', 'gender', 'nationality',
        'date_of_birth', 'passport_number_encrypted', 'passport_expiry',
        'meal_preference', 'special_assistance',
    ];

    protected $hidden = ['passport_number_encrypted'];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'passport_expiry' => 'date',
            'passport_number_encrypted' => 'encrypted',
        ];
    }

    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
}
