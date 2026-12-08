<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackageItinerary extends Model
{
    protected $fillable = [
        'package_id', 'day_number', 'title', 'description', 'activities',
        'meals', 'accommodation', 'transportation', 'image_url', 'duration_text',
    ];

    protected function casts(): array
    {
        return [
            'activities' => 'array',
            'meals' => 'array',
        ];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
}
