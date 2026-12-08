"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Calendar,
  MapPin,
  BedDouble,
  Utensils,
  Camera,
  Bus,
  Plane,
  Users,
  Briefcase,
  Star,
  ArrowRight,
} from "lucide-react";
import type { TravelPackage } from "@/lib/types";
import { formatINR } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

interface PackageCardProps {
  pkg: TravelPackage;
  onEnquire?: (pkg: TravelPackage) => void;
}

/** First highlight that names an experience, skipping stay lengths, meal counts and flights. */
function featuredHighlight(highlights?: string[]) {
  return highlights?.find((h) => !/^\d|night|meal|flight|transfer/i.test(h));
}

const SECONDARY_BTN =
  "inline-flex items-center justify-center h-11 rounded-lg border border-[#B8C7D9] bg-white text-[14px] font-bold text-[#08233F] whitespace-nowrap hover:border-[#0A74BA] hover:text-[#0A74BA] transition-colors cursor-pointer";

export default function PackageCard({ pkg, onEnquire }: PackageCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("jt_wishlist") || "[]") as string[];
      setWishlisted(saved.includes(pkg.slug));
    } catch {
      // ignore
    }
  }, [pkg.slug]);

  const toggleWishlist = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("jt_wishlist") || "[]") as string[];
      const next = saved.includes(pkg.slug)
        ? saved.filter((s) => s !== pkg.slug)
        : [...saved, pkg.slug];
      localStorage.setItem("jt_wishlist", JSON.stringify(next));
      const nowSaved = next.includes(pkg.slug);
      setWishlisted(nowSaved);
      if (nowSaved) {
        trackEvent("wishlist_add", { package_id: pkg.id, package_slug: pkg.slug });
      }
    } catch {
      // ignore
    }
  };

  const displayPrice =
    pkg.offer_price_per_person && pkg.offer_price_per_person > 0
      ? pkg.offer_price_per_person
      : pkg.base_price_per_person;

  const inclusions = [
    pkg.includes_hotel && { label: "Stay", icon: BedDouble },
    pkg.includes_meals && { label: "Meals", icon: Utensils },
    pkg.includes_sightseeing && { label: "Tours", icon: Camera },
    pkg.includes_transfers && { label: "Transfers", icon: Bus },
  ].filter((item): item is { label: string; icon: typeof BedDouble } => Boolean(item));

  const highlight = pkg.includes_flights ? undefined : featuredHighlight(pkg.highlights);

  return (
    <article className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_10px_30px_-18px_rgba(8,35,63,0.35)] hover:shadow-[0_18px_40px_-18px_rgba(8,35,63,0.45)] hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col group">
      <div className="relative aspect-[2/1] overflow-hidden bg-[#F5F8FC]">
        <Link href={`/packages/${pkg.slug}`} className="block w-full h-full">
          <img
            src={pkg.hero_image || "/media/destinations/vietnam-halong.avif"}
            alt={pkg.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        <span
          className={`absolute top-3 left-4 h-8 px-3.5 rounded-full inline-flex items-center gap-1.5 text-[12px] font-bold shadow-md pointer-events-none ${
            pkg.is_group_tour
              ? "bg-[#05447E] text-white border border-white/40"
              : "bg-[#FFD978] text-[#08233F]"
          }`}
        >
          {pkg.is_group_tour ? <Users className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
          {pkg.is_group_tour ? "Group Tour" : "Holiday Package"}
        </span>

        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute top-2.5 right-3 w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-[#08233F] hover:text-[#DC2626] transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""}`} />
        </button>

        <span className="absolute bottom-3 left-4 h-8 px-3.5 rounded-full bg-white text-[#08233F] text-[12px] font-bold inline-flex items-center gap-1.5 shadow-md pointer-events-none">
          <Calendar className="w-4 h-4" />
          {pkg.duration_nights} Nights / {pkg.duration_days} Days
        </span>
      </div>

      <div className="flex-1 flex flex-col px-5 pt-3 pb-4">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#05579C] mb-1.5">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {pkg.cities_covered && pkg.cities_covered.length > 0
              ? pkg.cities_covered.join(" → ")
              : pkg.destination?.name || "Curated Holiday"}
          </span>
        </div>

        <Link href={`/packages/${pkg.slug}`}>
          <h3 className="text-[18px] font-extrabold leading-snug text-[#08233F] group-hover:text-[#0A74BA] transition-colors line-clamp-3">
            {pkg.title}
          </h3>
        </Link>

        <div className="mt-auto">
          {inclusions.length > 0 && (
            <ul className="flex divide-x divide-[#D5E0EC] mt-3">
              {inclusions.map((item) => (
                <li key={item.label} className="flex-1 flex flex-col items-center gap-0.5 text-[12px] font-semibold text-[#08233F]">
                  <item.icon className="w-5 h-5 text-[#0A74BA]" />
                  {item.label}
                </li>
              ))}
            </ul>
          )}

          {/* Fixed height keeps prices level across a row, with or without a badge. */}
          <div className="h-8 mt-3">
            {pkg.includes_flights ? (
              <span className="h-8 px-3 rounded-lg bg-[#E3F7EF] text-[#0F5C3F] text-[12px] font-bold inline-flex items-center gap-2">
                <Plane className="w-4 h-4" /> Flights Included
              </span>
            ) : highlight ? (
              <span className="h-8 max-w-full px-3 rounded-lg bg-[#FFF3DA] text-[#08233F] text-[12px] font-bold inline-flex items-center gap-2">
                <Star className="w-4 h-4 shrink-0 text-[#D99A1B]" />
                <span className="truncate" title={highlight}>{highlight}</span>
              </span>
            ) : null}
          </div>

          <div className="border-t border-[#E2E8F0] mt-3 pt-2.5 min-h-[78px]">
            <span className="text-[12px] font-medium text-[#475569] block">
              {displayPrice > 0 ? "Starting from" : "Tailor-made"}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-[24px] font-extrabold leading-tight text-[#08233F] tabular-nums">
                {displayPrice > 0 ? formatINR(displayPrice) : "Custom Quote"}
              </span>
              {displayPrice > 0 && <span className="text-[13px] font-medium text-[#475569]">/ person</span>}
            </div>
            {pkg.price_note && (
              <span className="text-[11px] font-medium text-[#475569] block">{pkg.price_note}</span>
            )}
          </div>

          <div className="grid grid-cols-[1.15fr_1fr] gap-3 mt-2">
            <Link
              href={`/packages/${pkg.slug}`}
              className="inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-[#0A74BA] text-white text-[14px] font-bold whitespace-nowrap hover:bg-[#05447E] transition-colors"
            >
              View Details <ArrowRight className="w-4 h-4" />
            </Link>
            {onEnquire ? (
              <button type="button" onClick={() => onEnquire(pkg)} className={SECONDARY_BTN}>
                Enquire Now
              </button>
            ) : (
              <Link href={`/packages/${pkg.slug}#book-sidebar`} className={SECONDARY_BTN}>
                Enquire Now
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
