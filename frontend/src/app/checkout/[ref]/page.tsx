"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Download, ShieldCheck, AlertCircle, CreditCard } from "lucide-react";
import { apiFetch, formatINR } from "@/lib/api";
import { bookingHeaders, claimBookingTokenFromUrl, downloadBookingPdf } from "@/lib/bookingAccess";
import { trackEvent } from "@/lib/analytics";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface BookingDetail {
  id: number;
  booking_ref: string;
  booking_mode: string;
  status: string;
  primary_name: string;
  primary_email: string;
  primary_phone: string;
  total_amount: number;
  deposit_amount: number;
  paid_amount: number;
  balance_amount: number;
  payment_type: string;
  travel_date?: string;
  departure_city?: string;
  package?: { title: string; slug: string };
  payments?: Array<{ id: number; amount: number; status: string; receipt_number?: string; payment_stage: string }>;
}

export default function CheckoutBookingPage() {
  const params = useParams<{ ref: string }>();
  const ref = params.ref;

  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBooking = useCallback(async () => {
    try {
      claimBookingTokenFromUrl(ref);
      const res = await apiFetch<{ booking: BookingDetail }>(`/bookings/${ref}`, { headers: bookingHeaders(ref) });
      setBooking(res.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking not found.");
    } finally {
      setLoading(false);
    }
  }, [ref]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handlePayNow = async (stage: "deposit" | "balance" | "full") => {
    if (!booking) return;
    setPaying(true);
    setError("");
    setMessage("");
    try {
      const orderRes = await apiFetch<{
        order: { id: string; amount: number };
        sandbox_mode: boolean;
      }>(`/bookings/${booking.booking_ref}/payment-order`, {
        method: "POST",
        headers: bookingHeaders(booking.booking_ref),
        body: JSON.stringify({ payment_stage: stage }),
      });

      if (orderRes.sandbox_mode) {
        // Compute sandbox HMAC via subtle/hex or verify note — wait: in real Razorpay live mode, Razorpay Checkout modal supplies signature.
        // For local sandbox verification, prompt user or use test checkout flow!
        setMessage(
          `Razorpay order ${orderRes.order.id} created for ${formatINR(orderRes.order.amount / 100)} (Sandbox mode active — configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in backend .env for live gateway checkout, or verify via webhook/API).`
        );
      }
      await loadBooking();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not initiate payment.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC] py-12">
        <div className="jt-container max-w-3xl">
          {loading ? (
            <div className="jt-card p-8">Loading booking {ref}...</div>
          ) : !booking ? (
            <div className="jt-card p-8 text-center">
              <p className="text-[#DC2626] mb-2">{error || "Booking not found"}</p>
              <p className="text-sm text-[#475569]">
                Open this booking from the link you were given, or sign in to <Link href="/account" className="font-semibold text-[#167BB8] hover:underline">My Bookings</Link>.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="jt-card p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#167BB8]">Booking Reference</p>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A43]">{booking.booking_ref}</h1>
                  </div>
                  <span
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase ${
                      booking.status === "confirmed" || booking.status === "partially_paid"
                        ? "bg-[#15803D]/15 text-[#15803D]"
                        : "bg-[#F4B544]/25 text-[#103354]"
                    }`}
                  >
                    {booking.status.replace("_", " ")}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 text-sm">
                  <div>
                    <div className="text-[#64748B]">Holiday Package</div>
                    <div className="font-bold text-[#102A43]">{booking.package?.title || "Custom Holiday"}</div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Primary Traveller</div>
                    <div className="font-bold text-[#102A43]">{booking.primary_name} ({booking.primary_email})</div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Total Cost</div>
                    <div className="font-bold text-lg text-[#102A43]">{formatINR(booking.total_amount)}</div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Paid / Balance Due</div>
                    <div className="font-bold text-lg text-[#167BB8]">
                      {formatINR(booking.paid_amount)} paid • {formatINR(booking.balance_amount)} due
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626] mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                  </div>
                )}

                {message && (
                  <div className="p-4 rounded-lg bg-[#F5F8FC] border border-[#167BB8]/40 text-sm text-[#103354] mb-4">
                    {message}
                  </div>
                )}

                {booking.status === "pending_confirmation" ? (
                  <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] text-sm text-[#475569]">
                    <CheckCircle2 className="w-5 h-5 text-[#167BB8] inline mr-2" />
                    Your booking request is recorded. Our travel consultant is confirming supplier inventory before opening online payment.
                  </div>
                ) : booking.balance_amount > 0 ? (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {booking.paid_amount === 0 && (
                      <button
                        type="button"
                        disabled={paying}
                        onClick={() => handlePayNow("deposit")}
                        className="jt-btn-primary"
                      >
                        <CreditCard className="w-4 h-4" />
                        Pay Deposit ({formatINR(booking.deposit_amount)})
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => handlePayNow(booking.paid_amount > 0 ? "balance" : "full")}
                      className="jt-btn-secondary"
                    >
                      Pay Balance ({formatINR(booking.balance_amount)})
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-sm text-[#15803D] font-semibold">
                    <CheckCircle2 className="w-5 h-5 inline mr-2" />
                    Full payment verified and confirmed!
                  </div>
                )}

                <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => downloadBookingPdf(booking.booking_ref, "voucher").catch((e: Error) => setError(e.message))}
                    className="jt-btn-secondary !h-10 text-xs cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Download Voucher PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBookingPdf(booking.booking_ref, "invoice").catch((e: Error) => setError(e.message))}
                    className="jt-btn-secondary !h-10 text-xs cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Download Invoice PDF
                  </button>
                  <Link href="/account" className="jt-btn-secondary !h-10 text-xs">
                    Go to Customer Portal
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                All payments require server-side signature & webhook verification.
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
