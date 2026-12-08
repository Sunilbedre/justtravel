"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Share2,
  Heart,
  Clock,
  MapPin,
  ChevronDown,
  Check,
  X,
  Download,
  MessageCircle,
  Calendar,
  BedDouble,
  Utensils,
  Bus,
  Maximize2,
  Sparkles,
  Info,
} from "lucide-react";
import { API_BASE, apiFetch, formatINR, whatsappLink } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import type { AddOn, TravelPackage } from "@/lib/types";
import EnquiryModal from "./EnquiryModal";
import PackageCard from "./PackageCard";

interface PriceCalculation {
  currency: string;
  is_estimated: boolean;
  is_custom_quote_only: boolean;
  pricing_label?: string;
  base_amount: number;
  addons_amount: number;
  discount_amount: number;
  gst_amount?: number;
  tcs_amount?: number;
  tax_amount: number;
  total_amount: number;
  deposit_amount: number;
  balance_amount?: number;
  line_items: Array<{ label: string; amount: number }>;
  message?: string;
}

interface PackageDetailClientProps {
  pkg: TravelPackage;
  addOns: AddOn[];
  related: TravelPackage[];
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "itinerary", label: "Itinerary" },
  { id: "hotels", label: "Hotels" },
  { id: "inclusions", label: "Inclusions" },
  { id: "exclusions", label: "Exclusions" },
  { id: "departures", label: "Departure Dates" },
  { id: "policies", label: "Policies" },
  { id: "faqs", label: "FAQs" },
] as const;

export default function PackageDetailClient({
  pkg,
  addOns,
  related,
}: PackageDetailClientProps) {
  const router = useRouter();
  const sp = useSearchParams();

  const [activeTab, setActiveTab] = useState<string>("overview");
  const [openDays, setOpenDays] = useState<number[]>([1, 2]);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  // Booking sidebar state
  const initialDepId = sp.get("departure") ? Number(sp.get("departure")) : pkg.departures?.[0]?.id || null;
  const [departureId, setDepartureId] = useState<number | null>(initialDepId);
  const [travelDate, setTravelDate] = useState(
    pkg.departures?.find((d) => d.id === initialDepId)?.departure_date?.slice(0, 10) || ""
  );
  const [departureCity, setDepartureCity] = useState(
    pkg.departure_cities?.[0] || "Bengaluru"
  );
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [childAges, setChildAges] = useState<number[]>([]);
  const [roomSelection, setRoomSelection] = useState("Twin Sharing");
  const [hotelTier, setHotelTier] = useState("4-star");
  const [selectedAddOns, setSelectedAddOns] = useState<number[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [calc, setCalc] = useState<PriceCalculation | null>(null);
  const [calcLoading, setCalcLoading] = useState(false);

  useEffect(() => {
    trackEvent("package_view", {
      package_id: pkg.id,
      package_slug: pkg.slug,
      price: pkg.base_price_per_person,
    });
    try {
      const saved = JSON.parse(localStorage.getItem("jt_wishlist") || "[]") as string[];
      setWishlisted(saved.includes(pkg.slug));
    } catch {
      // ignore
    }
  }, [pkg.id, pkg.slug, pkg.base_price_per_person]);

  // Keep childAges array synced to childrenCount
  useEffect(() => {
    setChildAges((prev) => {
      const next = [...prev];
      while (next.length < childrenCount) next.push(7);
      return next.slice(0, childrenCount);
    });
  }, [childrenCount]);

  // Live backend pricing calculation
  useEffect(() => {
    let active = true;
    setCalcLoading(true);
    apiFetch<PriceCalculation>(`/packages/${pkg.slug}/calculate-price`, {
      method: "POST",
      body: JSON.stringify({
        departure_id: departureId,
        travel_date: travelDate || null,
        departure_city: departureCity,
        adults,
        children: childrenCount,
        child_ages: childAges,
        room_selection: roomSelection,
        hotel_tier: hotelTier,
        add_on_ids: selectedAddOns,
        coupon_code: couponCode || null,
      }),
    })
      .then((res) => {
        if (active) setCalc(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCalcLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    pkg.slug,
    departureId,
    travelDate,
    departureCity,
    adults,
    childrenCount,
    childAges,
    roomSelection,
    hotelTier,
    selectedAddOns,
    couponCode,
  ]);

  const images =
    pkg.media && pkg.media.length > 0
      ? pkg.media.map((m) => m.url)
      : [pkg.hero_image || "/media/destinations/vietnam-halong.avif"];

  const toggleWishlist = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("jt_wishlist") || "[]") as string[];
      const next = saved.includes(pkg.slug)
        ? saved.filter((s) => s !== pkg.slug)
        : [...saved, pkg.slug];
      localStorage.setItem("jt_wishlist", JSON.stringify(next));
      setWishlisted(next.includes(pkg.slug));
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleProceedToBook = () => {
    trackEvent("checkout_initiate", {
      package_id: pkg.id,
      value: calc?.total_amount || pkg.base_price_per_person,
    });
    const qs = new URLSearchParams({
      package: pkg.slug,
      adults: String(adults),
      children: String(childrenCount),
      child_ages: childAges.join(","),
      departure_city: departureCity,
      room: roomSelection,
      hotel_tier: hotelTier,
    });
    if (departureId) qs.set("departure_id", String(departureId));
    if (travelDate) qs.set("travel_date", travelDate);
    if (selectedAddOns.length > 0) qs.set("addons", selectedAddOns.join(","));
    if (couponCode) qs.set("coupon", couponCode);
    router.push(`/book?${qs.toString()}`);
  };

  const displayBase = pkg.offer_price_per_person || pkg.base_price_per_person;

  return (
    <div className="bg-white pb-24 lg:pb-12">
      {/* Top Section: Breadcrumbs + Title + Gallery */}
      <div className="bg-[#F5F8FC] border-b border-[#E2E8F0] pt-6 pb-8">
        <div className="jt-container">
          <nav aria-label="Breadcrumb" className="text-sm text-[#64748B] flex flex-wrap items-center gap-2 mb-4">
            <Link href="/" className="hover:text-[#167BB8]">Home</Link>
            <span>/</span>
            <Link href="/holidays" className="hover:text-[#167BB8]">Holidays</Link>
            {pkg.destination && (
              <>
                <span>/</span>
                <Link href={`/destinations/${pkg.destination.slug}`} className="hover:text-[#167BB8]">
                  {pkg.destination.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-[#102A43] font-medium">{pkg.title}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#167BB8] mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {pkg.duration_nights} Nights / {pkg.duration_days} Days
                </span>
                {pkg.cities_covered && pkg.cities_covered.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-[#475569]">
                    <MapPin className="w-4 h-4 text-[#167BB8]" />
                    {pkg.cities_covered.join(" • ")}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#103354] text-white">
                  {pkg.booking_mode === "instant"
                    ? "Instant Booking"
                    : pkg.booking_mode === "custom"
                    ? "Custom Quotation"
                    : "Request-to-Book"}
                </span>
              </div>
              <h1 className="jt-inner-h1">{pkg.title}</h1>
              {pkg.subtitle && <p className="text-[#475569] mt-1.5 text-lg">{pkg.subtitle}</p>}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                className="jt-btn-secondary !h-11 !px-4 text-sm"
              >
                <Share2 className="w-4 h-4" />
                {shareCopied ? "Link Copied" : "Share"}
              </button>
              <button
                type="button"
                onClick={toggleWishlist}
                className="jt-btn-secondary !h-11 !px-4 text-sm"
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""}`} />
                {wishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>
          </div>

          {/* Gallery with Lightbox */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setLightboxImg(images[0])}
              className="md:col-span-2 md:row-span-2 relative h-72 md:h-96 rounded-xl overflow-hidden group cursor-pointer"
            >
              <img src={images[0]} alt={pkg.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#102A43]/80 text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5" /> View Gallery ({images.length})
              </span>
            </button>
            {images.slice(1, 5).map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setLightboxImg(img)}
                className="hidden md:block h-[186px] rounded-xl overflow-hidden cursor-pointer group"
              >
                <img src={img} alt={`${pkg.title} ${i + 2}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 68% / 32% Two-Column Layout */}
      <div className="jt-container pt-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left 68% Content Area */}
          <div className="w-full lg:w-[68%] space-y-6">
            {/* Horizontal Content Tabs */}
            <div className="flex overflow-x-auto gap-1 border-b border-[#E2E8F0] pb-0.5 sticky top-[76px] md:top-[117px] xl:top-[125px] bg-white z-20 pt-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? "border-[#167BB8] text-[#167BB8]"
                      : "border-transparent text-[#64748B] hover:text-[#102A43]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="jt-card p-6">
                  <h2 className="jt-h3 mb-3">Holiday Overview</h2>
                  <p className="text-[#475569] leading-relaxed mb-4">{pkg.summary}</p>
                  {pkg.overview && <p className="text-[#475569] leading-relaxed">{pkg.overview}</p>}
                </div>

                {pkg.highlights && pkg.highlights.length > 0 && (
                  <div className="jt-card p-6">
                    <h3 className="text-lg font-bold text-[#102A43] mb-4">Package Highlights</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {pkg.highlights.map((h) => (
                        <div key={h} className="flex items-start gap-2.5 text-[15px] text-[#102A43]">
                          <Sparkles className="w-4 h-4 text-[#F4B544] shrink-0 mt-1" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preview of first days + jump to full itinerary */}
                {pkg.itineraries && pkg.itineraries.length > 0 && (
                  <div className="jt-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-[#102A43]">Itinerary Summary</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("itinerary")}
                        className="text-sm font-semibold text-[#167BB8] hover:underline cursor-pointer"
                      >
                        View Full Day-by-Day Itinerary →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {pkg.itineraries.map((day) => (
                        <div key={day.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#F5F8FC] text-sm">
                          <span className="px-2.5 py-1 rounded bg-[#103354] text-white font-bold text-xs shrink-0">
                            Day {day.day_number}
                          </span>
                          <span className="font-semibold text-[#102A43]">{day.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* DAY-BY-DAY ITINERARY ACCORDION */}
            {activeTab === "itinerary" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="jt-h3">Day-by-Day Itinerary</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDays(
                        openDays.length === (pkg.itineraries?.length || 0)
                          ? []
                          : (pkg.itineraries || []).map((d) => d.day_number)
                      )
                    }
                    className="text-sm font-semibold text-[#167BB8] cursor-pointer"
                  >
                    {openDays.length === (pkg.itineraries?.length || 0) ? "Collapse All" : "Expand All Days"}
                  </button>
                </div>
                {(pkg.itineraries || []).map((day) => {
                  const isOpen = openDays.includes(day.day_number);
                  return (
                    <div key={day.id} className="jt-card overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDays((prev) =>
                            prev.includes(day.day_number)
                              ? prev.filter((n) => n !== day.day_number)
                              : [...prev, day.day_number]
                          )
                        }
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 rounded-lg bg-[#167BB8] text-white text-xs font-bold shrink-0">
                            Day {day.day_number}
                          </span>
                          <span className="font-bold text-[#102A43] text-[16px]">{day.title}</span>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 border-t border-[#E2E8F0] space-y-4">
                          <p className="text-[#475569] leading-relaxed">{day.description}</p>
                          {day.activities && day.activities.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {day.activities.map((act) => (
                                <span key={act} className="px-3 py-1 rounded-full bg-[#F5F8FC] border border-[#E2E8F0] text-xs font-semibold text-[#103354]">
                                  {act}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#475569] bg-[#F5F8FC] p-3.5 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Utensils className="w-4 h-4 text-[#167BB8] shrink-0" />
                              <span><strong>Meals:</strong> {day.meals && day.meals.length > 0 ? day.meals.join(", ") : "As per plan"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <BedDouble className="w-4 h-4 text-[#167BB8] shrink-0" />
                              <span><strong>Stay:</strong> {day.accommodation || "As per tier"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Bus className="w-4 h-4 text-[#167BB8] shrink-0" />
                              <span><strong>Transport:</strong> {day.transportation || "Included"}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* HOTELS */}
            {activeTab === "hotels" && (
              <div className="jt-card p-6 space-y-4">
                <h2 className="jt-h3">Accommodation & Hotel Tiers</h2>
                <p className="text-sm text-[#475569]">
                  Category summary: <strong>{pkg.hotel_category_summary || "3★ / 4★ / 5★ Vetted Hotels"}</strong>
                </p>
                {pkg.hotels && pkg.hotels.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {pkg.hotels.map((h) => (
                      <div key={h.id} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F5F8FC]">
                        <div className="text-xs font-bold text-[#F4B544] mb-1">{"★".repeat(h.star_rating)}</div>
                        <h3 className="font-bold text-[#102A43]">{h.name}</h3>
                        <p className="text-xs text-[#64748B] mt-0.5">{h.location}</p>
                        {h.pivot?.room_category && (
                          <p className="text-xs text-[#167BB8] font-semibold mt-2">
                            {h.pivot.room_category} • {h.pivot.nights} Nights
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#475569]">
                    Specific vetted hotel names are confirmed in your customised quotation based on your chosen hotel tier (3★, 4★, or 5★) and travel dates.
                  </p>
                )}
              </div>
            )}

            {/* INCLUSIONS */}
            {activeTab === "inclusions" && (
              <div className="jt-card p-6">
                <h2 className="jt-h3 mb-4">Package Inclusions</h2>
                <ul className="space-y-3">
                  {(pkg.inclusions || []).map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 text-[#102A43]">
                      <Check className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* EXCLUSIONS */}
            {activeTab === "exclusions" && (
              <div className="jt-card p-6">
                <h2 className="jt-h3 mb-4">Package Exclusions</h2>
                <ul className="space-y-3">
                  {(pkg.exclusions || []).map((exc) => (
                    <li key={exc} className="flex items-start gap-2.5 text-[#475569]">
                      <X className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* DEPARTURE DATES */}
            {activeTab === "departures" && (
              <div className="jt-card p-6 space-y-4">
                <h2 className="jt-h3">Available Departure Dates</h2>
                {pkg.departures && pkg.departures.length > 0 ? (
                  <div className="space-y-3">
                    {pkg.departures.map((d) => (
                      <div key={d.id} className="p-4 rounded-xl border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="font-bold text-[#102A43]">
                            {new Date(d.departure_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} –{" "}
                            {new Date(d.return_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </div>
                          <div className="text-xs text-[#64748B] mt-0.5">
                            {d.departure_airport} • {d.available_seats} seats available • Deposit {formatINR(d.booking_deposit)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-lg text-[#102A43]">{formatINR(d.adult_price)}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setDepartureId(d.id);
                              setTravelDate(d.departure_date.slice(0, 10));
                              document.getElementById("book-sidebar")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="jt-btn-primary !h-10 !px-4 text-sm"
                          >
                            Select Date
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#475569]">
                    This is a flexible private holiday package. Choose your preferred travel date in the booking panel to calculate pricing or request customisation.
                  </p>
                )}
              </div>
            )}

            {/* POLICIES */}
            {activeTab === "policies" && (
              <div className="jt-card p-6 space-y-4 text-sm text-[#475569]">
                <h2 className="jt-h3">Booking, Deposit & Cancellation Policies</h2>
                <p><strong>Initial Deposit:</strong> {pkg.policies?.deposit || "₹25,000 per person non-refundable booking deposit required to confirm."}</p>
                <p><strong>Cancellation Charges:</strong> {pkg.policies?.cancellation}</p>
                <p><strong>Visa Policy:</strong> {pkg.policies?.visa || "Travelers are responsible for valid passports and visas. Once approved, bookings are non-cancellable."}</p>
                <Link href="/charges-cancellation-policy" className="inline-block font-semibold text-[#167BB8] hover:underline">
                  Read Full Charges & Cancellation Policy →
                </Link>
              </div>
            )}

            {/* FAQS */}
            {activeTab === "faqs" && (
              <div className="jt-card p-6 space-y-4">
                <h2 className="jt-h3">Frequently Asked Questions</h2>
                {(pkg.faqs && pkg.faqs.length > 0
                  ? pkg.faqs
                  : [
                      { q: "Is this package customisable?", a: "Yes, hotel tier, room occupancy, departure city, and extensions can be tailored by our travel experts." },
                      { q: "Are prices guaranteed immediately?", a: "Confirmed Fixed Group Departures carry instant verified pricing; private land packages show estimated quotations subject to supplier confirmation." },
                    ]
                ).map((f) => (
                  <div key={f.q} className="pb-4 border-b border-[#E2E8F0] last:border-b-0 last:pb-0">
                    <div className="font-bold text-[#102A43] mb-1">{f.q}</div>
                    <p className="text-sm text-[#475569]">{f.a}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right 32% Sticky Booking Sidebar */}
          <aside id="book-sidebar" className="w-full lg:w-[32%] jt-card p-6 sticky top-24 md:top-[140px] space-y-4">
            <div className="pb-4 border-b border-[#E2E8F0]">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                {calc?.is_estimated ? "Estimated Starting Price" : "Confirmed Group Price"}
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="jt-price">
                  {displayBase > 0 ? formatINR(displayBase) : "Custom Quote"}
                </span>
                {displayBase > 0 && <span className="text-sm text-[#64748B]">/ person</span>}
              </div>
              {calc && !calc.is_custom_quote_only && (
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded bg-[#F5F8FC] text-[#103354]">
                  <Info className="w-3.5 h-3.5 text-[#167BB8]" />
                  {calc.pricing_label}
                </div>
              )}
            </div>

            {/* Departure Selector (if departures exist) */}
            {pkg.departures && pkg.departures.length > 0 ? (
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Group Departure Date</label>
                <select
                  value={departureId || ""}
                  onChange={(e) => {
                    const id = e.target.value ? Number(e.target.value) : null;
                    setDepartureId(id);
                    const found = pkg.departures?.find((d) => d.id === id);
                    if (found) setTravelDate(found.departure_date.slice(0, 10));
                  }}
                  className="jt-input !h-11 text-sm"
                >
                  {pkg.departures.map((d) => (
                    <option key={d.id} value={d.id}>
                      {new Date(d.departure_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} ({d.available_seats} seats left)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-[#102A43] mb-1">Preferred Travel Date</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#167BB8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="jt-input !h-11 !pl-9 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Departure City</label>
                <select value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} className="jt-input !h-11 text-sm">
                  {(pkg.departure_cities && pkg.departure_cities.length > 0 ? pkg.departure_cities : ["Bengaluru", "Mumbai", "Delhi"]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Hotel Category</label>
                <select value={hotelTier} onChange={(e) => setHotelTier(e.target.value)} className="jt-input !h-11 text-sm">
                  <option value="3-star">3-Star</option>
                  <option value="4-star">4-Star</option>
                  <option value="5-star">5-Star</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">Room Selection</label>
              <select value={roomSelection} onChange={(e) => setRoomSelection(e.target.value)} className="jt-input !h-11 text-sm">
                <option value="Twin Sharing">Twin Sharing</option>
                <option value="Triple Sharing">Triple Sharing</option>
                <option value="Single Occupancy">Single Occupancy (+Supplement)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Adults (12+ yrs)</label>
                <input type="number" min={1} max={20} value={adults} onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))} className="jt-input !h-11 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Children (&lt;12 yrs)</label>
                <input type="number" min={0} max={10} value={childrenCount} onChange={(e) => setChildrenCount(Math.max(0, Number(e.target.value)))} className="jt-input !h-11 text-sm" />
              </div>
            </div>

            {/* Individual Child Ages — distinct pricing tiers */}
            {childrenCount > 0 && (
              <div className="p-3 rounded-lg bg-[#F5F8FC] border border-[#E2E8F0] space-y-2">
                <div className="text-xs font-semibold text-[#102A43]">
                  Child Ages (Pricing differs by age: &lt;2 Infant, 2–5 No Bed, 6–11 With Bed)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {childAges.map((age, idx) => (
                    <select
                      key={idx}
                      aria-label={`Child ${idx + 1} age`}
                      value={age}
                      onChange={(e) => {
                        const next = [...childAges];
                        next[idx] = Number(e.target.value);
                        setChildAges(next);
                      }}
                      className="jt-input !h-9 !px-2 text-xs"
                    >
                      {Array.from({ length: 12 }, (_, a) => (
                        <option key={a} value={a}>
                          Ch {idx + 1}: {a} yr{a === 1 ? "" : "s"}
                        </option>
                      ))}
                    </select>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Add-ons */}
            {addOns.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#102A43]">Optional Add-ons</div>
                {addOns.map((ao) => (
                  <label key={ao.id} className="flex items-center justify-between text-xs p-2 rounded border border-[#E2E8F0] cursor-pointer hover:bg-[#F5F8FC]">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedAddOns.includes(ao.id)}
                        onChange={(e) =>
                          setSelectedAddOns((prev) =>
                            e.target.checked ? [...prev, ao.id] : prev.filter((id) => id !== ao.id)
                          )
                        }
                      />
                      <span className="font-medium text-[#102A43]">{ao.name}</span>
                    </span>
                    <span className="font-semibold text-[#167BB8]">{formatINR(ao.price)}</span>
                  </label>
                ))}
              </div>
            )}

            {/* Coupon Code */}
            <div>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Promo / Coupon code (optional)"
                className="jt-input !h-10 text-sm"
              />
            </div>

            {/* Live Breakdown */}
            {calc && !calc.is_custom_quote_only && (
              <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] space-y-2 text-xs">
                {calc.line_items.map((li) => (
                  <div key={li.label} className="flex justify-between text-[#475569]">
                    <span>{li.label}</span>
                    <span className="font-semibold text-[#102A43]">{formatINR(li.amount)}</span>
                  </div>
                ))}
                {calc.discount_amount > 0 && (
                  <div className="flex justify-between text-[#15803D] font-semibold">
                    <span>Coupon Discount</span>
                    <span>- {formatINR(calc.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#475569]">
                  <span>Applicable Taxes (GST & TCS)</span>
                  <span className="font-semibold text-[#102A43]">{formatINR(calc.tax_amount)}</span>
                </div>
                <div className="pt-2 border-t border-[#CBD5E1] flex justify-between items-baseline">
                  <span className="font-bold text-sm text-[#102A43]">
                    {calc.is_estimated ? "Estimated Total" : "Total Payable"}
                  </span>
                  <span className="text-xl font-extrabold text-[#103354]">
                    {calcLoading ? "..." : formatINR(calc.total_amount)}
                  </span>
                </div>
                <div className="flex justify-between text-[#167BB8] font-semibold">
                  <span>Booking Deposit Required</span>
                  <span>{formatINR(calc.deposit_amount)}</span>
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button type="button" onClick={handleProceedToBook} className="jt-btn-primary w-full">
                {pkg.booking_mode === "instant" || departureId
                  ? "Book Now"
                  : pkg.booking_mode === "custom"
                  ? "Request Custom Quote"
                  : "Request to Book"}
              </button>
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="jt-btn-secondary w-full !h-11 text-sm"
              >
                Request Customisation
              </button>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`${API_BASE}/packages/${pkg.slug}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("itinerary_download", { package_id: pkg.id })}
                  className="jt-btn-secondary !h-10 !px-2 text-xs"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </a>
                <a
                  href={whatsappLink(`Hi Just Travel, I'm interested in ${pkg.title} for ${adults} adults.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { package_id: pkg.id })}
                  className="jt-btn-secondary !h-10 !px-2 text-xs !border-[#15803D] !text-[#15803D]"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Expert
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Packages */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E2E8F0]">
            <h2 className="jt-section-h2 mb-6">Similar Holidays You May Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <PackageCard key={r.id} pkg={r} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Pricing & Book Now Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-3 lg:hidden shadow-lg">
        <div>
          <div className="text-[11px] font-semibold text-[#64748B]">
            {calc?.is_estimated ? "Est. Total" : "Total"}
          </div>
          <div className="text-lg font-extrabold text-[#102A43]">
            {calc && calc.total_amount > 0 ? formatINR(calc.total_amount) : displayBase > 0 ? formatINR(displayBase) : "Custom Quote"}
          </div>
        </div>
        <button type="button" onClick={handleProceedToBook} className="jt-btn-primary !h-11 !px-5 text-sm">
          Book Now
        </button>
      </div>

      {/* Image Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-[#102A43] flex items-center justify-center"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>
          <img src={lightboxImg} alt={pkg.title} className="max-h-[88vh] max-w-full rounded-xl object-contain" />
        </div>
      )}

      <EnquiryModal open={enquiryOpen} onClose={() => setEnquiryOpen(false)} pkg={pkg} />
    </div>
  );
}
