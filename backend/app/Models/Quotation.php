<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quotation extends Model
{
    protected $fillable = [
        'reference_code', 'access_token', 'enquiry_id', 'customer_id', 'package_id', 'created_by',
        'title', 'customer_name', 'customer_email', 'customer_phone', 'destinations',
        'travel_start_date', 'travel_end_date', 'adults', 'children', 'child_ages',
        'status', 'current_version', 'valid_until', 'deposit_required', 'total_amount',
        'currency', 'change_request_notes', 'accepted_at', 'converted_booking_id',
    ];

    protected function casts(): array
    {
        return [
            'destinations' => 'array',
            'child_ages' => 'array',
            'travel_start_date' => 'date',
            'travel_end_date' => 'date',
            'valid_until' => 'date',
            'accepted_at' => 'datetime',
            'deposit_required' => 'float',
            'total_amount' => 'float',
        ];
    }

    public function enquiry(): BelongsTo { return $this->belongsTo(Enquiry::class); }
    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }
    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function versions(): HasMany { return $this->hasMany(QuotationVersion::class)->orderByDesc('version_number'); }
    public function latestVersion() { return $this->hasOne(QuotationVersion::class)->latestOfMany('version_number'); }
}
