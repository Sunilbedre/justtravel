<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Destination extends Model
{
    protected $fillable = [
        'name', 'slug', 'country', 'region', 'is_international', 'tagline',
        'overview', 'description', 'best_time_to_visit', 'visa_info',
        'currency_language', 'recommended_duration', 'top_attractions',
        'things_to_do', 'gallery', 'faqs', 'hero_image', 'card_image',
        'is_trending', 'is_active', 'sort_order', 'seo_title', 'seo_description',
    ];

    protected function casts(): array
    {
        return [
            'is_international' => 'boolean',
            'is_trending' => 'boolean',
            'is_active' => 'boolean',
            'best_time_to_visit' => 'array',
            'top_attractions' => 'array',
            'things_to_do' => 'array',
            'gallery' => 'array',
            'faqs' => 'array',
        ];
    }

    public function cities(): HasMany { return $this->hasMany(City::class); }
    public function packages(): HasMany { return $this->hasMany(Package::class); }
    public function hotels(): HasMany { return $this->hasMany(Hotel::class); }
    public function activities(): HasMany { return $this->hasMany(Activity::class); }
    public function guides(): HasMany { return $this->hasMany(Guide::class); }
}
