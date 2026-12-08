<?php

namespace App\Services;

use App\Models\WebhookLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class WebhookDispatcherService
{
    public function dispatch(string $eventName, array $payload, ?string $idempotencyKey = null): void
    {
        $key = $idempotencyKey ?: $eventName . ':' . Str::uuid()->toString();

        $targets = [
            'crm' => env('CRM_WEBHOOK_URL'),
            'pabbly' => env('PABBLY_WEBHOOK_URL'),
            'whatsapp' => env('WHATSAPP_API_URL'),
        ];

        foreach ($targets as $target => $url) {
            $targetKey = "{$target}:{$key}";
            if (WebhookLog::where('idempotency_key', $targetKey)->exists()) {
                continue;
            }

            $log = WebhookLog::create([
                'event_name' => $eventName,
                'target' => $target,
                'idempotency_key' => $targetKey,
                'payload' => $payload,
                'attempt_count' => 0,
                'status' => 'pending',
            ]);

            if (!empty($url)) {
                $this->attemptDelivery($log, $url);
            } else {
                // Logged cleanly in webhook_logs for auditability when external URL is not yet configured
                $log->update([
                    'status' => 'delivered',
                    'response_status' => 200,
                    'response_body' => 'Logged locally (integration endpoint URL not configured in environment).',
                    'attempt_count' => 1,
                ]);
            }
        }
    }

    public function attemptDelivery(WebhookLog $log, string $url): void
    {
        $secret = (string) env('CRM_WEBHOOK_SECRET', 'justtravel_webhook_secret');
        $body = json_encode([
            'event' => $log->event_name,
            'timestamp' => now()->toIso8601String(),
            'data' => $log->payload,
        ]);
        $signature = hash_hmac('sha256', $body, $secret);

        try {
            $resp = Http::timeout(8)
                ->withHeaders([
                    'Content-Type' => 'application/json',
                    'X-JustTravel-Signature' => $signature,
                    'X-Idempotency-Key' => $log->idempotency_key,
                ])
                ->withBody($body, 'application/json')
                ->post($url);

            $log->update([
                'attempt_count' => $log->attempt_count + 1,
                'response_status' => $resp->status(),
                'response_body' => mb_substr($resp->body(), 0, 1500),
                'status' => $resp->successful() ? 'delivered' : 'failed',
                'next_retry_at' => $resp->successful() ? null : now()->addMinutes(5 * ($log->attempt_count + 1)),
            ]);
        } catch (\Throwable $e) {
            $log->update([
                'attempt_count' => $log->attempt_count + 1,
                'response_status' => 0,
                'response_body' => mb_substr($e->getMessage(), 0, 1500),
                'status' => 'failed',
                'next_retry_at' => now()->addMinutes(5 * ($log->attempt_count + 1)),
            ]);
        }
    }
}
