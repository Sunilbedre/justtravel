<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AddOn extends Model
{
    protected $fillable = ['package_id', 'name', 'description', 'price', 'pricing_type', 'is_active'];

    protected function casts(): array
    {
        return ['price' => 'float', 'is_active' => 'boolean'];
    }

    public function package(): BelongsTo { return $this->belongsTo(Package::class); }
}
