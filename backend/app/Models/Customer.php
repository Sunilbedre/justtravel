<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Sanctum\HasApiTokens;

class Customer extends Model
{
    use HasApiTokens;

    protected $fillable = [
        'user_id', 'name', 'email', 'phone', 'whatsapp_number', 'city',
        'billing_address', 'gst_company', 'gstin', 'marketing_consent',
        'otp_code_hash', 'otp_expires_at', 'email_verified_at', 'phone_verified_at', 'notes',
    ];

    protected $hidden = ['otp_code_hash'];

    protected function casts(): array
    {
        return [
            'marketing_consent' => 'boolean',
            'otp_expires_at' => 'datetime',
            'email_verified_at' => 'datetime',
            'phone_verified_at' => 'datetime',
        ];
    }

    public function bookings(): HasMany { return $this->hasMany(Booking::class); }
    public function enquiries(): HasMany { return $this->hasMany(Enquiry::class); }
    public function quotations(): HasMany { return $this->hasMany(Quotation::class); }
    public function travelDocuments(): HasMany { return $this->hasMany(TravelDocument::class); }
    public function supportRequests(): HasMany { return $this->hasMany(SupportRequest::class); }
    public function savedPackages(): BelongsToMany { return $this->belongsToMany(Package::class, 'saved_packages')->withTimestamps(); }
}
