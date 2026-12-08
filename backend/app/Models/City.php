<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class City extends Model
{
    protected $fillable = [
        'destination_id', 'name', 'slug', 'overview', 'highlights',
        'best_time_to_visit', 'recommended_duration', 'hero_image', 'is_popular', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'is_popular' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
}
