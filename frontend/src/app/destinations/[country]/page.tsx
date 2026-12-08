import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Destination } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DestinationLandingView from "@/components/DestinationLandingView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  try {
    const { destination } = await apiFetch<{ destination: Destination }>(`/destinations/${country}`);
    return {
      title: destination.seo_title || `${destination.name} Holiday Packages`,
      description: destination.seo_description || destination.overview,
    };
  } catch {
    return { title: "Destination Not Found" };
  }
}

export default async function DestinationCountryPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  let data: { destination: Destination };
  let allDests: { destinations: Destination[] };
  try {
    [data, allDests] = await Promise.all([
      apiFetch<{ destination: Destination }>(`/destinations/${country}`),
      apiFetch<{ destinations: Destination[] }>("/destinations"),
    ]);
  } catch {
    notFound();
  }

  return (
    <>
      <SiteHeader destinations={allDests.destinations} />
      <main className="flex-1 bg-white">
        <DestinationLandingView destination={data.destination} />
      </main>
      <SiteFooter />
    </>
  );
}
