<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'title', 'slug', 'short_description', 'full_description',
        'benefits', 'faqs', 'image_url', 'sort_order', 'is_active', 'seo_title', 'seo_description',
    ];

    protected function casts(): array
    {
        return ['benefits' => 'array', 'faqs' => 'array', 'is_active' => 'boolean'];
    }
}
