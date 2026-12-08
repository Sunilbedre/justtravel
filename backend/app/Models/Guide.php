<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Guide extends Model
{
    protected $fillable = [
        'title', 'slug', 'category', 'destination_id', 'excerpt', 'content',
        'cover_image', 'author_name', 'is_published', 'published_at', 'seo_title', 'seo_description',
    ];

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'published_at' => 'datetime'];
    }

    public function destination(): BelongsTo { return $this->belongsTo(Destination::class); }
}
