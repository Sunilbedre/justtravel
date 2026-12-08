<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\SupportRequest;
use App\Models\TravelDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

class CustomerPortalController extends Controller
{
    public function requestOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'identifier' => 'required|string|max:160', // email or phone
            'name' => 'nullable|string|max:120',
        ]);

        $id = trim($data['identifier']);
        $isEmail = filter_var($id, FILTER_VALIDATE_EMAIL) !== false;

        $customer = $isEmail
            ? Customer::firstOrCreate(['email' => strtolower($id)], ['name' => $data['name'] ?? 'Just Travel Guest'])
            : Customer::firstOrCreate(['phone' => $id], ['name' => $data['name'] ?? 'Just Travel Guest']);

        $otp = (string) random_int(100000, 999999);
        $customer->update([
            'otp_code_hash' => Hash::make($otp),
            'otp_expires_at' => now()->addMinutes(10),
        ]);

        Log::info("Customer OTP issued for {$id}: {$otp}");

        $resp = [
            'message' => 'A 6-digit verification code has been sent to ' . $id . '.',
            'channel' => $isEmail ? 'email' : 'mobile',
        ];
        if (config('app.env') !== 'production') {
            $resp['dev_otp'] = $otp;
        }

        return response()->json($resp);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'identifier' => 'required|string|max:160',
            'otp' => 'required|string|size:6',
        ]);

        $id = trim($data['identifier']);
        $isEmail = filter_var($id, FILTER_VALIDATE_EMAIL) !== false;

        $customer = $isEmail
            ? Customer::where('email', strtolower($id))->first()
            : Customer::where('phone', $id)->first();

        if (!$customer || !$customer->otp_code_hash || !$customer->otp_expires_at || $customer->otp_expires_at->isPast()) {
            return response()->json(['message' => 'OTP expired or invalid.'], 422);
        }

        if (!Hash::check($data['otp'], $customer->otp_code_hash)) {
            return response()->json(['message' => 'Incorrect verification code.'], 422);
        }

        $customer->update([
            'otp_code_hash' => null,
            'otp_expires_at' => null,
            $isEmail ? 'email_verified_at' : 'phone_verified_at' => now(),
        ]);

        $token = $customer->createToken('customer-portal', ['customer'])->plainTextToken;

        return response()->json([
            'token' => $token,
            'customer' => $customer,
        ]);
    }

    private function authCustomer(Request $request): Customer
    {
        $user = $request->user();
        abort_unless($user instanceof Customer, 403, 'Customer authentication required.');
        return $user;
    }

    public function dashboard(Request $request): JsonResponse
    {
        $customer = $this->authCustomer($request);

        $bookings = Booking::where('customer_id', $customer->id)
            ->orWhere('primary_email', $customer->email)
            ->with(['package:id,title,slug,hero_image,duration_nights,duration_days', 'departure', 'payments'])
            ->latest()
            ->get();

        $quotations = $customer->quotations()->with('versions')->latest()->get();
        $saved = $customer->savedPackages()->with('destination:id,name,slug')->get();
        $documents = $customer->travelDocuments()->latest()->get();
        $support = $customer->supportRequests()->latest()->get();

        return response()->json([
            'customer' => $customer,
            'upcoming_trips' => $bookings->filter(fn ($b) => in_array($b->status, ['confirmed', 'partially_paid', 'awaiting_payment'], true))->values(),
            'booking_requests' => $bookings->where('status', 'pending_confirmation')->values(),
            'past_bookings' => $bookings->filter(fn ($b) => in_array($b->status, ['completed', 'cancelled', 'refunded'], true))->values(),
            'quotations' => $quotations,
            'saved_packages' => $saved,
            'documents' => $documents,
            'support_requests' => $support,
        ]);
    }

    public function toggleSavedPackage(Request $request, int $packageId): JsonResponse
    {
        $customer = $this->authCustomer($request);
        $exists = $customer->savedPackages()->where('package_id', $packageId)->exists();
        if ($exists) {
            $customer->savedPackages()->detach($packageId);
        } else {
            $customer->savedPackages()->attach($packageId);
        }
        return response()->json(['saved' => !$exists]);
    }

    public function uploadDocument(Request $request): JsonResponse
    {
        $customer = $this->authCustomer($request);
        $data = $request->validate([
            'document_type' => 'required|string|in:passport,visa,id_proof,insurance,ticket,voucher,other',
            'booking_id' => 'nullable|exists:bookings,id',
            'expires_at' => 'nullable|date',
            'file' => 'required|file|max:8192|mimes:pdf,jpg,jpeg,png,webp',
        ]);

        $file = $request->file('file');
        $rawBytes = file_get_contents($file->getRealPath());
        $encryptedBytes = Crypt::encrypt($rawBytes);

        $path = 'documents/' . $customer->id . '/' . Str::uuid() . '.enc';
        Storage::disk('local')->put($path, $encryptedBytes);

        $doc = TravelDocument::create([
            'customer_id' => $customer->id,
            'booking_id' => $data['booking_id'] ?? null,
            'document_type' => $data['document_type'],
            'original_filename' => $file->getClientOriginalName(),
            'encrypted_path' => $path,
            'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
            'file_size' => $file->getSize(),
            'expires_at' => $data['expires_at'] ?? null,
        ]);

        return response()->json(['document' => $doc, 'message' => 'Document encrypted and stored securely.'], 201);
    }

    public function signedDocumentUrl(Request $request, int $id): JsonResponse
    {
        $customer = $this->authCustomer($request);
        $doc = TravelDocument::where('id', $id)->where('customer_id', $customer->id)->firstOrFail();

        $url = URL::temporarySignedRoute('customer.documents.download', now()->addMinutes(5), ['id' => $doc->id]);
        return response()->json(['download_url' => $url, 'expires_in_seconds' => 300]);
    }

    public function downloadDocument(Request $request, int $id)
    {
        abort_unless($request->hasValidSignature(), 403, 'Temporary download link expired or invalid.');
        $doc = TravelDocument::findOrFail($id);
        $encrypted = Storage::disk('local')->get($doc->encrypted_path);
        $raw = Crypt::decrypt($encrypted);

        return response($raw, 200, [
            'Content-Type' => $doc->mime_type,
            'Content-Disposition' => 'attachment; filename="' . addslashes($doc->original_filename) . '"',
            'Cache-Control' => 'no-store, private',
        ]);
    }

    public function createSupportRequest(Request $request): JsonResponse
    {
        $customer = $this->authCustomer($request);
        $data = $request->validate([
            'booking_id' => 'nullable|exists:bookings,id',
            'subject' => 'required|string|max:180',
            'message' => 'required|string|max:3000',
        ]);

        $sr = SupportRequest::create(array_merge($data, ['customer_id' => $customer->id, 'status' => 'open']));
        return response()->json(['support_request' => $sr], 201);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $customer = $this->authCustomer($request);
        $data = $request->validate([
            'name' => 'required|string|max:150',
            'phone' => 'nullable|string|max:30',
            'whatsapp_number' => 'nullable|string|max:30',
            'city' => 'nullable|string|max:100',
            'billing_address' => 'nullable|string|max:500',
            'gst_company' => 'nullable|string|max:160',
            'gstin' => 'nullable|string|max:30',
            'marketing_consent' => 'boolean',
        ]);
        $customer->update($data);
        return response()->json(['customer' => $customer]);
    }
}
