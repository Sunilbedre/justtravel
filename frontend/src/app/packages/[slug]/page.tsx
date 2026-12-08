import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { AddOn, Destination, TravelPackage } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PackageDetailClient from "@/components/PackageDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await apiFetch<{ package: TravelPackage }>(`/packages/${slug}`);
    return {
      title: res.package.title,
      description: res.package.summary,
      openGraph: {
        title: res.package.title,
        description: res.package.summary,
        images: res.package.hero_image ? [res.package.hero_image] : undefined,
      },
    };
  } catch {
    return { title: "Package Not Found" };
  }
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let pkgRes: { package: TravelPackage; add_ons: AddOn[]; related_packages: TravelPackage[] };
  let destRes: { destinations: Destination[] };

  try {
    [pkgRes, destRes] = await Promise.all([
      apiFetch<{ package: TravelPackage; add_ons: AddOn[]; related_packages: TravelPackage[] }>(`/packages/${slug}`),
      apiFetch<{ destinations: Destination[] }>("/destinations"),
    ]);
  } catch {
    notFound();
  }

  const p = pkgRes.package;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: p.title,
    description: p.summary,
    touristType: p.tour_type === "group" ? "Group Tour" : "Private Holiday",
    itinerary: (p.itineraries || []).map((day) => ({
      "@type": "TouristAttraction",
      name: `Day ${day.day_number}: ${day.title}`,
      description: day.description,
    })),
    ...(p.base_price_per_person > 0
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: p.offer_price_per_person || p.base_price_per_person,
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };

  return (
    <>
      <SiteHeader destinations={destRes.destinations} />
      <main className="flex-1 bg-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Suspense fallback={<div className="jt-container py-12">Loading package...</div>}>
          <PackageDetailClient
            pkg={p}
            addOns={pkgRes.add_ons}
            related={pkgRes.related_packages}
          />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
