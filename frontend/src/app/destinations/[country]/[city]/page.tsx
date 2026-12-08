import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { City, Destination } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DestinationLandingView from "@/components/DestinationLandingView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; city: string }>;
}): Promise<Metadata> {
  const { country, city } = await params;
  try {
    const res = await apiFetch<{ destination: Destination; city: City }>(`/destinations/${country}/${city}`);
    return {
      title: `${res.city.name}, ${res.destination.name} Holiday Packages`,
      description: res.city.overview || res.destination.overview,
    };
  } catch {
    return { title: "City Guide" };
  }
}

export default async function DestinationCityPage({
  params,
}: {
  params: Promise<{ country: string; city: string }>;
}) {
  const { country, city } = await params;
  let data: { destination: Destination; city: City };
  let allDests: { destinations: Destination[] };
  try {
    [data, allDests] = await Promise.all([
      apiFetch<{ destination: Destination; city: City }>(`/destinations/${country}/${city}`),
      apiFetch<{ destinations: Destination[] }>("/destinations"),
    ]);
  } catch {
    notFound();
  }

  return (
    <>
      <SiteHeader destinations={allDests.destinations} />
      <main className="flex-1 bg-white">
        <DestinationLandingView destination={data.destination} city={data.city} />
      </main>
      <SiteFooter />
    </>
  );
}
