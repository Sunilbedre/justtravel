import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Destination, Guide } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Travel Inspiration, Destination Guides & Visa Tips",
  description:
    "Read destination guides, best-time-to-visit breakdowns, visa checklists, and holiday planning advice from Just Travel.",
};

export default async function GuidesIndexPage() {
  const [gRes, dRes] = await Promise.all([
    apiFetch<{ guides: Guide[] }>("/guides"),
    apiFetch<{ destinations: Destination[] }>("/destinations"),
  ]);

  return (
    <>
      <SiteHeader destinations={dRes.destinations} />
      <main className="flex-1 bg-[#F5F8FC]">
        <section className="bg-[#103354] text-white py-14">
          <div className="jt-container">
            <h1 className="jt-inner-h1 !text-white mb-2">Inspiration for Your Next Journey</h1>
            <p className="text-lg text-white/85 max-w-2xl">
              Practical destination guides, visa checklists, and best-time-to-visit insights prepared by our travel specialists.
            </p>
          </div>
        </section>

        <section className="jt-section">
          <div className="jt-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gRes.guides.map((g) => (
              <Link key={g.id} href={`/guides/${g.slug}`} className="group jt-card overflow-hidden flex flex-col">
                <div className="h-52 overflow-hidden">
                  <img src={g.cover_image || "/media/destinations/vietnam-halong.avif"} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase text-[#167BB8]">{g.category.replace("-", " ")}</span>
                    <h2 className="text-xl font-bold text-[#102A43] group-hover:text-[#167BB8] mt-1 mb-2">{g.title}</h2>
                    <p className="text-sm text-[#475569]">{g.excerpt}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#167BB8]">
                    Read Article <ArrowRight className="w-4 h-4" />
                  </span>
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
