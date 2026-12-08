<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activity extends Model
{
    protected $fillable = ['destination_id', 'city_id', 'title', 'slug', 'description', 'duration', 'category', 'price_per_person', 'image_url', 'is_active'];

    protected function casts(): array
    {
        return ['price_per_person' => 'float', 'is_active' => 'boolean'];
    }

    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
    public function city(): BelongsTo { return $this->belongsTo(City::class); }
}
