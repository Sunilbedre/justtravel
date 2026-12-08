import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Destination, ServiceItem } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Travel Services | Customised Holidays, Visas, Cruises & Concierge",
  description:
    "Explore all 12 Just Travel services coordinated by one dedicated expert: customised packages, staycations, honeymoons, family holidays, corporate travel, cruises, visas, flights, insurance and 24/7 concierge.",
};

export default async function ServicesIndexPage() {
  const [svcRes, destRes] = await Promise.all([
    apiFetch<{ services: ServiceItem[] }>("/services"),
    apiFetch<{ destinations: Destination[] }>("/destinations"),
  ]);

  return (
    <>
      <SiteHeader destinations={destRes.destinations} />
      <main className="flex-1 bg-white">
        <section className="bg-[#103354] text-white py-14 lg:py-20">
          <div className="jt-container">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F4B544] mb-2">Our Services</p>
            <h1 className="jt-inner-h1 !text-white mb-3">
              Everything Your Journey Needs, Handled by One Team
            </h1>
            <p className="text-lg text-white/85 max-w-2xl">
              From the first idea to the journey home, we take care of every moving part — so your holiday is nothing but enjoyable.
            </p>
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC]">
          <div className="jt-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {svcRes.services.map((svc, idx) => (
              <Link
                key={svc.id}
                href={`/services/${svc.slug}`}
                className="group jt-card overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="h-48 overflow-hidden bg-white">
                  <img
                    src={svc.image_url || "/media/brand/planner-couple.webp"}
                    alt={svc.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#167BB8]">0{idx + 1}</span>
                    <h2 className="text-xl font-bold text-[#102A43] group-hover:text-[#167BB8] mt-1 mb-2">{svc.title}</h2>
                    <p className="text-sm text-[#475569]">{svc.short_description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] inline-flex items-center gap-1.5 text-sm font-semibold text-[#167BB8]">
                    Explore Service <ArrowRight className="w-4 h-4" />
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
