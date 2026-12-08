<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    protected $fillable = [
        'package_id', 'destination_id', 'customer_name', 'customer_location',
        'trip_title', 'rating', 'content', 'media_url', 'video_url',
        'is_approved', 'is_featured', 'travel_date',
    ];

    protected function casts(): array
    {
        return ['is_approved' => 'boolean', 'is_featured' => 'boolean', 'travel_date' => 'date'];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
}
