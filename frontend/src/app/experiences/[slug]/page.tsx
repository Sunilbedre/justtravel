import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Destination, PackageCategory, TravelPackage } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PackageCard from "@/components/PackageCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const home = await apiFetch<{ experiences: PackageCategory[] }>("/homepage");
  const cat = home.experiences.find((e) => e.slug === slug);
  if (!cat) return { title: "Experience Not Found" };
  return {
    title: `${cat.name} | Holiday Packages`,
    description: cat.description,
  };
}

export default async function ExperienceLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [home, listing] = await Promise.all([
    apiFetch<{ destinations: Destination[]; experiences: PackageCategory[] }>("/homepage"),
    apiFetch<{ packages: TravelPackage[] }>(`/packages?experience=${encodeURIComponent(slug)}`),
  ]);

  const cat = home.experiences.find((e) => e.slug === slug);
  if (!cat) notFound();

  return (
    <>
      <SiteHeader destinations={home.destinations} />
      <main className="flex-1 bg-white">
        <section className="relative bg-[#103354] text-white h-[320px] flex items-end overflow-hidden">
          <img
            src={cat.image_url || "/media/services/honeymoon.jpg"}
            alt={cat.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#103354]/95 via-[#103354]/60 to-[#103354]/30" />
          <div className="jt-container relative z-10 pb-10 w-full">
            <p className="text-xs uppercase tracking-widest text-[#F4B544] font-semibold mb-2">
              Travel by Experience
            </p>
            <h1 className="jt-inner-h1 !text-white mb-2">{cat.name}</h1>
            <p className="text-lg text-white/90 max-w-2xl">{cat.description}</p>
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC]">
          <div className="jt-container">
            {listing.packages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listing.packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            ) : (
              <div className="jt-card p-10 text-center max-w-2xl mx-auto">
                <h2 className="jt-h3 mb-2">Custom {cat.name} Itineraries</h2>
                <p className="text-[#475569] mb-6">
                  Our specialists tailor {cat.name.toLowerCase()} around your dates, hotel tier, and group size.
                </p>
                <Link href="/plan-my-trip" className="jt-btn-primary">
                  Plan My {cat.name}
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
