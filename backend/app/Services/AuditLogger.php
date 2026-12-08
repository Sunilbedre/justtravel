<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogger
{
    public static function log(string $action, string $entityType, ?int $entityId, ?array $oldValues = null, ?array $newValues = null, ?Request $request = null): void
    {
        $req = $request ?? request();
        AuditLog::create([
            'user_id' => $req?->user()?->id,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => $req?->ip(),
            'user_agent' => mb_substr((string) $req?->userAgent(), 0, 490),
        ]);
    }
}
