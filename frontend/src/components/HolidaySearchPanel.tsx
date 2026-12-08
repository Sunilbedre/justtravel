"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Calendar,
  Users,
  Wallet,
  PlaneTakeoff,
  Compass,
  Heart,
  Ship,
  Sparkles,
} from "lucide-react";
import type { Destination } from "@/lib/types";
import { trackEvent } from "@/lib/analytics";

interface HolidaySearchPanelProps {
  destinations: Destination[];
}

const SEARCH_TABS = [
  { id: "holidays", label: "Holiday Packages", icon: Compass },
  { id: "group", label: "Group Tours", icon: Users },
  { id: "honeymoon", label: "Honeymoon", icon: Heart },
  { id: "cruises", label: "Cruises", icon: Ship },
  { id: "custom", label: "Customised Trips", icon: Sparkles },
] as const;

export default function HolidaySearchPanel({ destinations }: HolidaySearchPanelProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("holidays");
  const [destQuery, setDestQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [departureCity, setDepartureCity] = useState("Bengaluru");
  const [travelMonth, setTravelMonth] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [budget, setBudget] = useState("");

  const filteredDests = destinations.filter((d) =>
    `${d.name} ${d.country}`.toLowerCase().includes(destQuery.trim().toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackEvent("holiday_search", {
      tab: activeTab,
      destination: destQuery || "all",
      departure_city: departureCity,
      adults,
      children,
      budget: budget || "any",
    });

    if (activeTab === "custom") {
      const qs = new URLSearchParams();
      if (destQuery) qs.set("destination", destQuery);
      if (departureCity) qs.set("departure_city", departureCity);
      if (travelMonth) qs.set("travel_month", travelMonth);
      qs.set("adults", String(adults));
      qs.set("children", String(children));
      if (budget) qs.set("budget", budget);
      router.push(`/plan-my-trip?${qs.toString()}`);
      return;
    }

    if (activeTab === "group" && !destQuery) {
      router.push("/group-tours");
      return;
    }

    const params = new URLSearchParams();
    const matchedDest = destinations.find(
      (d) => d.name.toLowerCase() === destQuery.trim().toLowerCase()
    );
    if (matchedDest) {
      params.set("destination", matchedDest.slug);
    } else if (destQuery.trim()) {
      params.set("q", destQuery.trim());
    }
    if (departureCity) params.set("departure_city", departureCity);
    if (travelMonth) params.set("travel_month", travelMonth);
    params.set("adults", String(adults));
    params.set("children", String(children));
    if (budget) params.set("price_max", budget);

    if (activeTab === "group") params.set("holiday_type", "group-tours");
    if (activeTab === "honeymoon") params.set("holiday_type", "honeymoon");
    if (activeTab === "cruises") params.set("experience", "cruise-holidays");

    router.push(`/holidays?${params.toString()}`);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_24px_60px_-15px_rgba(16,51,84,0.18)] p-5 sm:p-7">
      {/* Architectural Tab Bar */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 pb-4 mb-5 border-b border-[#E2E8F0]">
        {SEARCH_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-[#103354] text-white shadow-sm"
                  : "bg-[#F5F8FC] text-[#475569] hover:text-[#102A43] hover:bg-[#E2E8F0]/60"
              }`}
            >
              <tab.icon className={`w-4 h-4 ${active ? "text-[#F4B544]" : "text-[#167BB8]"}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Unified Search Inputs */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
        <div className="lg:col-span-3 relative">
          <label className="block text-[13px] font-semibold uppercase tracking-wide text-[#64748B] mb-1.5">
            Where to?
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#167BB8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={destQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setDestQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Vietnam, Thailand, Dubai..."
              className="jt-input !pl-10"
            />
          </div>
          {showSuggestions && filteredDests.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E2E8F0] rounded-xl shadow-xl z-40 max-h-64 overflow-y-auto py-1">
              {filteredDests.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onMouseDown={() => {
                    setDestQuery(d.name);
                    setShowSuggestions(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#F5F8FC] flex items-center justify-between cursor-pointer"
                >
                  <span className="font-semibold text-[#102A43]">{d.name}</span>
                  <span className="text-xs font-medium text-[#167BB8]">{d.packages_count ?? 0} trips</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[13px] font-semibold uppercase tracking-wide text-[#64748B] mb-1.5">
            Departing From
          </label>
          <div className="relative">
            <PlaneTakeoff className="w-4 h-4 text-[#167BB8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={departureCity}
              onChange={(e) => setDepartureCity(e.target.value)}
              className="jt-input !pl-10"
            >
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi">Delhi</option>
              <option value="Chennai">Chennai</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Kochi">Kochi</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[13px] font-semibold uppercase tracking-wide text-[#64748B] mb-1.5">
            Travel Month
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#167BB8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="month"
              value={travelMonth}
              onChange={(e) => setTravelMonth(e.target.value)}
              className="jt-input !pl-10"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[13px] font-semibold uppercase tracking-wide text-[#64748B] mb-1.5">
            Travellers
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <Users className="w-3.5 h-3.5 text-[#167BB8] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Adults"
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="jt-input !pl-8 !pr-2 !text-sm"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>{n} Adt</option>
                ))}
              </select>
            </div>
            <select
              aria-label="Children"
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="jt-input !px-2.5 !text-sm"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n} Chd</option>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-1">
          <label className="block text-[13px] font-semibold uppercase tracking-wide text-[#64748B] mb-1.5">
            Budget
          </label>
          <div className="relative">
            <Wallet className="w-4 h-4 text-[#167BB8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none hidden xl:block" />
            <select
              aria-label="Budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="jt-input !px-2.5 xl:!pl-9 !text-sm"
            >
              <option value="">Any</option>
              <option value="60000">≤ ₹60k</option>
              <option value="100000">≤ ₹1L</option>
              <option value="150000">≤ ₹1.5L</option>
              <option value="500000">≤ ₹5L</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-2">
          <button type="submit" className="jt-btn-primary w-full !h-[52px]">
            <Search className="w-4 h-4" />
            Search Holidays
          </button>
        </div>
      </form>
    </div>
  );
}
