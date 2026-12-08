# Just Travel Platform — REST API Reference

Base URL: `http://127.0.0.1:8000/api/v1`

## 1. Public Catalog, Search & SEO
- `GET /homepage` — Returns trending destinations (with package counts & verified starting prices), bestselling packages, upcoming group departures, experience categories, active admin offers, approved reviews, published guides, services, and public settings.
- `GET /destinations` — Lists all active destinations with cities, package counts, and starting prices.
- `GET /destinations/{country}/{city?}` — Dynamic destination/city landing data including packages, attractions, things to do, best time to visit, visa info, FAQs, and guides.
- `GET /packages` — Database-backed filtering & sorting.
  - Filters: `q`, `country`, `destination`, `departure_city`, `travel_month`, `price_min`, `price_max`, `duration_min`, `duration_max`, `holiday_type`, `experience`, `hotel_category`, `tour_type`, `includes_flights`, `meal_plan`, `activity`, `available_departures`, `per_page`, `page`.
  - Sorting (`sort`): `recommended`, `price_asc`, `price_desc`, `duration`, `upcoming_departures`, `recent`.
- `GET /packages/{slug}` — Full package detail, itinerary, hotels, room categories, departures, add-ons, and related packages.
- `POST /packages/{slug}/calculate-price` — Real-time occupancy, child-age (`<2`, `2–5`, `6–11`, `12+`), room tier, add-on, coupon, GST/TCS, and deposit calculation.
- `GET /packages/{slug}/pdf` — Branded PDF itinerary download.
- `GET /departures` — Upcoming fixed group departures (`month`, `destination`, `departure_city`).
- `POST /departures/{id}/waitlist` — Join waitlist for sold-out departures.
- `GET /services`, `GET /services/{slug}` — All 12 Just Travel service pages.
- `GET /guides`, `GET /guides/{slug}` — Published travel guides & articles.
- `GET /seo/resolve?path=...`, `GET /redirects`, `GET /sitemap-data`.

## 2. Enquiries & Custom Planning Wizard
- `POST /enquiries` — Creates holiday, group tour, 7-step custom planner, corporate/MICE, service, or contact enquiry (`ENQ-YYYY-NNNNN`), assigns a travel consultant, and dispatches CRM/Pabbly/WhatsApp webhooks with UTM & consent metadata.

## 3. Booking Engine, Razorpay Checkout & Cancellations
- `POST /bookings` — Supports `instant`, `request`, and `custom` modes. Acquires atomic transactional seat hold for group departures, stores immutable `pricing_snapshot`, encrypts traveller passport numbers, and issues `JT-YYYY-NNNNN`.

**Booking access:** every `/bookings/{bookingRef}…` endpoint below requires the header `X-Booking-Token`. The token is returned by `POST /bookings`, quotation acceptance, the customer dashboard and the staff bookings list. A missing or wrong token returns `404`. Payment signatures are rejected unless the matching Razorpay secret is configured.

- `GET /bookings/{bookingRef}` — Retrieves booking details and payment status.
- `POST /bookings/{bookingRef}/payment-order` — Creates a Razorpay order (`deposit`, `balance`, `full`). Rejects `pending_confirmation` request-to-book bookings until supplier confirmation.
- `POST /bookings/{bookingRef}/verify-payment` — Verifies Razorpay HMAC-SHA256 signature server-side, idempotently captures payment, updates balances, and converts inventory holds to confirmed seats.
- `POST /webhooks/razorpay` — Signed `X-Razorpay-Signature` webhook handler for async capture/failure reconciliation.
- `POST /bookings/{bookingRef}/cancel` — Applies Charges & Cancellation Policy slabs (`90+`, `60–89`, `45–59`, `<45` days), computes eligible refund, and releases departure seats.
- `GET /bookings/{bookingRef}/voucher.pdf` & `/invoice.pdf` — Branded PDF voucher and tax invoice.

## 4. Customer Quotation Portal
- `GET /quotations/{token}` — Marks `sent` → `viewed`, returns quotation & latest version.
- `POST /quotations/{token}/accept` — Accepts quotation and converts it into a Booking with historical pricing snapshot.
- `POST /quotations/{token}/request-changes` — Submits revision notes.
- `GET /quotations/{token}/pdf` — Branded quotation PDF.

## 5. Customer OTP Portal (`auth:sanctum`)
- `POST /customer/auth/request-otp` & `POST /customer/auth/verify-otp` — Email or mobile 6-digit OTP login.
- `GET /customer/dashboard`, `POST /customer/saved-packages/{packageId}`, `POST /customer/support-requests`, `PUT /customer/profile`.
- `POST /customer/documents` — Encrypts uploaded files at rest on private storage.
- `GET /customer/documents/{id}/signed-url` & `GET /customer/documents/{id}/download` — Temporary expiring signed download URL.

## 6. Admin Console (`auth:sanctum` + `role`)
Roles: `super_admin`, `travel_consultant`, `sales_manager`, `operations`, `finance`, `content_manager`.
- `POST /admin/auth/login`, `GET /admin/auth/me`, `POST /admin/auth/logout`.
- `GET /admin/overview` — Live KPIs, seat occupancy, destination & lead source performance.
- CRUD & Operations: `/admin/destinations`, `/admin/packages`, `/admin/departures`, `/admin/hotels`, `/admin/guides`, `/admin/reviews`, `/admin/coupons`, `/admin/seo`, `/admin/redirects`, `/admin/audit-flags`.
- Sales & Quotations: `/admin/enquiries`, `/admin/quotations`, `POST /admin/quotations/{id}/revise`, `/admin/customers`.
- Finance & Bookings: `/admin/bookings`, `POST /admin/bookings/{id}/confirm-supplier`, `POST /admin/bookings/{id}/payment-link`, `/admin/payments`, `POST /admin/bookings/{bookingId}/refunds`.
- Governance (`super_admin`): `/admin/users`, `/admin/settings`, `/admin/webhook-logs`, `/admin/audit-logs`, `/admin/reports/export/{type}`.
