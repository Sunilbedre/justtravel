<?php

use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\CustomerPortalController;
use App\Http\Controllers\Api\EnquiryController;
use App\Http\Controllers\Api\QuotationController;
use Illuminate\Support\Facades\Route;

// Public Catalog, Search & SEO
Route::prefix('v1')->group(function () {
    Route::get('/homepage', [CatalogController::class, 'homepage']);
    Route::get('/destinations', [CatalogController::class, 'destinations']);
    Route::get('/destinations/{country}/{city?}', [CatalogController::class, 'destinationShow']);
    Route::get('/packages', [CatalogController::class, 'packages']);
    Route::get('/packages/{slug}', [CatalogController::class, 'packageShow']);
    Route::post('/packages/{slug}/calculate-price', [CatalogController::class, 'calculatePrice']);
    Route::get('/packages/{slug}/pdf', [CatalogController::class, 'packagePdf']);

    Route::get('/departures', [CatalogController::class, 'departures']);
    Route::post('/departures/{id}/waitlist', [CatalogController::class, 'joinWaitlist']);

    Route::get('/services', [CatalogController::class, 'services']);
    Route::get('/services/{slug}', [CatalogController::class, 'serviceShow']);
    Route::get('/guides', [CatalogController::class, 'guides']);
    Route::get('/guides/{slug}', [CatalogController::class, 'guideShow']);

    Route::get('/seo/resolve', [CatalogController::class, 'seoResolve']);
    Route::get('/redirects', [CatalogController::class, 'redirectsMap']);
    Route::get('/sitemap-data', [CatalogController::class, 'sitemapData']);

    // Enquiries & Custom Planner
    Route::post('/enquiries', [EnquiryController::class, 'store'])->middleware('throttle:30,1');

    // Booking & Razorpay Payment Workflow
    Route::post('/bookings', [BookingController::class, 'store'])->middleware('throttle:20,1');
    Route::get('/bookings/{bookingRef}', [BookingController::class, 'show']);
    Route::post('/bookings/{bookingRef}/payment-order', [BookingController::class, 'createPaymentOrder']);
    Route::post('/bookings/{bookingRef}/verify-payment', [BookingController::class, 'verifyPayment']);
    Route::post('/bookings/{bookingRef}/cancel', [BookingController::class, 'cancel']);
    Route::get('/bookings/{bookingRef}/voucher.pdf', [BookingController::class, 'voucherPdf']);
    Route::get('/bookings/{bookingRef}/invoice.pdf', [BookingController::class, 'invoicePdf']);
    Route::post('/webhooks/razorpay', [BookingController::class, 'razorpayWebhook']);

    // Customer Quotation Portal (Secure Token)
    Route::get('/quotations/{token}', [QuotationController::class, 'showByToken']);
    Route::post('/quotations/{token}/accept', [QuotationController::class, 'accept']);
    Route::post('/quotations/{token}/request-changes', [QuotationController::class, 'requestChanges']);
    Route::get('/quotations/{token}/pdf', [QuotationController::class, 'downloadPdf']);

    // Customer Portal OTP Auth & Protected Routes
    Route::post('/customer/auth/request-otp', [CustomerPortalController::class, 'requestOtp'])->middleware('throttle:10,1');
    Route::post('/customer/auth/verify-otp', [CustomerPortalController::class, 'verifyOtp'])->middleware('throttle:15,1');
    Route::get('/customer/documents/{id}/download', [CustomerPortalController::class, 'downloadDocument'])
        ->name('customer.documents.download');

    Route::middleware('auth:sanctum')->prefix('customer')->group(function () {
        Route::get('/dashboard', [CustomerPortalController::class, 'dashboard']);
        Route::post('/saved-packages/{packageId}', [CustomerPortalController::class, 'toggleSavedPackage']);
        Route::post('/documents', [CustomerPortalController::class, 'uploadDocument']);
        Route::get('/documents/{id}/signed-url', [CustomerPortalController::class, 'signedDocumentUrl']);
        Route::post('/support-requests', [CustomerPortalController::class, 'createSupportRequest']);
        Route::put('/profile', [CustomerPortalController::class, 'updateProfile']);
    });

    // Admin Staff Auth & RBAC Modules
    Route::post('/admin/auth/login', [AdminAuthController::class, 'login'])->middleware('throttle:15,1');

    Route::middleware(['auth:sanctum', 'role'])->prefix('admin')->group(function () {
        Route::get('/auth/me', [AdminAuthController::class, 'me']);
        Route::post('/auth/logout', [AdminAuthController::class, 'logout']);

        Route::get('/overview', [AdminController::class, 'overview']);

        // Content & Catalog Management
        Route::middleware('role:super_admin,content_manager,operations,travel_consultant')->group(function () {
            Route::get('/destinations', [AdminController::class, 'destinationsIndex']);
            Route::post('/destinations', [AdminController::class, 'destinationStore']);
            Route::put('/destinations/{id}', [AdminController::class, 'destinationUpdate']);

            Route::get('/packages', [AdminController::class, 'packagesIndex']);
            Route::post('/packages', [AdminController::class, 'packageStore']);
            Route::put('/packages/{id}', [AdminController::class, 'packageUpdate']);

            Route::get('/hotels', [AdminController::class, 'hotelsIndex']);
            Route::get('/guides', [AdminController::class, 'guidesIndex']);
            Route::post('/guides', [AdminController::class, 'guideStore']);
            Route::get('/reviews', [AdminController::class, 'reviewsIndex']);
            Route::post('/reviews', [AdminController::class, 'reviewStore']);
            Route::post('/reviews/{id}/toggle-approve', [AdminController::class, 'reviewApprove']);
            Route::get('/seo', [AdminController::class, 'seoIndex']);
            Route::post('/redirects', [AdminController::class, 'redirectStore']);
            Route::get('/audit-flags', [AdminController::class, 'auditFlagsIndex']);
            Route::post('/audit-flags/{id}/resolve', [AdminController::class, 'auditFlagResolve']);
        });

        // Departures & Operations
        Route::middleware('role:super_admin,operations,sales_manager,travel_consultant')->group(function () {
            Route::get('/departures', [AdminController::class, 'departuresIndex']);
            Route::post('/departures', [AdminController::class, 'departureStore']);
            Route::put('/departures/{id}', [AdminController::class, 'departureUpdate']);
        });

        // Sales, Enquiries, Quotations & Customers
        Route::middleware('role:super_admin,travel_consultant,sales_manager,operations')->group(function () {
            Route::get('/enquiries', [AdminController::class, 'enquiriesIndex']);
            Route::put('/enquiries/{id}', [AdminController::class, 'enquiryUpdate']);
            Route::get('/quotations', [AdminController::class, 'quotationsIndex']);
            Route::post('/quotations', [AdminController::class, 'quotationStore']);
            Route::post('/quotations/{id}/revise', [AdminController::class, 'quotationRevise']);
            Route::get('/customers', [AdminController::class, 'customersIndex']);
        });

        // Bookings, Payments & Finance
        Route::middleware('role:super_admin,finance,sales_manager,operations,travel_consultant')->group(function () {
            Route::get('/bookings', [AdminController::class, 'bookingsIndex']);
            Route::post('/bookings/{id}/confirm-supplier', [AdminController::class, 'bookingConfirmSupplier']);
            Route::post('/bookings/{id}/payment-link', [AdminController::class, 'createPaymentLink']);
        });

        Route::middleware('role:super_admin,finance')->group(function () {
            Route::get('/payments', [AdminController::class, 'paymentsIndex']);
            Route::post('/bookings/{bookingId}/refunds', [AdminController::class, 'processRefund']);
        });

        // Coupons, Reports, Users, Settings & Logs
        Route::middleware('role:super_admin,sales_manager,content_manager')->group(function () {
            Route::get('/coupons', [AdminController::class, 'couponsIndex']);
            Route::post('/coupons', [AdminController::class, 'couponStore']);
            Route::get('/reports/export/{type}', [AdminController::class, 'exportReport']);
        });

        Route::middleware('role:super_admin')->group(function () {
            Route::get('/users', [AdminController::class, 'usersIndex']);
            Route::post('/users', [AdminController::class, 'userStore']);
            Route::get('/settings', [AdminController::class, 'settingsIndex']);
            Route::put('/settings', [AdminController::class, 'settingsUpdate']);
            Route::get('/webhook-logs', [AdminController::class, 'webhookLogsIndex']);
            Route::get('/audit-logs', [AdminController::class, 'auditLogsIndex']);
        });
    });
});
