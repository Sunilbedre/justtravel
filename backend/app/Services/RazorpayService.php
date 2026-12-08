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
        $this->keyId = (string) env('RAZORPAY_KEY_ID', '');
        $this->keySecret = (string) env('RAZORPAY_KEY_SECRET', '');
        $this->webhookSecret = (string) env('RAZORPAY_WEBHOOK_SECRET', '');
        $this->mode = (string) env('RAZORPAY_MODE', 'sandbox');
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
        $secret = $this->keySecret ?: 'just_travel_sandbox_secret';
        $expected = hash_hmac('sha256', $orderId . '|' . $paymentId, $secret);
        return hash_equals($expected, $signature);
    }

    public function verifyWebhookSignature(string $rawBody, string $signature): bool
    {
        $secret = $this->webhookSecret ?: ($this->keySecret ?: 'just_travel_sandbox_webhook_secret');
        $expected = hash_hmac('sha256', $rawBody, $secret);
        return hash_equals($expected, $signature);
    }

    public function generateSandboxSignature(string $orderId, string $paymentId): string
    {
        $secret = $this->keySecret ?: 'just_travel_sandbox_secret';
        return hash_hmac('sha256', $orderId . '|' . $paymentId, $secret);
    }
}
