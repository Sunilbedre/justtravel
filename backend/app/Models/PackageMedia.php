<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackageMedia extends Model
{
    protected $fillable = ['package_id', 'url', 'alt_text', 'caption', 'media_type', 'sort_order', 'is_primary'];

    protected function casts(): array
    {
        return ['is_primary' => 'boolean'];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
}
