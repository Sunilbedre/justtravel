<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentAuditFlag extends Model
{
    protected $fillable = ['source_url', 'source_page_title', 'entity_type', 'entity_slug', 'severity', 'issue_summary', 'details', 'status', 'resolved_by', 'resolved_at'];

    protected function casts(): array
    {
        return ['resolved_at' => 'datetime'];
    }
}
