<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class RazorpayService
{
    private string $keyId;
    private string $keySecret;
    private string $webhookSecret;
    private string $mode;

    public function __construct()
    {
        // Read through config(): env() returns nothing once `php artisan config:cache` has run.
        $this->keyId = (string) config('services.razorpay.key_id');
        $this->keySecret = (string) config('services.razorpay.key_secret');
        $this->webhookSecret = (string) config('services.razorpay.webhook_secret');
        $this->mode = (string) config('services.razorpay.mode', 'sandbox');
    }

    public function isLiveConfigured(): bool
    {
        return !empty($this->keyId) && !empty($this->keySecret) && $this->mode !== 'sandbox';
    }

    public function publicKey(): string
    {
        return $this->keyId ?: 'rzp_test_justtravel_sandbox';
    }

    public function createOrder(float $amountInInr, string $receipt, array $notes = []): array
    {
        $amountPaise = (int) round($amountInInr * 100);

        if ($this->isLiveConfigured()) {
            $response = Http::withBasicAuth($this->keyId, $this->keySecret)
                ->post('https://api.razorpay.com/v1/orders', [
                    'amount' => $amountPaise,
                    'currency' => 'INR',
                    'receipt' => $receipt,
                    'notes' => $notes,
                ]);

            $response->throw();
            return $response->json();
        }

        // Sandbox deterministic order object (requires valid HMAC signature verification on verify)
        return [
            'id' => 'order_' . Str::random(14),
            'entity' => 'order',
            'amount' => $amountPaise,
            'currency' => 'INR',
            'receipt' => $receipt,
            'status' => 'created',
            'sandbox' => true,
        ];
    }

    public function verifyPaymentSignature(string $orderId, string $paymentId, string $signature): bool
    {
        return $this->signatureMatches($orderId . '|' . $paymentId, $signature, $this->keySecret);
    }

    public function verifyWebhookSignature(string $rawBody, string $signature): bool
    {
        return $this->signatureMatches($rawBody, $signature, $this->webhookSecret);
    }

    // No fallback secret: without a configured one, nothing can be verified as paid.
    private function signatureMatches(string $payload, string $signature, string $secret): bool
    {
        return $secret !== '' && hash_equals(hash_hmac('sha256', $payload, $secret), $signature);
    }
}
