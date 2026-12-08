<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebhookLog extends Model
{
    protected $fillable = [
        'event_name', 'target', 'idempotency_key', 'payload',
        'response_status', 'response_body', 'attempt_count', 'status', 'next_retry_at',
    ];

    protected function casts(): array
    {
        return ['payload' => 'array', 'next_retry_at' => 'datetime'];
    }
}
