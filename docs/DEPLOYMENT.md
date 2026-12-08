# Just Travel — Deployment & Operations Guide

## Architecture
- **Frontend:** Next.js 16 (App Router, TypeScript, Tailwind CSS) serving SSR/SEO public pages, checkout, customer portal, and admin UI.
- **Backend:** Laravel 13 REST API with Sanctum auth, DomPDF generator, Redis cache/queues (`predis`), and PostgreSQL 16.

## Environment Setup
1. Copy `backend/.env.example` → `backend/.env` and configure:
   - PostgreSQL (`DB_CONNECTION=pgsql`, `DB_DATABASE=just_travel`)
   - Redis (`REDIS_CLIENT=predis`, `CACHE_STORE=redis`, `QUEUE_CONNECTION=redis`)
   - Razorpay live credentials (`RAZORPAY_MODE=live`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`)
   - Integration webhooks (`CRM_WEBHOOK_URL`, `CRM_WEBHOOK_SECRET`, `PABBLY_WEBHOOK_URL`, `WHATSAPP_API_URL`, `WHATSAPP_ACCESS_TOKEN`)
2. Copy `frontend/.env.example` → `frontend/.env.local` and configure `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, and analytics IDs (`NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_CLARITY_ID`).

## Database & Seed Execution
```bash
cd backend
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force
```

## Background Workers & Scheduled Housekeeping
Run Laravel queue workers and schedule the 15-minute inventory hold expiration & webhook retry command:
```bash
php artisan queue:work redis --tries=3
# Cron (every minute):
* * * * * cd /path/to/backend && php artisan justtravel:housekeeping >> /dev/null 2>&1
```

## Production Build & Launch
```bash
cd frontend
npm ci
npm run build
npm start -- -p 3000
```
Place Nginx / CloudFront / Cloudflare in front with SSL termination, routing `/api/*` to Laravel (PHP-FPM) and all web routes to Next.js. Configure automated daily `pg_dump` backups for PostgreSQL and encrypted S3/object storage for `storage/app/private/documents`.
