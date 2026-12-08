<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TravelDocument extends Model
{
    protected $fillable = [
        'customer_id', 'booking_id', 'document_type', 'original_filename',
        'encrypted_path', 'mime_type', 'file_size', 'is_verified', 'uploaded_by', 'expires_at',
    ];

    protected $hidden = ['encrypted_path'];

    protected function casts(): array
    {
        return ['is_verified' => 'boolean', 'expires_at' => 'date'];
    }

    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }
    public function booking(): BelongsTo { return $this->belongsTo(Booking::class); }
}
