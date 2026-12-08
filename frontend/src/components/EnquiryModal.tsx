"use client";

import React, { useState } from "react";
import { X, CheckCircle2, MessageCircle } from "lucide-react";
import { apiFetch, whatsappLink } from "@/lib/api";
import { getUtmParams, trackEvent } from "@/lib/analytics";
import type { TravelPackage } from "@/lib/types";

interface EnquiryModalProps {
  open: boolean;
  onClose: () => void;
  pkg?: TravelPackage | null;
  defaultDestination?: string;
  enquiryType?: "package" | "group_tour" | "custom" | "corporate" | "service";
}

export default function EnquiryModal({
  open,
  onClose,
  pkg,
  defaultDestination,
  enquiryType = "package",
}: EnquiryModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [departureCity, setDepartureCity] = useState("Bengaluru");
  const [travelMonth, setTravelMonth] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successRef, setSuccessRef] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await apiFetch<{ reference_code: string }>("/enquiries", {
        method: "POST",
        body: JSON.stringify({
          enquiry_type: pkg?.is_group_tour ? "group_tour" : enquiryType,
          package_id: pkg?.id ?? null,
          destination_id: pkg?.destination_id ?? null,
          destination_text: pkg?.destination?.name || defaultDestination || pkg?.title || "",
          name,
          email,
          phone,
          departure_city: departureCity,
          travel_month: travelMonth,
          adults,
          children,
          special_requirements: notes,
          consent_given: consent,
          lead_source: "website_modal",
          ...getUtmParams(),
        }),
      });
      setSuccessRef(res.reference_code);
      trackEvent("enquiry_submit", {
        package_id: pkg?.id,
        enquiry_type: enquiryType,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#103354] text-white">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#F4B544] font-semibold">Just Travel Expert Desk</p>
            <h3 className="text-lg font-bold text-white">
              {pkg ? `Enquire: ${pkg.title}` : "Speak with a Travel Expert"}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setSuccessRef("");
              onClose();
            }}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {successRef ? (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
              <h4 className="text-xl font-bold text-[#102A43]">Enquiry Received</h4>
              <p className="text-[#475569]">
                Your reference number is <strong className="text-[#103354]">{successRef}</strong>. Our dedicated travel consultant will connect with you shortly.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <a
                  href={whatsappLink(`Hi Just Travel, I submitted enquiry ${successRef}${pkg ? ` for ${pkg.title}` : ""}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jt-btn-primary !bg-[#15803D]"
                >
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSuccessRef("");
                    onClose();
                  }}
                  className="jt-btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">{error}</div>
              )}
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Full Name *</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="jt-input" placeholder="Your full name" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Email Address *</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="jt-input" placeholder="you@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Mobile / WhatsApp *</label>
                  <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="jt-input" placeholder="+91 98XXX XXXXX" />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Departure City</label>
                  <select value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} className="jt-input">
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Hyderabad">Hyderabad</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Adults</label>
                  <input type="number" min={1} max={30} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="jt-input" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Children</label>
                  <input type="number" min={0} max={20} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="jt-input" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Preferred Travel Month / Notes</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                  <input type="month" value={travelMonth} onChange={(e) => setTravelMonth(e.target.value)} className="jt-input" />
                </div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Room preferences, hotel category, or questions..."
                  className="w-full p-3 text-[15px] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#167BB8]"
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                <span>I consent to Just Travel contacting me via phone, email, or WhatsApp regarding this enquiry.</span>
              </label>
              <button disabled={submitting} type="submit" className="jt-btn-primary w-full">
                {submitting ? "Submitting..." : "Send Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
