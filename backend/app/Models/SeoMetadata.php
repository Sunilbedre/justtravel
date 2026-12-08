<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoMetadata extends Model
{
    protected $table = 'seo_metadata';
    protected $fillable = ['path', 'title', 'description', 'canonical_url', 'og_title', 'og_description', 'og_image', 'schema_type', 'schema_json', 'robots'];

    protected function casts(): array
    {
        return ['schema_json' => 'array'];
    }
}
