# Just Travel — Holiday Discovery, Booking & CRM Platform

Modern, database-driven travel discovery, fixed group departure booking, custom quotation, and customer management platform for **Just Travel** (`EXPLORE • EXPERIENCE • CHERISH`).

## Stack
- **Frontend:** Next.js 16 (App Router, TypeScript, Tailwind CSS) in `frontend/`
- **Backend:** Laravel 13 REST API, Sanctum Auth, DomPDF, PostgreSQL 16, Redis (`predis`) in `backend/`
- **Docs:** [API Reference](docs/API.md), [Deployment Guide](docs/DEPLOYMENT.md), [Content Audit](docs/CONTENT_AUDIT.md), [QA Report](docs/QA_REPORT.md)

## Quick Start
1. **Database & Cache:** Start PostgreSQL 16 (`just_travel`) and Redis (`docker compose up -d`).
2. **Backend:**
   ```bash
   cd backend
   cp .env.example .env
   composer install
   php artisan key:generate
   php artisan migrate --force
   php artisan db:seed --force
   php artisan serve --port=8000
   ```
3. **Frontend:**
   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   npm run build
   npm run start -- -p 3100
   ```
