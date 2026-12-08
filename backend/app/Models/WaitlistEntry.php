<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WaitlistEntry extends Model
{
    protected $fillable = ['departure_id', 'name', 'email', 'phone', 'seats_requested', 'status'];

    public function departure(): BelongsTo { return $this->belongsTo(Departure::class); }
}
