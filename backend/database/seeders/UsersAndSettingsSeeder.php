<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UsersAndSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $staff = [
            ['name' => 'Just Travel Admin', 'email' => 'admin@just-travel.in', 'role' => 'super_admin', 'phone' => '+91 96060 82001', 'department' => 'Management'],
            ['name' => 'Aarav Nair', 'email' => 'consultant@just-travel.in', 'role' => 'travel_consultant', 'phone' => '+91 96060 75001', 'department' => 'Holiday Advisory'],
            ['name' => 'Meera Rao', 'email' => 'sales@just-travel.in', 'role' => 'sales_manager', 'phone' => '+91 96060 82001', 'department' => 'Sales & Corporate'],
            ['name' => 'Vikram Kulkarni', 'email' => 'operations@just-travel.in', 'role' => 'operations', 'phone' => '+91 96060 75001', 'department' => 'Tour Operations'],
            ['name' => 'Priya Menon', 'email' => 'finance@just-travel.in', 'role' => 'finance', 'phone' => '+91 96060 82001', 'department' => 'Finance & Refunds'],
            ['name' => 'Ananya Deshmukh', 'email' => 'content@just-travel.in', 'role' => 'content_manager', 'phone' => '+91 96060 75001', 'department' => 'Content & SEO'],
        ];

        // Existing accounts are left alone, so re-seeding never resets a password or re-enables a disabled user.
        $initialPassword = (string) config('services.seed_staff_password');
        $created = 0;

        foreach ($staff as $u) {
            if (User::where('email', $u['email'])->exists()) {
                continue;
            }

            $user = new User([
                'name' => $u['name'],
                'email' => $u['email'],
                'password' => Hash::make($initialPassword !== '' ? $initialPassword : Str::random(40)),
                'role' => $u['role'],
                'phone' => $u['phone'],
                'department' => $u['department'],
                'is_active' => true,
            ]);
            $user->email_verified_at = now();
            $user->save();
            $created++;
        }

        if ($created > 0 && $initialPassword === '') {
            $this->command?->warn("Created {$created} staff account(s) with random passwords. Set one with: php artisan justtravel:staff-password <email>");
        }

        $settings = [
            [
                'key' => 'brand_contact',
                'group_name' => 'general',
                'is_public' => true,
                'value' => [
                    'brand_name' => 'Just Travel',
                    'tagline' => 'EXPLORE • EXPERIENCE • CHERISH',
                    'phone_primary' => '+91 96060 82001',
                    'phone_secondary' => '+91 96060 75001',
                    'whatsapp_number' => '+919606075001',
                    'email' => 'info@just-travel.in',
                    'address' => 'T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru, Karnataka – 560001',
                    'city' => 'Bengaluru',
                    'country' => 'India',
                    'website' => 'https://just-travel.in',
                    'logo_url' => '/media/brand/logo.png',
                ],
            ],
            [
                'key' => 'booking_policies',
                'group_name' => 'policies',
                'is_public' => true,
                'value' => [
                    'default_deposit_per_person' => 25000,
                    'hold_ttl_minutes' => 15,
                    'gst_percent' => 5.0,
                    'tcs_percent' => 5.0,
                    'cancellation_slabs' => [
                        ['period' => '90 days or more before departure', 'charge' => '25% of the total tour cost (minimum ₹25,000 non-refundable deposit)'],
                        ['period' => '60–89 days before departure', 'charge' => '50% of the total tour cost (excluding the non-refundable ₹25,000 booking deposit)'],
                        ['period' => '45–59 days before departure', 'charge' => '75% of the total tour cost (excluding the non-refundable ₹25,000 booking deposit)'],
                        ['period' => 'Less than 45 days before departure', 'charge' => '100% of the total tour cost (no refund)'],
                    ],
                ],
            ],
            [
                'key' => 'integrations_status',
                'group_name' => 'integrations',
                'is_public' => false,
                'value' => [
                    'razorpay_mode' => config('services.razorpay.mode', 'sandbox'),
                    'whatsapp_enabled' => !empty(env('WHATSAPP_ACCESS_TOKEN')),
                    'pabbly_enabled' => !empty(env('PABBLY_WEBHOOK_URL')),
                    'crm_webhook_enabled' => !empty(env('CRM_WEBHOOK_URL')),
                ],
            ],
        ];

        foreach ($settings as $s) {
            WebsiteSetting::updateOrCreate(['key' => $s['key']], $s);
        }
    }
}
