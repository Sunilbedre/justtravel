import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Destination, ServiceItem, TravelPackage } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PackageCard from "@/components/PackageCard";
import QuickEnquiryBox from "@/components/QuickEnquiryBox";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await apiFetch<{ service: ServiceItem }>(`/services/${slug}`);
    return { title: res.service.title, description: res.service.short_description };
  } catch {
    return { title: "Service Not Found" };
  }
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: { service: ServiceItem; related_packages: TravelPackage[] };
  let destRes: { destinations: Destination[] };
  try {
    [data, destRes] = await Promise.all([
      apiFetch<{ service: ServiceItem; related_packages: TravelPackage[] }>(`/services/${slug}`),
      apiFetch<{ destinations: Destination[] }>("/destinations"),
    ]);
  } catch {
    notFound();
  }

  const s = data.service;

  return (
    <>
      <SiteHeader destinations={destRes.destinations} />
      <main className="flex-1 bg-white">
        <section className="relative bg-[#103354] text-white h-[320px] flex items-end overflow-hidden">
          <img src={s.image_url || "/media/brand/planner-couple.webp"} alt={s.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#103354]/95 via-[#103354]/65 to-[#103354]/30" />
          <div className="jt-container relative z-10 pb-10 w-full">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F4B544] mb-2">Just Travel Service</p>
            <h1 className="jt-inner-h1 !text-white mb-2">{s.title}</h1>
            <p className="text-lg text-white/90 max-w-2xl">{s.short_description}</p>
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC]">
          <div className="jt-container grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
              <div className="jt-card p-6 lg:p-8">
                <h2 className="jt-h3 mb-3">How We Assist You</h2>
                <p className="text-[#475569] leading-relaxed mb-5">{s.full_description}</p>
                {s.benefits && s.benefits.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#E2E8F0]">
                    {s.benefits.map((b) => (
                      <div key={b} className="flex items-center gap-2.5 text-sm font-semibold text-[#102A43]">
                        <CheckCircle2 className="w-4 h-4 text-[#167BB8] shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {data.related_packages.length > 0 && (
                <div>
                  <h2 className="jt-h3 mb-4">Related Holiday Packages</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {data.related_packages.slice(0, 2).map((p) => (
                      <PackageCard key={p.id} pkg={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <QuickEnquiryBox
              title={`Request ${s.title}`}
              subtitle="Assisted planning by a dedicated Bengaluru travel expert."
              enquiryType="service"
              defaultDestination={s.title}
            />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
