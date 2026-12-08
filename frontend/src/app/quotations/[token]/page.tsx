"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Download, MessageSquare } from "lucide-react";
import { API_BASE, apiFetch, formatINR } from "@/lib/api";
import { rememberBookingToken } from "@/lib/bookingAccess";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface QuotationData {
  quotation: {
    reference_code: string;
    access_token: string;
    title: string;
    customer_name: string;
    customer_email: string;
    adults: number;
    children: number;
    status: string;
    valid_until?: string;
    deposit_required: number;
    total_amount: number;
    converted_booking_id?: number;
  };
  latest_version?: {
    version_number: number;
    itinerary: Array<{ day_number?: number; title?: string; description?: string }>;
    inclusions: string[];
    exclusions: string[];
    payment_schedule: Array<{ stage: string; amount: number; due: string }>;
    total_amount: number;
    deposit_amount: number;
  };
}

export default function QuotationCustomerPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [data, setData] = useState<QuotationData | null>(null);
  const [changeNotes, setChangeNotes] = useState("");
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    apiFetch<QuotationData>(`/quotations/${token}`)
      .then(setData)
      .catch(() => {});
  }, [token]);

  const handleAccept = async () => {
    const res = await apiFetch<{ booking: { booking_ref: string; access_token: string } }>(`/quotations/${token}/accept`, {
      method: "POST",
    });
    rememberBookingToken(res.booking.booking_ref, res.booking.access_token);
    router.push(`/checkout/${res.booking.booking_ref}`);
  };

  const handleRequestChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ message: string }>(`/quotations/${token}/request-changes`, {
      method: "POST",
      body: JSON.stringify({ notes: changeNotes }),
    });
    setFeedback(res.message);
    setShowChangeForm(false);
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC] py-12">
        <div className="jt-container max-w-4xl">
          {!data ? (
            <div className="jt-card p-8 text-center">Loading quotation...</div>
          ) : (
            <div className="jt-card p-6 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#167BB8]">
                    Quotation {data.quotation.reference_code} • Version {data.latest_version?.version_number || 1}
                  </p>
                  <h1 className="jt-inner-h1 mt-1">{data.quotation.title}</h1>
                  <p className="text-sm text-[#475569] mt-1">
                    Prepared for <strong>{data.quotation.customer_name}</strong> ({data.quotation.adults} Adults, {data.quotation.children} Children)
                  </p>
                </div>
                <a
                  href={`${API_BASE}/quotations/${token}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jt-btn-secondary !h-10 text-xs"
                >
                  <Download className="w-4 h-4" /> Download Branded PDF
                </a>
              </div>

              {feedback && (
                <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-sm text-[#15803D]">{feedback}</div>
              )}

              {data.latest_version?.itinerary && data.latest_version.itinerary.length > 0 && (
                <div>
                  <h2 className="jt-h3 mb-3">Proposed Itinerary</h2>
                  <div className="space-y-3">
                    {data.latest_version.itinerary.map((d, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0]">
                        <div className="font-bold text-[#102A43]">Day {d.day_number || idx + 1}: {d.title}</div>
                        <p className="text-sm text-[#475569] mt-1">{d.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-[#102A43] mb-2">Inclusions</h3>
                  <ul className="list-disc pl-5 text-sm text-[#475569] space-y-1">
                    {(data.latest_version?.inclusions || []).map((i) => <li key={i}>{i}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-[#102A43] mb-2">Exclusions</h3>
                  <ul className="list-disc pl-5 text-sm text-[#475569] space-y-1">
                    {(data.latest_version?.exclusions || []).map((e) => <li key={e}>{e}</li>)}
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#64748B]">Total Quotation Amount</div>
                  <div className="text-3xl font-extrabold text-[#103354]">{formatINR(data.quotation.total_amount)}</div>
                  <div className="text-xs text-[#167BB8] font-semibold">
                    Booking Deposit: {formatINR(data.quotation.deposit_required)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => setShowChangeForm(!showChangeForm)} className="jt-btn-secondary">
                    <MessageSquare className="w-4 h-4" /> Request Changes
                  </button>
                  <button type="button" onClick={handleAccept} className="jt-btn-primary">
                    <CheckCircle2 className="w-4 h-4" /> Accept & Pay Deposit
                  </button>
                </div>
              </div>

              {showChangeForm && (
                <form onSubmit={handleRequestChanges} className="space-y-3 pt-2">
                  <textarea
                    required
                    rows={3}
                    value={changeNotes}
                    onChange={(e) => setChangeNotes(e.target.value)}
                    placeholder="Describe any hotel, flight, or itinerary adjustments..."
                    className="w-full p-3 border border-[#CBD5E1] rounded-lg text-sm"
                  />
                  <button type="submit" className="jt-btn-primary">Submit Revision Request</button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
