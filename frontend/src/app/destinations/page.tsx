import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { apiFetch, formatINR } from "@/lib/api";
import type { Destination } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Destinations | Curated International & Coastal Holidays",
  description:
    "Explore Vietnam, Thailand, Dubai, Malaysia, Sri Lanka, London, Europe, Iceland, Singapore and Maldives holiday destinations with Just Travel.",
};

export default async function DestinationsIndexPage() {
  const { destinations } = await apiFetch<{ destinations: Destination[] }>("/destinations");

  return (
    <>
      <SiteHeader destinations={destinations} />
      <main className="flex-1 bg-white">
        <section className="bg-[#103354] text-white py-14 lg:py-20">
          <div className="jt-container">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F4B544] mb-2">
              The World, Tailored to You
            </p>
            <h1 className="jt-inner-h1 !text-white mb-3">Where Will Your Next Story Begin?</h1>
            <p className="text-lg text-white/85 max-w-2xl">
              Handpicked escapes loved by our travellers — ready to book as curated packages or tailored entirely around your dates and preferences.
            </p>
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC]">
          <div className="jt-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <Link
                key={dest.id}
                href={`/destinations/${dest.slug}`}
                className="group jt-card overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="h-56 overflow-hidden">
                  <img
                    src={dest.card_image || dest.hero_image || "/media/destinations/vietnam-halong.avif"}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#167BB8]">
                      {dest.region || dest.country}
                    </span>
                    <h2 className="text-2xl font-bold text-[#102A43] group-hover:text-[#167BB8] mt-1 mb-2">
                      {dest.name}
                    </h2>
                    <p className="text-sm text-[#475569] line-clamp-3">{dest.overview}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#102A43]">
                      {dest.packages_count ?? 0} Packages{" "}
                      {dest.starting_price ? `• From ${formatINR(dest.starting_price)}` : ""}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#167BB8]" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
