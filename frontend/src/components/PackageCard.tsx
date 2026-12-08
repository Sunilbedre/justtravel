"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Clock,
  MapPin,
  BedDouble,
  Utensils,
  Camera,
  Bus,
  Plane,
  ArrowRight,
} from "lucide-react";
import type { TravelPackage } from "@/lib/types";
import { formatINR } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

interface PackageCardProps {
  pkg: TravelPackage;
  onEnquire?: (pkg: TravelPackage) => void;
}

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

  return (
    <article className="jt-card jt-card-interactive overflow-hidden flex flex-col justify-between group">
      <div>
        <div className="relative h-56 overflow-hidden bg-[#F5F8FC]">
          <Link href={`/packages/${pkg.slug}`} className="block w-full h-full">
            <img
              src={pkg.hero_image || "/media/destinations/vietnam-halong.avif"}
              alt={pkg.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#102A43]/70 to-transparent pointer-events-none" />
          </Link>

          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/95 border border-[#E2E8F0] shadow-sm flex items-center justify-center text-[#102A43] hover:text-[#DC2626] transition-colors cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${wishlisted ? "fill-[#DC2626] text-[#DC2626]" : ""}`} />
          </button>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-white/95 text-[#102A43] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
              <Clock className="w-3.5 h-3.5 text-[#167BB8]" />
              {pkg.duration_nights} Nights / {pkg.duration_days} Days
            </span>
            {pkg.is_group_tour && (
              <span className="px-2.5 py-1 rounded-full bg-[#16A6AC] text-white text-[11px] font-bold uppercase tracking-wide shadow-sm">
                Group Tour
              </span>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#167BB8] mb-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {pkg.cities_covered && pkg.cities_covered.length > 0
                ? pkg.cities_covered.join(" → ")
                : pkg.destination?.name || "Curated Holiday"}
            </span>
          </div>

          <Link href={`/packages/${pkg.slug}`}>
            <h3 className="text-[18px] lg:text-[20px] font-semibold leading-snug text-[#102A43] group-hover:text-[#167BB8] transition-colors line-clamp-2 min-h-[52px]">
              {pkg.title}
            </h3>
          </Link>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            {pkg.includes_hotel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F8FC] border border-[#E2E8F0] text-[12px] font-medium text-[#475569]">
                <BedDouble className="w-3.5 h-3.5 text-[#167BB8]" /> Stay
              </span>
            )}
            {pkg.includes_meals && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F8FC] border border-[#E2E8F0] text-[12px] font-medium text-[#475569]">
                <Utensils className="w-3.5 h-3.5 text-[#167BB8]" /> Meals
              </span>
            )}
            {pkg.includes_sightseeing && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F8FC] border border-[#E2E8F0] text-[12px] font-medium text-[#475569]">
                <Camera className="w-3.5 h-3.5 text-[#167BB8]" /> Tours
              </span>
            )}
            {pkg.includes_transfers && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F8FC] border border-[#E2E8F0] text-[12px] font-medium text-[#475569]">
                <Bus className="w-3.5 h-3.5 text-[#167BB8]" /> Transfers
              </span>
            )}
            {pkg.includes_flights && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#15803D]/10 border border-[#15803D]/20 text-[12px] font-semibold text-[#15803D]">
                <Plane className="w-3.5 h-3.5" /> Flights
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-[#E2E8F0] bg-[#F5F8FC]/70">
        <div className="flex items-end justify-between mb-4">
          <div>
            <span className="text-xs font-medium text-[#64748B] block">
              {displayPrice > 0 ? "Starting from" : "Tailor-made"}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="jt-price">
                {displayPrice > 0 ? formatINR(displayPrice) : "Custom Quote"}
              </span>
              {displayPrice > 0 && (
                <span className="text-[13px] font-medium text-[#64748B]">/ person</span>
              )}
            </div>
            {pkg.price_note && (
              <span className="text-[11px] font-medium text-[#64748B] block mt-0.5">{pkg.price_note}</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link href={`/packages/${pkg.slug}`} className="jt-btn-primary text-sm !h-11 !px-3">
            View Details <ArrowRight className="w-4 h-4" />
          </Link>
          {onEnquire ? (
            <button
              type="button"
              onClick={() => onEnquire(pkg)}
              className="jt-btn-secondary text-sm !h-11 !px-3"
            >
              Enquire Now
            </button>
          ) : (
            <Link href={`/packages/${pkg.slug}#book-sidebar`} className="jt-btn-secondary text-sm !h-11 !px-3">
              Enquire Now
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
