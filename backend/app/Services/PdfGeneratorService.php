<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Package;
use App\Models\Payment;
use App\Models\Quotation;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;

class PdfGeneratorService
{
    public function packageItinerary(Package $package): Response
    {
        $package->load(['destination', 'itineraries', 'hotels']);
        $pdf = Pdf::loadView('pdfs.package-itinerary', ['package' => $package]);
        return $pdf->download($package->slug . '-itinerary.pdf');
    }

    public function quotation(Quotation $quotation): Response
    {
        $quotation->load(['versions', 'package']);
        $version = $quotation->versions->first();
        $pdf = Pdf::loadView('pdfs.quotation', ['quotation' => $quotation, 'version' => $version]);
        return $pdf->download($quotation->reference_code . '-v' . ($version?->version_number ?? 1) . '.pdf');
    }

    public function bookingVoucher(Booking $booking): Response
    {
        $booking->load(['package', 'departure', 'travellers', 'payments']);
        $pdf = Pdf::loadView('pdfs.voucher', ['booking' => $booking]);
        return $pdf->download($booking->booking_ref . '-voucher.pdf');
    }

    public function paymentInvoice(Booking $booking, ?Payment $payment = null): Response
    {
        $booking->load(['package', 'payments']);
        $pdf = Pdf::loadView('pdfs.invoice', ['booking' => $booking, 'payment' => $payment]);
        return $pdf->download($booking->booking_ref . '-invoice.pdf');
    }
}
