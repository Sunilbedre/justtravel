"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Users, Plane, CalendarCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getUtmParams, trackEvent } from "@/lib/analytics";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const CORP_SERVICES = [
  { title: "Business Travel Management", desc: "Streamlined airfare, hotel, and itinerary coordination for executives and teams." },
  { title: "Corporate Group Tours", desc: "Structured multi-city corporate tours with dedicated tour managers." },
  { title: "Incentive Travel", desc: "Reward high-performing teams and dealer networks with curated international getaways." },
  { title: "Meetings & Conferences", desc: "End-to-end MICE venue sourcing, delegates travel, and hospitality." },
  { title: "Team Offsites & Retreats", desc: "Memorable domestic and international leadership and team retreats." },
  { title: "Hotel & Transport Coordination", desc: "Group room blocks, coach charters, and airport logistics managed end-to-end." },
];

export default function CorporateTravelPage() {
  const [form, setForm] = useState({
    company_name: "",
    name: "",
    designation: "",
    email: "",
    phone: "",
    destination_text: "",
    adults: 25,
    event_type: "Corporate Retreat / Offsite",
    travel_month: "",
    budget_range: "",
    special_requirements: "",
  });
  const [refCode, setRefCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ reference_code: string }>("/enquiries", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          enquiry_type: "corporate",
          consent_given: true,
          lead_source: "corporate_portal",
          ...getUtmParams(),
        }),
      });
      setRefCode(res.reference_code);
      trackEvent("enquiry_submit", { enquiry_type: "corporate" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC]">
        <section className="bg-[#103354] text-white py-14 lg:py-20">
          <div className="jt-container">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F4B544] mb-2">
              <Building2 className="w-4 h-4" /> Corporate Travel & MICE Portal
            </div>
            <h1 className="jt-inner-h1 !text-white mb-3">Business Travel, Beautifully Managed.</h1>
            <p className="text-lg text-white/85 max-w-2xl">
              From corporate retreats and incentive trips to conferences and business travel, Just Travel coordinates seamless corporate experiences from our Bengaluru desk.
            </p>
          </div>
        </section>

        <section className="jt-section">
          <div className="jt-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="jt-section-h2">Corporate & MICE Capabilities</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CORP_SERVICES.map((cs) => (
                  <div key={cs.title} className="jt-card p-5">
                    <h3 className="font-bold text-[#102A43] mb-1.5">{cs.title}</h3>
                    <p className="text-sm text-[#475569]">{cs.desc}</p>
                  </div>
                ))}
              </div>
              <div className="jt-card p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2.5 font-semibold text-[#102A43]">
                  <Users className="w-5 h-5 text-[#167BB8]" /> Dedicated Coordinator
                </div>
                <div className="flex items-center gap-2.5 font-semibold text-[#102A43]">
                  <Plane className="w-5 h-5 text-[#167BB8]" /> Group Flight & Visa Desk
                </div>
                <div className="flex items-center gap-2.5 font-semibold text-[#102A43]">
                  <CalendarCheck className="w-5 h-5 text-[#167BB8]" /> GST Billing & Reporting
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 jt-card p-6 lg:p-8">
              <h2 className="jt-h3 mb-1">Corporate Enquiry Form</h2>
              <p className="text-sm text-[#64748B] mb-5">Routed directly to our Bengaluru corporate travel specialist.</p>

              {refCode ? (
                <div className="py-6 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
                  <h3 className="text-xl font-bold text-[#102A43]">Corporate Brief Logged</h3>
                  <p className="text-sm text-[#475569]">
                    Reference: <strong>{refCode}</strong>. Our corporate desk will reach out with a tailored proposal.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <input required placeholder="Company Name *" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className="jt-input" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input required placeholder="Contact Person *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="jt-input" />
                    <input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="jt-input" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input required type="email" placeholder="Business Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="jt-input" />
                    <input required type="tel" placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="jt-input" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input placeholder="Target Destination" value={form.destination_text} onChange={(e) => setForm({ ...form, destination_text: e.target.value })} className="jt-input" />
                    <input type="number" min={5} placeholder="Travellers" value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} className="jt-input" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} className="jt-input text-sm">
                      <option>Corporate Retreat / Offsite</option>
                      <option>Incentive Travel</option>
                      <option>Conference / MICE</option>
                      <option>Business Travel Management</option>
                    </select>
                    <input type="month" value={form.travel_month} onChange={(e) => setForm({ ...form, travel_month: e.target.value })} className="jt-input" />
                  </div>
                  <input placeholder="Estimated Budget" value={form.budget_range} onChange={(e) => setForm({ ...form, budget_range: e.target.value })} className="jt-input" />
                  <textarea rows={3} placeholder="Conference rooms, gala dinner, visa or flight requirements..." value={form.special_requirements} onChange={(e) => setForm({ ...form, special_requirements: e.target.value })} className="w-full p-3 border border-[#CBD5E1] rounded-lg text-sm" />
                  <button disabled={submitting} type="submit" className="jt-btn-primary w-full">
                    {submitting ? "Submitting..." : "Submit Corporate Brief"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
