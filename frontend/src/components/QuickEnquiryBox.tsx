"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { apiFetch, whatsappLink } from "@/lib/api";
import { getUtmParams, trackEvent } from "@/lib/analytics";

interface QuickEnquiryBoxProps {
  title: string;
  subtitle?: string;
  enquiryType?: "package" | "custom" | "corporate" | "service" | "contact";
  defaultDestination?: string;
}

export default function QuickEnquiryBox({
  title,
  subtitle,
  enquiryType = "service",
  defaultDestination = "",
}: QuickEnquiryBoxProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [refCode, setRefCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ reference_code: string }>("/enquiries", {
        method: "POST",
        body: JSON.stringify({
          enquiry_type: enquiryType,
          destination_text: defaultDestination,
          name,
          email,
          phone,
          special_requirements: notes,
          consent_given: true,
          lead_source: "service_sidebar",
          ...getUtmParams(),
        }),
      });
      setRefCode(res.reference_code);
      trackEvent("enquiry_submit", { enquiry_type: enquiryType });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jt-card p-6 space-y-4">
      <div>
        <h3 className="text-lg font-bold text-[#102A43]">{title}</h3>
        {subtitle && <p className="text-xs text-[#64748B] mt-1">{subtitle}</p>}
      </div>
      {refCode ? (
        <div className="py-4 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
          <p className="text-sm text-[#475569]">
            Enquiry <strong>{refCode}</strong> received! Our consultant will contact you shortly.
          </p>
          <a
            href={whatsappLink(`Hi Just Travel, I submitted enquiry ${refCode} (${title}).`)}
            target="_blank"
            rel="noopener noreferrer"
            className="jt-btn-primary !bg-[#15803D] w-full text-sm"
          >
            <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Full Name *" value={name} onChange={(e) => setName(e.target.value)} className="jt-input !h-11 text-sm" />
          <input required type="email" placeholder="Email Address *" value={email} onChange={(e) => setEmail(e.target.value)} className="jt-input !h-11 text-sm" />
          <input required type="tel" placeholder="Phone / WhatsApp *" value={phone} onChange={(e) => setPhone(e.target.value)} className="jt-input !h-11 text-sm" />
          <textarea rows={3} placeholder="Dates, destination or requirements..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-3 border border-[#CBD5E1] rounded-lg text-sm" />
          <button disabled={submitting} type="submit" className="jt-btn-primary w-full">
            {submitting ? "Sending..." : "Request Callback"}
          </button>
        </form>
      )}
    </div>
  );
}
