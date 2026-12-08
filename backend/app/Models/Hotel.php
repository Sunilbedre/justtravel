<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Hotel extends Model
{
    protected $fillable = ['destination_id', 'city_id', 'name', 'star_rating', 'location', 'description', 'amenities', 'image_url', 'is_active'];

    protected function casts(): array
    {
        return ['amenities' => 'array', 'is_active' => 'boolean'];
    }

    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
    public function city(): BelongsTo { return $this->belongsTo(City::class); }
}
