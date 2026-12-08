"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, RotateCcw, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import type { Destination, PackageCategory, TravelPackage } from "@/lib/types";
import PackageCard from "./PackageCard";
import EnquiryModal from "./EnquiryModal";

interface ListingResponse {
  packages: TravelPackage[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  facets: {
    destinations: Array<{ id: number; name: string; slug: string; country: string }>;
    experiences: Array<{ id: number; name: string; slug: string }>;
    departure_cities: string[];
  };
}

interface HolidayListingClientProps {
  initialData: ListingResponse;
  destinations: Destination[];
  categories: PackageCategory[];
}

export default function HolidayListingClient({
  initialData,
  destinations,
  categories,
}: HolidayListingClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<ListingResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [enquiryPkg, setEnquiryPkg] = useState<TravelPackage | null>(null);

  const [filters, setFilters] = useState({
    q: searchParams.get("q") || "",
    destination: searchParams.get("destination") || "",
    country: searchParams.get("country") || "",
    departure_city: searchParams.get("departure_city") || "",
    travel_month: searchParams.get("travel_month") || "",
    price_max: searchParams.get("price_max") || "",
    duration_min: searchParams.get("duration_min") || "",
    duration_max: searchParams.get("duration_max") || "",
    holiday_type: searchParams.get("holiday_type") || "",
    hotel_category: searchParams.get("hotel_category") || "",
    tour_type: searchParams.get("tour_type") || "",
    includes_flights: searchParams.get("includes_flights") === "1",
    meal_plan: searchParams.get("meal_plan") || "",
    activity: searchParams.get("activity") || "",
    available_departures: searchParams.get("available_departures") === "1",
    experience: searchParams.get("experience") || "",
    sort: searchParams.get("sort") || "recommended",
    page: Number(searchParams.get("page") || 1),
  });

  const fetchPackages = useCallback(
    async (nextFilters: typeof filters, pushUrl = true) => {
      setLoading(true);
      const qs = new URLSearchParams();
      Object.entries(nextFilters).forEach(([k, v]) => {
        if (typeof v === "boolean") {
          if (v) qs.set(k, "1");
        } else if (v !== "" && v !== 0 && !(k === "page" && v === 1) && !(k === "sort" && v === "recommended")) {
          qs.set(k, String(v));
        }
      });

      if (pushUrl) {
        const urlStr = qs.toString();
        router.replace(urlStr ? `/holidays?${urlStr}` : "/holidays", { scroll: false });
      }

      try {
        const res = await apiFetch<ListingResponse>(`/packages?${qs.toString()}`);
        setData(res);
      } catch {
        // retain current list on transient error
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchPackages(filters, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateFilter = (patch: Partial<typeof filters>) => {
    const updated = { ...filters, ...patch, page: patch.page ?? 1 };
    setFilters(updated);
    trackEvent("filter_usage", { filter_keys: Object.keys(patch).join(",") });
    fetchPackages(updated, true);
  };

  const resetAll = () => {
    const cleared = {
      q: "",
      destination: "",
      country: "",
      departure_city: "",
      travel_month: "",
      price_max: "",
      duration_min: "",
      duration_max: "",
      holiday_type: "",
      hotel_category: "",
      tour_type: "",
      includes_flights: false,
      meal_plan: "",
      activity: "",
      available_departures: false,
      experience: "",
      sort: "recommended",
      page: 1,
    };
    setFilters(cleared);
    fetchPackages(cleared, true);
  };

  const activeChips: Array<{ label: string; clear: () => void }> = [];
  if (filters.q) activeChips.push({ label: `Search: ${filters.q}`, clear: () => updateFilter({ q: "" }) });
  if (filters.destination) activeChips.push({ label: `Destination: ${filters.destination}`, clear: () => updateFilter({ destination: "" }) });
  if (filters.departure_city) activeChips.push({ label: `From: ${filters.departure_city}`, clear: () => updateFilter({ departure_city: "" }) });
  if (filters.travel_month) {
    const month = new Date(`${filters.travel_month}-01T00:00:00`);
    activeChips.push({
      label: `Month: ${Number.isNaN(month.getTime()) ? filters.travel_month : month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}`,
      clear: () => updateFilter({ travel_month: "" }),
    });
  }
  if (filters.holiday_type) activeChips.push({ label: `Type: ${filters.holiday_type}`, clear: () => updateFilter({ holiday_type: "" }) });
  if (filters.experience) activeChips.push({ label: `Experience: ${filters.experience}`, clear: () => updateFilter({ experience: "" }) });
  if (filters.price_max) activeChips.push({ label: `Max ₹${Number(filters.price_max).toLocaleString("en-IN")}`, clear: () => updateFilter({ price_max: "" }) });
  if (filters.tour_type) activeChips.push({ label: `${filters.tour_type} tour`, clear: () => updateFilter({ tour_type: "" }) });
  if (filters.includes_flights) activeChips.push({ label: "Flights Included", clear: () => updateFilter({ includes_flights: false }) });
  if (filters.available_departures) activeChips.push({ label: "Fixed Departures", clear: () => updateFilter({ available_departures: false }) });

  const FilterControls = (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
        <h2 className="text-lg font-bold text-[#102A43]">Filters</h2>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#167BB8] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset All
        </button>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Keyword / City</label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => updateFilter({ q: e.target.value })}
            placeholder="Hanoi, Krabi, Dubai..."
            className="jt-input !h-11 !pl-9 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Destination</label>
        <select
          value={filters.destination}
          onChange={(e) => updateFilter({ destination: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">All Destinations</option>
          {destinations.map((d) => (
            <option key={d.id} value={d.slug}>{d.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Departure City</label>
        <select
          value={filters.departure_city}
          onChange={(e) => updateFilter({ departure_city: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">Any Departure City</option>
          {["Bengaluru", "Mumbai", "Delhi", "Chennai", "Hyderabad", "Kochi"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Max Budget (Per Person)</label>
        <select
          value={filters.price_max}
          onChange={(e) => updateFilter({ price_max: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">Any Budget</option>
          <option value="50000">Up to ₹50,000</option>
          <option value="75000">Up to ₹75,000</option>
          <option value="100000">Up to ₹1,00,000</option>
          <option value="150000">Up to ₹1,50,000</option>
          <option value="350000">Up to ₹3,50,000</option>
          <option value="500000">Up to ₹5,00,000</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Duration (Nights)</label>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={filters.duration_min}
            onChange={(e) => updateFilter({ duration_min: e.target.value })}
            className="jt-input !h-11 text-sm"
          >
            <option value="">Min</option>
            {[3, 4, 5, 6, 7, 10].map((n) => (
              <option key={n} value={n}>{n}N+</option>
            ))}
          </select>
          <select
            value={filters.duration_max}
            onChange={(e) => updateFilter({ duration_max: e.target.value })}
            className="jt-input !h-11 text-sm"
          >
            <option value="">Max</option>
            {[5, 6, 7, 9, 12, 15].map((n) => (
              <option key={n} value={n}>≤ {n}N</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Holiday Type</label>
        <select
          value={filters.holiday_type}
          onChange={(e) => updateFilter({ holiday_type: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">All Types</option>
          <option value="international">International</option>
          <option value="honeymoon">Honeymoon</option>
          <option value="family">Family</option>
          <option value="luxury">Luxury</option>
          <option value="group-tours">Group Tours</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Experience Category</label>
        <select
          value={filters.experience}
          onChange={(e) => updateFilter({ experience: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">All Experiences</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Tour Format</label>
        <select
          value={filters.tour_type}
          onChange={(e) => updateFilter({ tour_type: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">Private & Group</option>
          <option value="private">Private Customisable Tour</option>
          <option value="group">Fixed Departure Group Tour</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Hotel Category</label>
        <select
          value={filters.hotel_category}
          onChange={(e) => updateFilter({ hotel_category: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">Any Hotel Tier</option>
          <option value="3">3-Star Hotels</option>
          <option value="4">4-Star Hotels & Resorts</option>
          <option value="5">5-Star Luxury Hotels</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#102A43] mb-1.5">Meal Plan</label>
        <select
          value={filters.meal_plan}
          onChange={(e) => updateFilter({ meal_plan: e.target.value })}
          className="jt-input !h-11 text-sm"
        >
          <option value="">Any Meal Plan</option>
          <option value="Breakfast">Daily Breakfast</option>
          <option value="Lunch">Includes Lunches</option>
          <option value="Dinner">Includes Dinners</option>
        </select>
      </div>

      <div className="space-y-2.5 pt-2">
        <label className="flex items-center gap-2.5 text-sm font-medium text-[#102A43] cursor-pointer">
          <input
            type="checkbox"
            checked={filters.includes_flights}
            onChange={(e) => updateFilter({ includes_flights: e.target.checked })}
          />
          Flights Included Only
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium text-[#102A43] cursor-pointer">
          <input
            type="checkbox"
            checked={filters.available_departures}
            onChange={(e) => updateFilter({ available_departures: e.target.checked })}
          />
          Confirmed Group Departures Only
        </label>
      </div>
    </div>
  );

  return (
    <div className="jt-container py-10">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="jt-inner-h1">Holiday Packages</h1>
          <p className="text-[#475569] mt-1">
            Showing <strong className="text-[#102A43]">{data.meta.total}</strong> curated holiday{" "}
            {data.meta.total === 1 ? "package" : "packages"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden jt-btn-secondary !h-11 !px-4 text-sm"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <div className="flex flex-1 md:flex-none items-center gap-2 min-w-0">
            <label htmlFor="sort-select" className="sr-only sm:not-sr-only text-sm font-semibold text-[#475569] whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={filters.sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
              className="jt-input !h-11 !w-full sm:!w-52 text-sm"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="duration">Duration: Shortest First</option>
              <option value="upcoming_departures">Upcoming Departures</option>
              <option value="recent">Recently Added</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#167BB8]/10 text-[#103354] text-xs font-semibold hover:bg-[#167BB8]/20 cursor-pointer"
            >
              {chip.label}
              <X className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>
      )}

      {/* Main Split Layout */}
      <div className="flex gap-8 items-start">
        <aside className="hidden lg:block w-[280px] shrink-0 jt-card p-5 sticky top-[140px]">
          {FilterControls}
        </aside>

        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="jt-card h-96 animate-pulse bg-[#F5F8FC]" />
              ))}
            </div>
          ) : data.packages.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} onEnquire={(p) => setEnquiryPkg(p)} />
                ))}
              </div>

              {/* Pagination */}
              {data.meta.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  {Array.from({ length: data.meta.last_page }, (_, idx) => idx + 1).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => updateFilter({ page: pg })}
                      className={`w-10 h-10 rounded-lg text-sm font-semibold border cursor-pointer ${
                        pg === data.meta.current_page
                          ? "bg-[#167BB8] text-white border-[#167BB8]"
                          : "bg-white text-[#102A43] border-[#E2E8F0] hover:border-[#167BB8]"
                      }`}
                    >
                      {pg}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="jt-card p-12 text-center">
              <h3 className="text-xl font-bold text-[#102A43] mb-2">No matching holiday packages found</h3>
              <p className="text-[#475569] mb-6 max-w-md mx-auto">
                Try broadening your destination or budget filters, or request a tailor-made holiday crafted by our experts.
              </p>
              <button type="button" onClick={resetAll} className="jt-btn-primary">
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full-Height Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col lg:hidden">
          <div className="flex items-center justify-between px-4 h-16 border-b border-[#E2E8F0]">
            <span className="font-bold text-[#102A43]">Filter Holidays</span>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="w-10 h-10 rounded-lg border border-[#E2E8F0] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{FilterControls}</div>
          <div className="p-4 border-t border-[#E2E8F0] bg-[#F5F8FC]">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="jt-btn-primary w-full"
            >
              Show {data.meta.total} Packages
            </button>
          </div>
        </div>
      )}

      <EnquiryModal
        open={Boolean(enquiryPkg)}
        onClose={() => setEnquiryPkg(null)}
        pkg={enquiryPkg}
      />
    </div>
  );
}
