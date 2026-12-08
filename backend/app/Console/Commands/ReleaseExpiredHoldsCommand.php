<?php

namespace App\Console\Commands;

use App\Models\WebhookLog;
use App\Services\InventoryHoldService;
use App\Services\WebhookDispatcherService;
use Illuminate\Console\Command;

class ReleaseExpiredHoldsCommand extends Command
{
    protected $signature = 'justtravel:housekeeping';
    protected $description = 'Release expired unpaid departure holds and retry failed webhooks';

    public function handle(InventoryHoldService $holds, WebhookDispatcherService $webhooks): int
    {
        $released = $holds->releaseExpiredHolds();
        $this->info("Released {$released} expired seat hold(s).");

        $failed = WebhookLog::where('status', 'failed')
            ->where('attempt_count', '<', 5)
            ->where(fn ($q) => $q->whereNull('next_retry_at')->orWhere('next_retry_at', '<=', now()))
            ->get();

        foreach ($failed as $log) {
            $url = match ($log->target) {
                'crm' => env('CRM_WEBHOOK_URL'),
                'pabbly' => env('PABBLY_WEBHOOK_URL'),
                'whatsapp' => env('WHATSAPP_API_URL'),
                default => null,
            };
            if ($url) {
                $webhooks->attemptDelivery($log, $url);
            }
        }

        return self::SUCCESS;
    }
}
