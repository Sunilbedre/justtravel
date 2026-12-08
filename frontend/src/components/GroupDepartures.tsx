"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Bus,
  Calendar,
  CalendarDays,
  Camera,
  CheckCircle2,
  FileText,
  MapPin,
  Plane,
  Users,
  Utensils,
} from "lucide-react";
import type { Departure, TravelPackage } from "@/lib/types";
import { formatINR } from "@/lib/api";

interface GroupDeparturesProps {
  departures: Departure[];
  /** Full package records; the departure's own package only carries a few fields. */
  packages: TravelPackage[];
}

const LOW_SEATS = 5;

// Dates arrive as UTC midnight, so format them in UTC to keep the calendar day.
const formatDate = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Date(value).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });

const STATUS_BADGES: Record<Departure["status"], { label: string; className: string }> = {
  open: { label: "Confirmed Departure", className: "bg-[#12753F]" },
  confirmed: { label: "Confirmed Departure", className: "bg-[#12753F]" },
  limited: { label: "Filling Fast", className: "bg-[#B45309]" },
  upcoming: { label: "Upcoming Departure", className: "bg-[#0A74BA]" },
  sold_out: { label: "Sold Out", className: "bg-[#B91C1C]" },
  closed: { label: "Bookings Closed", className: "bg-[#475569]" },
  cancelled: { label: "Cancelled", className: "bg-[#475569]" },
};

/** Five months starting with the first departure, plus any later months that have one. */
function monthChoices(departures: Departure[]) {
  const booked = departures.map((d) => d.departure_date.slice(0, 7)).sort();
  if (booked.length === 0) return [];
  const [year, month] = booked[0].split("-").map(Number);
  const months = new Set(
    Array.from({ length: 5 }, (_, i) => new Date(Date.UTC(year, month - 1 + i, 1)).toISOString().slice(0, 7))
  );
  booked.forEach((m) => months.add(m));
  return Array.from(months).sort();
}

const chipClass = (active: boolean) =>
  `inline-flex items-center gap-2 h-11 px-5 rounded-xl text-[14px] font-bold border cursor-pointer whitespace-nowrap transition-colors ${
    active
      ? "bg-[#05447E] text-white border-[#05447E] shadow-md"
      : "bg-white text-[#08233F] border-[#D5E0EC] hover:border-[#0A74BA]"
  }`;

export default function GroupDepartures({ departures, packages }: GroupDeparturesProps) {
  const [selectedMonth, setSelectedMonth] = useState("all");
  const months = useMemo(() => monthChoices(departures), [departures]);

  const visible =
    selectedMonth === "all" ? departures : departures.filter((d) => d.departure_date.startsWith(selectedMonth));
  const monthLabel = (m: string) => formatDate(`${m}-01`, { month: "short", year: "numeric" });

  return (
    <section className="relative overflow-hidden bg-white py-12 lg:py-14">
      {/* Photo fading into the page behind the heading */}
      <div className="hidden lg:block absolute top-0 right-0 w-[52%] h-[300px] pointer-events-none">
        <img
          src="/media/brand/group-hikers.webp"
          alt=""
          loading="lazy"
          className="w-full h-full object-cover object-right-bottom [mask-image:linear-gradient(to_right,transparent,black_50%)]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
      </div>

      <div className="jt-container relative">
        <div className="max-w-[900px]">
          <p className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.14em] text-[#05579C] mb-3">
            <CalendarDays className="w-6 h-6 shrink-0" />
            Confirmed Departures from Bengaluru
          </p>
          <h2 className="jt-section-h2">Great Journeys. Even Better Company.</h2>
          <div className="w-20 h-1.5 rounded-full bg-[#FFC928] mt-3 mb-4" />
          <p className="max-w-[640px] lg:max-w-[560px] xl:max-w-[640px] text-[17px] leading-relaxed text-[#475569]">
            Discover new destinations with like-minded travellers. Our carefully organised group departures bring
            together exciting itineraries, comfortable stays and memorable shared experiences.
          </p>
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mt-6 mb-7">
          <div className="flex flex-wrap items-center gap-3">
            {months.length > 0 && (
              <>
                <span className="text-[15px] font-bold text-[#08233F] mr-1">Browse by Month:</span>
                <button
                  type="button"
                  aria-pressed={selectedMonth === "all"}
                  onClick={() => setSelectedMonth("all")}
                  className={chipClass(selectedMonth === "all")}
                >
                  <Calendar className="w-4 h-4" /> All Departures
                </button>
                {months.map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={selectedMonth === m}
                    onClick={() => setSelectedMonth(m)}
                    className={chipClass(selectedMonth === m)}
                  >
                    {monthLabel(m)}
                  </button>
                ))}
              </>
            )}
          </div>
          <Link
            href="/group-tours"
            className="self-start inline-flex items-center gap-3 h-12 px-6 rounded-xl bg-white border border-[#D5E0EC] shadow-md text-[14px] font-bold text-[#05447E] whitespace-nowrap hover:border-[#0A74BA] transition-colors"
          >
            View All Group Departures <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {visible.length === 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F5F8FC] p-8 text-center">
            <p className="text-[17px] font-bold text-[#08233F] mb-3">
              {selectedMonth === "all"
                ? "New group departures will be announced soon."
                : `No group departures scheduled for ${monthLabel(selectedMonth)} yet.`}
            </p>
            <Link
              href={selectedMonth === "all" ? "/plan-my-trip" : `/plan-my-trip?travel_month=${selectedMonth}`}
              className="jt-btn-primary"
            >
              Plan My Trip
            </Link>
          </div>
        )}

        <div className="space-y-6">
          {visible.map((dep) => {
            const pkg = packages.find((p) => p.id === dep.package_id) ?? dep.package;
            const seats = Math.max(0, dep.available_seats);
            const availablePct = dep.max_capacity > 0 ? Math.round((seats / dep.max_capacity) * 100) : 0;
            const soldOut = dep.status === "sold_out" || seats === 0;
            const low = !soldOut && seats <= LOW_SEATS;
            const badge = STATUS_BADGES[soldOut ? "sold_out" : dep.status];
            const inclusions = [
              pkg?.includes_hotel && { label: "Stay", icon: BedDouble },
              pkg?.includes_meals && { label: "Meals", icon: Utensils },
              pkg?.includes_sightseeing && { label: "Tours", icon: Camera },
              pkg?.includes_transfers && { label: "Transfers", icon: Bus },
            ].filter((item): item is { label: string; icon: typeof BedDouble } => Boolean(item));

            return (
              <article
                key={dep.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_10px_30px_-18px_rgba(8,35,63,0.35)] overflow-hidden grid grid-cols-1 lg:grid-cols-[30%_minmax(0,1fr)_250px] xl:grid-cols-[29%_minmax(0,1fr)_270px]"
              >
                <div className="relative min-h-[220px] lg:min-h-[265px] bg-[#103354]">
                  <img
                    src={pkg?.hero_image || "/media/destinations/vietnam-halong.avif"}
                    alt={pkg?.title || "Group departure"}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute top-5 left-5 w-[108px] rounded-xl overflow-hidden bg-white text-center shadow-lg">
                    <div className="bg-[#05579C] py-1.5 text-[13px] font-bold uppercase text-white">
                      {formatDate(dep.departure_date, { month: "short", year: "numeric" })}
                    </div>
                    <div className="pt-1.5 text-[32px] font-extrabold leading-none text-[#08233F]">
                      {formatDate(dep.departure_date, { day: "2-digit" })}
                    </div>
                    <div className="pb-2 pt-0.5 text-[13px] font-medium text-[#08233F]">Departure</div>
                  </div>
                  <span
                    className={`absolute bottom-5 left-5 h-9 px-4 rounded-full inline-flex items-center gap-2 text-[13px] font-bold text-white border border-white/40 shadow-md ${badge.className}`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> {badge.label}
                  </span>
                </div>

                <div className="p-5 xl:px-6 flex flex-col justify-center min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-bold uppercase text-[#05579C] mb-2">
                    <span className="inline-flex items-center gap-2">
                      <Users className="w-[18px] h-[18px]" /> {dep.departure_city} Departure
                    </span>
                    <span className="text-[#B8C7D9]">|</span>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="w-[18px] h-[18px]" /> {pkg?.duration_nights} Nights / {pkg?.duration_days} Days
                    </span>
                  </div>
                  <h3 className="text-[21px] font-extrabold leading-snug text-[#08233F] mb-2">{pkg?.title}</h3>
                  <p className="flex items-center gap-2.5 text-[14px] text-[#1E3A56] mb-1">
                    <Calendar className="w-[18px] h-[18px] shrink-0 text-[#0A74BA]" />
                    {formatDate(dep.departure_date, { day: "numeric", month: "short", year: "numeric" })} –{" "}
                    {formatDate(dep.return_date, { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                  {pkg?.cities_covered && pkg.cities_covered.length > 0 && (
                    <p className="flex items-start gap-2.5 text-[14px] text-[#1E3A56]">
                      <MapPin className="w-[18px] h-[18px] shrink-0 mt-px text-[#0A74BA]" />
                      {pkg.cities_covered.join(", ")}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {inclusions.map((item) => (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1.5 h-9 px-2 rounded-lg border border-[#DCE6F2] bg-[#F7FAFD] text-[13px] font-semibold text-[#08233F]"
                      >
                        <item.icon className="w-[18px] h-[18px] text-[#0A74BA]" /> {item.label}
                      </span>
                    ))}
                    {pkg?.includes_flights && (
                      <span className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#E3F7EF] text-[13px] font-bold text-[#0F5C3F]">
                        <Plane className="w-[18px] h-[18px]" /> Flights Included
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-3 text-[13px] font-bold mb-2">
                      <span className="inline-flex items-center gap-2 text-[#12753F]">
                        <Users className="w-[18px] h-[18px]" />
                        {seats} of {dep.max_capacity} seats available
                      </span>
                      <span className={low ? "text-[#C2570C]" : soldOut ? "text-[#B91C1C]" : "text-[#12753F]"}>
                        {soldOut
                          ? "Fully booked"
                          : low
                            ? `Only ${seats} ${seats === 1 ? "seat" : "seats"} left`
                            : `${100 - availablePct}% booked`}
                      </span>
                    </div>
                    {/* The bar shows the seats still open. */}
                    <div className="h-2.5 rounded-full bg-[#D9E2EC] overflow-hidden">
                      <div className="h-full rounded-full bg-[#12803F]" style={{ width: `${availablePct}%` }} />
                    </div>
                  </div>
                </div>

                <div className="p-5 xl:p-6 bg-[#F4F8FD] border-t lg:border-t-0 lg:border-l border-[#E2E8F0] flex flex-col justify-center">
                  <div className="text-[14px] font-medium text-[#1E3A56]">Price per person</div>
                  <div className="text-[32px] font-extrabold leading-tight text-[#08233F] tabular-nums">
                    {formatINR(dep.adult_price)}
                  </div>
                  <div className="text-[13px] font-medium text-[#1E3A56] mt-1 mb-5">
                    Booking Deposit: {formatINR(dep.booking_deposit)} / person
                  </div>
                  <Link
                    href={`/packages/${pkg?.slug || ""}?departure=${dep.id}#book-sidebar`}
                    className="inline-flex items-center justify-center gap-2.5 h-12 rounded-lg bg-[#0A74BA] text-white text-[15px] font-bold shadow-md hover:bg-[#05447E] transition-colors"
                  >
                    {soldOut ? "Join Waitlist" : "Book Your Seat"} <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    href={`/packages/${pkg?.slug || ""}`}
                    className="inline-flex items-center justify-center gap-2.5 h-12 mt-3 rounded-lg border border-[#B8C7D9] bg-white text-[14px] font-bold text-[#08233F] hover:border-[#0A74BA] hover:text-[#0A74BA] transition-colors"
                  >
                    <FileText className="w-5 h-5" /> View Itinerary
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
