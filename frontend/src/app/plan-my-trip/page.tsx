"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, ArrowLeft, MessageCircle } from "lucide-react";
import { apiFetch, whatsappLink } from "@/lib/api";
import { getUtmParams, trackEvent } from "@/lib/analytics";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const EXPERIENCE_OPTIONS = [
  "Honeymoon & Romantic",
  "Family Adventure",
  "Luxury Resorts & Staycations",
  "Beaches & Islands",
  "Culture & Heritage",
  "Theme Parks & Cruises",
];

const SERVICE_OPTIONS = [
  "Flights",
  "Hotels",
  "Airport transfers",
  "Sightseeing",
  "Visa assistance",
  "Travel insurance",
  "Private tours",
  "Special celebrations",
];

function PlanWizardInner() {
  const sp = useSearchParams();
  const [step, setStep] = useState(1);

  const [destination, setDestination] = useState(sp.get("destination") || "");
  const [departureCity, setDepartureCity] = useState(sp.get("departure_city") || "Bengaluru");
  const [travelMonth, setTravelMonth] = useState(sp.get("travel_month") || "");
  const [travelDate, setTravelDate] = useState("");
  const [durationNights, setDurationNights] = useState(6);
  const [adults, setAdults] = useState(Number(sp.get("adults") || 2));
  const [children, setChildren] = useState(Number(sp.get("children") || 0));
  const [budget, setBudget] = useState(sp.get("budget") || "₹75,000 – ₹1,25,000 per person");
  const [experiences, setExperiences] = useState<string[]>(["Family Adventure"]);
  const [servicesNeeded, setServicesNeeded] = useState<string[]>(["Hotels", "Airport transfers", "Sightseeing"]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refCode, setRefCode] = useState("");

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await apiFetch<{ reference_code: string }>("/enquiries", {
        method: "POST",
        body: JSON.stringify({
          enquiry_type: "custom",
          destination_text: destination,
          departure_city: departureCity,
          travel_month: travelMonth,
          travel_date: travelDate || null,
          duration_nights: durationNights,
          adults,
          children,
          budget_range: budget,
          experiences,
          services_needed: servicesNeeded,
          name,
          email,
          phone,
          special_requirements: notes,
          consent_given: consent,
          lead_source: "custom_planner_wizard",
          ...getUtmParams(),
        }),
      });
      setRefCode(res.reference_code);
      trackEvent("enquiry_submit", { enquiry_type: "custom_wizard", destination });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your holiday plan.");
    } finally {
      setSubmitting(false);
    }
  };

  const stepTitles = [
    "Where would you like to travel?",
    "When are you planning to travel?",
    "Who is travelling?",
    "What is your estimated budget?",
    "What experiences do you prefer?",
    "What services do you need?",
    "Your contact details",
  ];

  return (
    <div className="jt-container py-12 max-w-3xl">
      <div className="text-center mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#167BB8] mb-2">
          Custom Holiday Planning Wizard
        </p>
        <h1 className="jt-inner-h1 mb-2">Design Your Personalised Holiday</h1>
        <p className="text-[#475569]">
          Step {step} of 7 — {stepTitles[step - 1]}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden mb-8">
        <div
          className="h-full bg-[#167BB8] transition-all duration-300"
          style={{ width: `${(step / 7) * 100}%` }}
        />
      </div>

      <div className="jt-card p-6 sm:p-10">
        {refCode ? (
          <div className="text-center py-6 space-y-4">
            <CheckCircle2 className="w-14 h-14 text-[#15803D] mx-auto" />
            <h2 className="jt-h3">Custom Holiday Request Received!</h2>
            <p className="text-[#475569] max-w-lg mx-auto">
              Your unique enquiry reference is <strong className="text-[#103354]">{refCode}</strong>. A dedicated Just Travel consultant has been assigned and will prepare a bespoke itinerary quotation for you.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-3">
              <a
                href={whatsappLink(`Hi Just Travel, I submitted custom holiday request ${refCode} for ${destination || "my trip"}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="jt-btn-primary !bg-[#15803D]"
              >
                <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
              </a>
              <Link href="/holidays" className="jt-btn-secondary">Browse Holiday Packages</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="p-3 rounded-lg bg-red-50 text-sm text-[#DC2626]">{error}</div>}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="jt-h3">1. Where would you like to travel?</h2>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g., Vietnam, Thailand, Dubai, Maldives, Europe..."
                  className="jt-input"
                />
                <div className="flex flex-wrap gap-2">
                  {["Vietnam", "Thailand", "Dubai", "Malaysia", "Sri Lanka", "London", "Europe", "Maldives", "Iceland", "Singapore"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDestination(d)}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border cursor-pointer ${
                        destination === d ? "bg-[#103354] text-white border-[#103354]" : "bg-[#F5F8FC] text-[#102A43] border-[#E2E8F0]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Departure City</label>
                  <select value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} className="jt-input">
                    {["Bengaluru", "Mumbai", "Delhi", "Chennai", "Hyderabad", "Kochi"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="jt-h3">2. When are you planning to travel?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Preferred Month</label>
                    <input type="month" value={travelMonth} onChange={(e) => setTravelMonth(e.target.value)} className="jt-input" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Exact Date (Optional)</label>
                    <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="jt-input" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Duration (Nights)</label>
                  <input type="number" min={2} max={30} value={durationNights} onChange={(e) => setDurationNights(Number(e.target.value))} className="jt-input" />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="jt-h3">3. Who is travelling?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Adults (12+ yrs)</label>
                    <input type="number" min={1} max={50} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="jt-input" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Children (&lt;12 yrs)</label>
                    <input type="number" min={0} max={25} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="jt-input" />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="jt-h3">4. What is your estimated budget?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "₹40,000 – ₹75,000 per person",
                    "₹75,000 – ₹1,25,000 per person",
                    "₹1,25,000 – ₹2,50,000 per person",
                    "₹2,50,000+ per person (Luxury)",
                  ].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`p-4 rounded-xl border text-left font-semibold text-sm cursor-pointer ${
                        budget === b ? "border-[#167BB8] bg-[#F5F8FC] text-[#103354]" : "border-[#E2E8F0] text-[#475569]"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h2 className="jt-h3">5. What experiences do you prefer?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {EXPERIENCE_OPTIONS.map((exp) => (
                    <label key={exp} className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E2E8F0] cursor-pointer hover:bg-[#F5F8FC]">
                      <input
                        type="checkbox"
                        checked={experiences.includes(exp)}
                        onChange={() => toggleItem(experiences, setExperiences, exp)}
                      />
                      <span className="font-semibold text-sm text-[#102A43]">{exp}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <h2 className="jt-h3">6. What services do you need?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SERVICE_OPTIONS.map((svc) => (
                    <label key={svc} className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E2E8F0] cursor-pointer hover:bg-[#F5F8FC]">
                      <input
                        type="checkbox"
                        checked={servicesNeeded.includes(svc)}
                        onChange={() => toggleItem(servicesNeeded, setServicesNeeded, svc)}
                      />
                      <span className="font-semibold text-sm text-[#102A43]">{svc}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <h2 className="jt-h3">7. Your contact details</h2>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Full Name *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="jt-input" placeholder="Your full name" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Email *</label>
                    <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="jt-input" placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Phone / WhatsApp *</label>
                    <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="jt-input" placeholder="+91 98XXX XXXXX" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#102A43] mb-1">Special Requests / Hotel Preferences</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Dietary notes, celebration details, hotel tier preference..."
                    className="w-full p-3 border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                  <span>I consent to Just Travel sending my itinerary quotation via email and WhatsApp.</span>
                </label>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
              {step > 1 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="jt-btn-secondary">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
              ) : (
                <div />
              )}

              {step < 7 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 1 && !destination.trim()) {
                      setDestination("Custom Holiday");
                    }
                    setStep(step + 1);
                  }}
                  className="jt-btn-primary"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button disabled={submitting} type="submit" className="jt-btn-primary">
                  {submitting ? "Generating Reference..." : "Submit Holiday Request"}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function PlanMyTripPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC]">
        <Suspense fallback={<div className="jt-container py-12">Loading holiday planner...</div>}>
          <PlanWizardInner />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
