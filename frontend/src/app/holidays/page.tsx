import React, { Suspense } from "react";
import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import type { Destination, PackageCategory, TravelPackage } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import HolidayListingClient from "@/components/HolidayListingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Holiday Packages & Tour Search",
  description:
    "Search and filter international holiday packages, fixed group departures, honeymoon escapes, and luxury tours from Bengaluru and across India.",
};

export default async function HolidaysPage() {
  const [listing, home] = await Promise.all([
    apiFetch<{
      packages: TravelPackage[];
      meta: { current_page: number; last_page: number; per_page: number; total: number };
      facets: {
        destinations: Array<{ id: number; name: string; slug: string; country: string }>;
        experiences: Array<{ id: number; name: string; slug: string }>;
        departure_cities: string[];
      };
    }>("/packages"),
    apiFetch<{ destinations: Destination[]; experiences: PackageCategory[] }>("/homepage"),
  ]);

  return (
    <>
      <SiteHeader destinations={home.destinations} />
      <main className="flex-1 bg-[#F5F8FC]">
        <Suspense fallback={<div className="jt-container py-12">Loading holidays...</div>}>
          <HolidayListingClient
            initialData={listing}
            destinations={home.destinations}
            categories={home.experiences}
          />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
