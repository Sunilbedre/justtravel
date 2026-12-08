"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Users, Plane, CheckCircle2, X } from "lucide-react";
import { apiFetch, formatINR } from "@/lib/api";
import type { Departure } from "@/lib/types";

export default function GroupToursClient({ initialDepartures }: { initialDepartures: Departure[] }) {
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [waitlistDep, setWaitlistDep] = useState<Departure | null>(null);
  const [wName, setWName] = useState("");
  const [wEmail, setWEmail] = useState("");
  const [wPhone, setWPhone] = useState("");
  const [wSeats, setWSeats] = useState(2);
  const [wMessage, setWMessage] = useState("");

  const months = useMemo(() => {
    const s = new Set<string>();
    initialDepartures.forEach((d) => s.add(d.departure_date.slice(0, 7)));
    return Array.from(s).sort();
  }, [initialDepartures]);

  const filtered = useMemo(() => {
    if (selectedMonth === "all") return initialDepartures;
    return initialDepartures.filter((d) => d.departure_date.startsWith(selectedMonth));
  }, [initialDepartures, selectedMonth]);

  const submitWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistDep) return;
    try {
      const res = await apiFetch<{ message: string }>(`/departures/${waitlistDep.id}/waitlist`, {
        method: "POST",
        body: JSON.stringify({ name: wName, email: wEmail, phone: wPhone, seats_requested: wSeats }),
      });
      setWMessage(res.message);
    } catch (err) {
      setWMessage(err instanceof Error ? err.message : "Failed to join waitlist.");
    }
  };

  return (
    <div className="jt-container py-10">
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <span className="text-sm font-semibold text-[#102A43] mr-2">Filter by Departure Month:</span>
        <button
          type="button"
          onClick={() => setSelectedMonth("all")}
          className={`px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer ${
            selectedMonth === "all" ? "bg-[#103354] text-white border-[#103354]" : "bg-white text-[#475569] border-[#E2E8F0]"
          }`}
        >
          All Upcoming ({initialDepartures.length})
        </button>
        {months.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setSelectedMonth(m)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border cursor-pointer ${
              selectedMonth === m ? "bg-[#103354] text-white border-[#103354]" : "bg-white text-[#475569] border-[#E2E8F0]"
            }`}
          >
            {new Date(m + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {filtered.map((dep) => {
          const pkg = dep.package;
          return (
            <div key={dep.id} className="jt-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row gap-5">
                <img
                  src={pkg?.hero_image || "/media/destinations/vietnam-halong.avif"}
                  alt={pkg?.title || "Group Tour"}
                  className="w-full sm:w-44 h-32 rounded-xl object-cover shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-[#16A6AC]/15 text-[#103354]">
                      {dep.status.replace("_", " ")}
                    </span>
                    <span className="text-xs font-semibold text-[#167BB8] inline-flex items-center gap-1">
                      <Plane className="w-3.5 h-3.5" /> {dep.departure_airport}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#102A43]">{pkg?.title}</h2>
                  <p className="text-sm text-[#64748B] mt-0.5">
                    {(pkg?.cities_covered || []).join(" • ")}
                  </p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#475569] mt-3">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#167BB8]" />
                      {new Date(dep.departure_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} –{" "}
                      {new Date(dep.return_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <span className="font-semibold text-[#15803D] inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4" /> {dep.available_seats} / {dep.max_capacity} seats available
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t lg:border-t-0 pt-4 lg:pt-0 border-[#E2E8F0] flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0">
                <div className="lg:text-right">
                  <div className="text-xs text-[#64748B]">Twin Sharing Price</div>
                  <div className="text-2xl font-extrabold text-[#102A43]">{formatINR(dep.adult_price)}</div>
                  <div className="text-xs text-[#64748B]">Deposit: {formatINR(dep.booking_deposit)} / person</div>
                </div>
                <div className="flex gap-2.5">
                  <Link href={`/packages/${pkg?.slug || ""}`} className="jt-btn-secondary !h-11 !px-4 text-sm">
                    View Itinerary
                  </Link>
                  {dep.status === "sold_out" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setWMessage("");
                        setWaitlistDep(dep);
                      }}
                      className="jt-btn-primary !h-11 !px-4 text-sm !bg-[#103354]"
                    >
                      Join Waitlist
                    </button>
                  ) : (
                    <Link
                      href={`/packages/${pkg?.slug || ""}?departure=${dep.id}#book-sidebar`}
                      className="jt-btn-primary !h-11 !px-4 text-sm"
                    >
                      Book Your Seat
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {waitlistDep && (
        <div className="fixed inset-0 z-50 bg-[#102A43]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 border border-[#E2E8F0] shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#102A43]">Join Departure Waitlist</h3>
              <button type="button" onClick={() => setWaitlistDep(null)}><X className="w-5 h-5" /></button>
            </div>
            {wMessage ? (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
                <p className="text-sm text-[#475569]">{wMessage}</p>
                <button type="button" onClick={() => setWaitlistDep(null)} className="jt-btn-primary">Done</button>
              </div>
            ) : (
              <form onSubmit={submitWaitlist} className="space-y-3">
                <input required placeholder="Full Name" value={wName} onChange={(e) => setWName(e.target.value)} className="jt-input" />
                <input required type="email" placeholder="Email" value={wEmail} onChange={(e) => setWEmail(e.target.value)} className="jt-input" />
                <input required placeholder="Phone / WhatsApp" value={wPhone} onChange={(e) => setWPhone(e.target.value)} className="jt-input" />
                <input type="number" min={1} max={10} placeholder="Seats Requested" value={wSeats} onChange={(e) => setWSeats(Number(e.target.value))} className="jt-input" />
                <button type="submit" className="jt-btn-primary w-full">Join Waitlist</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
