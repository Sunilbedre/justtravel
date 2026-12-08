import React from "react";
import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import type { Departure, Destination } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GroupToursClient from "@/components/GroupToursClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fixed Departure Group Tours from Bengaluru",
  description:
    "Browse upcoming confirmed group departures from Bengaluru with live seat availability, transparent pricing, and tour manager assistance.",
};

export default async function GroupToursPage() {
  const [depRes, destRes] = await Promise.all([
    apiFetch<{ departures: Departure[] }>("/departures"),
    apiFetch<{ destinations: Destination[] }>("/destinations"),
  ]);

  return (
    <>
      <SiteHeader destinations={destRes.destinations} />
      <main className="flex-1 bg-[#F5F8FC]">
        <section className="bg-[#103354] text-white py-12 lg:py-16">
          <div className="jt-container">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F4B544] mb-2">
              Fixed Departure Marketplace
            </p>
            <h1 className="jt-inner-h1 !text-white mb-2">Great Journeys. Even Better Company.</h1>
            <p className="text-lg text-white/85 max-w-2xl">
              Confirmed group departures from Bengaluru with live seat inventory, curated itineraries, and dedicated tour assistance.
            </p>
          </div>
        </section>
        <GroupToursClient initialDepartures={depRes.departures} />
      </main>
      <SiteFooter />
    </>
  );
}
