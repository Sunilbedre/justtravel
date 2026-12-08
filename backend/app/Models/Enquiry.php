<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Enquiry extends Model
{
    protected $fillable = [
        'reference_code', 'enquiry_type', 'customer_id', 'package_id', 'destination_id',
        'assigned_to', 'name', 'email', 'phone', 'company_name', 'designation',
        'destination_text', 'departure_city', 'travel_month', 'travel_date', 'duration_nights',
        'adults', 'children', 'child_ages', 'budget_range', 'experiences', 'services_needed',
        'event_type', 'special_requirements', 'lead_source', 'utm_source', 'utm_medium',
        'utm_campaign', 'landing_page_url', 'consent_given', 'status', 'follow_up_at',
    ];

    protected function casts(): array
    {
        return [
            'travel_date' => 'date',
            'follow_up_at' => 'datetime',
            'child_ages' => 'array',
            'experiences' => 'array',
            'services_needed' => 'array',
            'consent_given' => 'boolean',
        ];
    }

    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }
    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
    public function assignee(): BelongsTo { return $this->belongsTo(User::class, 'assigned_to'); }
    public function quotations(): HasMany { return $this->hasMany(Quotation::class); }
}
