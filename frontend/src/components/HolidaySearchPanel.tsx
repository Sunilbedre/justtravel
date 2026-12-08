"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Calendar,
  ChevronDown,
  Users,
  Wallet,
  Plane,
  Briefcase,
  Heart,
  Ship,
  SlidersHorizontal,
} from "lucide-react";
import type { Destination } from "@/lib/types";
import { trackEvent } from "@/lib/analytics";

interface HolidaySearchPanelProps {
  destinations: Destination[];
}

const SEARCH_TABS = [
  { id: "holidays", label: "Holiday Packages", icon: Briefcase },
  { id: "group", label: "Group Tours", icon: Users },
  { id: "honeymoon", label: "Honeymoon", icon: Heart },
  { id: "cruises", label: "Cruises", icon: Ship },
  { id: "custom", label: "Customised Trips", icon: SlidersHorizontal },
] as const;

const FIELD_LABEL = "block text-[14px] font-bold text-[#08233F] mb-1.5";
const FIELD = "jt-input !h-[50px] !pl-10 !pr-6 !text-[14px] appearance-none truncate";
const FIELD_ICON = "w-5 h-5 text-[#0A74BA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none";
const FIELD_CHEVRON = "w-4 h-4 text-[#08233F] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none";

/** The next 18 months as { value: "2027-01", label: "January 2027" }. */
function upcomingMonths() {
  const now = new Date();
  return Array.from({ length: 18 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
    };
  });
}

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
  const [travellersOpen, setTravellersOpen] = useState(false);

  const filteredDests = destinations.filter((d) =>
    `${d.name} ${d.country}`.toLowerCase().includes(destQuery.trim().toLowerCase())
  );

  // Short enough for the field; the popover shows the adult/child split.
  const travellersSummary = children
    ? `${adults + children} Travellers`
    : `${adults} ${adults === 1 ? "Adult" : "Adults"}`;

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
    <div className="bg-white rounded-2xl shadow-[0_18px_50px_-12px_rgba(8,35,63,0.25)] px-4 py-4 sm:px-7 sm:py-5">
      <div className="flex overflow-x-auto no-scrollbar gap-1 lg:gap-5 pb-3 mb-4 border-b border-[#E2E8F0]">
        {SEARCH_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2.5 h-11 px-4 lg:px-5 rounded-lg text-[15px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                active ? "bg-[#05294B] text-white" : "text-[#08233F] hover:bg-[#F1F5F9]"
              }`}
            >
              <tab.icon className={`w-5 h-5 ${active ? "text-[#F4B544]" : "text-[#0A74BA]"}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.05fr_1fr_1.15fr_1.1fr_1.2fr_auto] gap-3.5 items-end"
      >
        <div className="relative">
          <label htmlFor="search-destination" className={FIELD_LABEL}>Destination</label>
          <div className="relative">
            <MapPin className={FIELD_ICON} />
            <input
              id="search-destination"
              type="text"
              autoComplete="off"
              value={destQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setDestQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Where to?"
              className="jt-input !h-[50px] !pl-10 !pr-3 !text-[14px]"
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

        <div>
          <label htmlFor="search-city" className={FIELD_LABEL}>Departure City</label>
          <div className="relative">
            <Plane className={FIELD_ICON} />
            <select id="search-city" value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} className={FIELD}>
              {["Bengaluru", "Mumbai", "Delhi", "Chennai", "Hyderabad", "Kochi"].map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <ChevronDown className={FIELD_CHEVRON} />
          </div>
        </div>

        <div>
          <label htmlFor="search-month" className={FIELD_LABEL}>Travel Month</label>
          <div className="relative">
            <Calendar className={FIELD_ICON} />
            <select id="search-month" value={travelMonth} onChange={(e) => setTravelMonth(e.target.value)} className={FIELD}>
              <option value="">Select month</option>
              {upcomingMonths().map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
            <ChevronDown className={FIELD_CHEVRON} />
          </div>
        </div>

        <div
          className="relative"
          onKeyDown={(e) => {
            if (e.key === "Escape") setTravellersOpen(false);
          }}
          onBlur={(e) => {
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setTravellersOpen(false);
          }}
        >
          <span className={FIELD_LABEL}>Travellers</span>
          <div className="relative">
            <Users className={FIELD_ICON} />
            <button
              type="button"
              onClick={() => setTravellersOpen((o) => !o)}
              aria-expanded={travellersOpen}
              aria-label={`Travellers: ${adults} adults, ${children} children`}
              className={`${FIELD} text-left cursor-pointer`}
            >
              {travellersSummary}
            </button>
            <ChevronDown className={FIELD_CHEVRON} />
          </div>
          {travellersOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-60 bg-white border border-[#E2E8F0] rounded-xl shadow-xl z-40 p-3 space-y-3">
              <label className="flex items-center justify-between gap-3 text-sm font-semibold text-[#102A43]">
                Adults
                <select value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="jt-input !h-10 !w-24 !text-sm">
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold text-[#102A43]">
                Children
                <select value={children} onChange={(e) => setChildren(Number(e.target.value))} className="jt-input !h-10 !w-24 !text-sm">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={() => setTravellersOpen(false)} className="jt-btn-primary w-full !h-10 text-sm">
                Done
              </button>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="search-budget" className={FIELD_LABEL}>Budget</label>
          <div className="relative">
            <Wallet className={FIELD_ICON} />
            <select id="search-budget" value={budget} onChange={(e) => setBudget(e.target.value)} className={FIELD}>
              <option value="">Any budget</option>
              <option value="60000">Up to ₹60,000</option>
              <option value="100000">Up to ₹1,00,000</option>
              <option value="150000">Up to ₹1,50,000</option>
              <option value="500000">Up to ₹5,00,000</option>
            </select>
            <ChevronDown className={FIELD_CHEVRON} />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 h-[50px] px-5 rounded-lg bg-[#0A74BA] text-white font-bold whitespace-nowrap hover:bg-[#05294B] transition-colors cursor-pointer"
        >
          <Search className="w-5 h-5" />
          Search Holidays
        </button>
      </form>
    </div>
  );
}
