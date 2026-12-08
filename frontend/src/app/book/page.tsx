"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, Info } from "lucide-react";
import { apiFetch, formatINR } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import { rememberBookingToken } from "@/lib/bookingAccess";
import type { TravelPackage } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

function BookFlowInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const slug = sp.get("package") || "vietnam-group-departures";
  const departureId = sp.get("departure_id") ? Number(sp.get("departure_id")) : null;

  const [pkg, setPkg] = useState<TravelPackage | null>(null);
  const [calc, setCalc] = useState<{
    total_amount: number;
    deposit_amount: number;
    tax_amount: number;
    base_amount: number;
    addons_amount: number;
    discount_amount: number;
    is_estimated: boolean;
    line_items: Array<{ label: string; amount: number }>;
  } | null>(null);

  const adults = Number(sp.get("adults") || 2);
  const children = Number(sp.get("children") || 0);
  const childAges = (sp.get("child_ages") || "")
    .split(",")
    .filter(Boolean)
    .map(Number);
  const departureCity = sp.get("departure_city") || "Bengaluru";
  const travelDate = sp.get("travel_date") || "";
  const roomSelection = sp.get("room") || "Twin Sharing";
  const hotelTier = sp.get("hotel_tier") || "4-star";
  const addOnIds = (sp.get("addons") || "").split(",").filter(Boolean).map(Number);
  const couponCode = sp.get("coupon") || "";

  const [primaryName, setPrimaryName] = useState("");
  const [primaryEmail, setPrimaryEmail] = useState("");
  const [primaryPhone, setPrimaryPhone] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [gstCompany, setGstCompany] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [paymentType, setPaymentType] = useState<"deposit" | "full">("deposit");
  const [specialRequests, setSpecialRequests] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [travellers, setTravellers] = useState<Array<{ full_name: string; traveller_type: "adult" | "child"; age: string }>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const list: Array<{ full_name: string; traveller_type: "adult" | "child"; age: string }> = [];
    for (let i = 0; i < adults; i++) list.push({ full_name: "", traveller_type: "adult", age: "30" });
    for (let i = 0; i < children; i++) list.push({ full_name: "", traveller_type: "child", age: String(childAges[i] ?? 7) });
    setTravellers(list);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adults, children]);

  useEffect(() => {
    apiFetch<{ package: TravelPackage }>(`/packages/${slug}`)
      .then((res) => setPkg(res.package))
      .catch(() => {});

    apiFetch<typeof calc>(`/packages/${slug}/calculate-price`, {
      method: "POST",
      body: JSON.stringify({
        departure_id: departureId,
        travel_date: travelDate || null,
        departure_city: departureCity,
        adults,
        children,
        child_ages: childAges,
        room_selection: roomSelection,
        hotel_tier: hotelTier,
        add_on_ids: addOnIds,
        coupon_code: couponCode || null,
      }),
    })
      .then(setCalc)
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg) return;
    setSubmitting(true);
    setError("");
    try {
      const preparedTravellers = travellers.map((t, idx) => ({
        full_name: t.full_name || (idx === 0 ? primaryName : `Traveller ${idx + 1}`),
        traveller_type: t.traveller_type,
        age: Number(t.age || 30),
      }));

      const res = await apiFetch<{ booking: { booking_ref: string; access_token: string } }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          package_id: pkg.id,
          departure_id: departureId,
          departure_city: departureCity,
          travel_date: travelDate || null,
          hotel_tier: hotelTier,
          room_selection: roomSelection,
          adults,
          children,
          child_ages: childAges,
          add_on_ids: addOnIds,
          coupon_code: couponCode || null,
          payment_type: paymentType,
          primary_name: primaryName,
          primary_email: primaryEmail,
          primary_phone: primaryPhone,
          billing_address: billingAddress,
          gst_company: gstCompany,
          gst_number: gstNumber,
          special_requests: specialRequests,
          terms_accepted: termsAccepted,
          travellers: preparedTravellers,
        }),
      });
      trackEvent("booking_request", { booking_ref: res.booking.booking_ref, package_id: pkg.id });
      rememberBookingToken(res.booking.booking_ref, res.booking.access_token);
      router.push(`/checkout/${res.booking.booking_ref}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!pkg) {
    return <div className="jt-container py-12">Loading booking summary...</div>;
  }

  return (
    <div className="jt-container py-10">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#167BB8] mb-1">
          {pkg.booking_mode === "instant" || departureId ? "Instant Booking Checkout" : "Request-to-Book Workflow"}
        </p>
        <h1 className="jt-inner-h1">Traveller Details & Booking Review</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-[#DC2626]">{error}</div>}

          {pkg.booking_mode !== "instant" && !departureId && (
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#167BB8]/30 flex items-start gap-3 text-sm text-[#102A43]">
              <Info className="w-5 h-5 text-[#167BB8] shrink-0 mt-0.5" />
              <div>
                <strong>Request-to-Book Notice:</strong> This private holiday requires supplier availability confirmation first. No payment is collected until our travel operations team confirms your rooms and rates.
              </div>
            </div>
          )}

          {/* Primary Contact */}
          <div className="jt-card p-6 space-y-4">
            <h2 className="jt-h3">Primary Traveller & Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Full Name *</label>
                <input required value={primaryName} onChange={(e) => setPrimaryName(e.target.value)} className="jt-input" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Email *</label>
                <input required type="email" value={primaryEmail} onChange={(e) => setPrimaryEmail(e.target.value)} className="jt-input" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Mobile / WhatsApp *</label>
                <input required type="tel" value={primaryPhone} onChange={(e) => setPrimaryPhone(e.target.value)} className="jt-input" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#102A43] mb-1">Billing Address</label>
              <input value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} className="jt-input" placeholder="Street, City, PIN Code" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Company Name (for GST Invoice)</label>
                <input value={gstCompany} onChange={(e) => setGstCompany(e.target.value)} className="jt-input" placeholder="Optional" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">GSTIN</label>
                <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} className="jt-input" placeholder="Optional 15-digit GSTIN" />
              </div>
            </div>
          </div>

          {/* Traveller Manifest */}
          <div className="jt-card p-6 space-y-4">
            <h2 className="jt-h3">Traveller Names & Ages ({adults} Adults, {children} Children)</h2>
            <div className="space-y-3">
              {travellers.map((t, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-[#F5F8FC] border border-[#E2E8F0]">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">
                      {t.traveller_type === "adult" ? `Adult ${idx + 1}` : `Child`} Full Name (as on Passport)
                    </label>
                    <input
                      required
                      value={t.full_name}
                      onChange={(e) => {
                        const next = [...travellers];
                        next[idx].full_name = e.target.value;
                        setTravellers(next);
                      }}
                      className="jt-input !h-10 text-sm"
                      placeholder="Full legal name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">Category</label>
                    <input disabled value={t.traveller_type.toUpperCase()} className="jt-input !h-10 text-sm bg-white/70" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">Age</label>
                    <input
                      type="number"
                      value={t.age}
                      onChange={(e) => {
                        const next = [...travellers];
                        next[idx].age = e.target.value;
                        setTravellers(next);
                      }}
                      className="jt-input !h-10 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Preference & Terms */}
          <div className="jt-card p-6 space-y-4">
            <h2 className="jt-h3">Payment Preference & Terms</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className={`p-4 rounded-xl border cursor-pointer ${paymentType === "deposit" ? "border-[#167BB8] bg-[#F5F8FC]" : "border-[#E2E8F0]"}`}>
                <input type="radio" name="ptype" checked={paymentType === "deposit"} onChange={() => setPaymentType("deposit")} className="mr-2" />
                <span className="font-bold text-[#102A43]">Pay Booking Deposit</span>
                <div className="text-xs text-[#64748B] mt-1">
                  {calc ? formatINR(calc.deposit_amount) : "₹25,000 / person"} now, balance later
                </div>
              </label>
              <label className={`p-4 rounded-xl border cursor-pointer ${paymentType === "full" ? "border-[#167BB8] bg-[#F5F8FC]" : "border-[#E2E8F0]"}`}>
                <input type="radio" name="ptype" checked={paymentType === "full"} onChange={() => setPaymentType("full")} className="mr-2" />
                <span className="font-bold text-[#102A43]">Pay Full Amount</span>
                <div className="text-xs text-[#64748B] mt-1">
                  {calc && calc.total_amount > 0 ? formatINR(calc.total_amount) : "Full invoice"}
                </div>
              </label>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#102A43] mb-1">Special Requests</label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full p-3 border border-[#CBD5E1] rounded-lg text-sm"
                placeholder="Meal preference, adjoining rooms, celebrations..."
              />
            </div>

            <label className="flex items-start gap-2.5 text-sm text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1"
              />
              <span>
                I have read and accept Just Travel&apos;s{" "}
                <Link href="/terms-conditions" target="_blank" className="text-[#167BB8] underline">Terms & Conditions</Link> and{" "}
                <Link href="/charges-cancellation-policy" target="_blank" className="text-[#167BB8] underline">Charges & Cancellation Policy</Link> (including the non-refundable ₹25,000/person deposit).
              </span>
            </label>
          </div>
        </div>

        {/* Right Price Breakdown Sidebar */}
        <aside className="jt-card p-6 sticky top-24 md:top-[140px] space-y-4">
          <h3 className="text-lg font-bold text-[#102A43]">{pkg.title}</h3>
          <div className="text-xs text-[#64748B] space-y-1 pb-3 border-b border-[#E2E8F0]">
            <div>Departure City: <strong>{departureCity}</strong></div>
            <div>Room & Tier: <strong>{roomSelection} ({hotelTier})</strong></div>
            {travelDate && <div>Travel Date: <strong>{travelDate}</strong></div>}
          </div>

          {calc && (
            <div className="space-y-2 text-sm">
              {calc.line_items.map((li) => (
                <div key={li.label} className="flex justify-between text-[#475569]">
                  <span>{li.label}</span>
                  <span className="font-semibold text-[#102A43]">{formatINR(li.amount)}</span>
                </div>
              ))}
              {calc.discount_amount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <span>Discount</span>
                  <span>- {formatINR(calc.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#475569]">
                <span>Applicable Taxes (GST & TCS)</span>
                <span className="font-semibold text-[#102A43]">{formatINR(calc.tax_amount)}</span>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-baseline">
                <span className="font-bold text-[#102A43]">Total Package Cost</span>
                <span className="text-2xl font-extrabold text-[#103354]">
                  {calc.total_amount > 0 ? formatINR(calc.total_amount) : "Custom Quote"}
                </span>
              </div>
              {calc.total_amount > 0 && (
                <div className="flex justify-between text-xs font-semibold text-[#167BB8]">
                  <span>{paymentType === "deposit" ? "Deposit Due" : "Full Amount Due"}</span>
                  <span>{formatINR(paymentType === "deposit" ? calc.deposit_amount : calc.total_amount)}</span>
                </div>
              )}
            </div>
          )}

          <button disabled={submitting} type="submit" className="jt-btn-primary w-full">
            {submitting ? "Creating Booking..." : pkg.booking_mode === "instant" || departureId ? "Continue to Payment" : "Submit Booking Request"}
          </button>

          <div className="flex items-center gap-2 text-xs text-[#64748B] justify-center pt-1">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            Server-verified Razorpay checkout
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function BookPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC]">
        <Suspense fallback={<div className="jt-container py-12">Loading booking...</div>}>
          <BookFlowInner />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
