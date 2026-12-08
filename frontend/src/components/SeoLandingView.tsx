import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Destination, TravelPackage } from "@/lib/types";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import PackageCard from "./PackageCard";

interface SeoLandingConfig {
  title: string;
  h1: string;
  intro: string;
  query: string;
  answerBlocks: Array<{ q: string; a: string }>;
  ctaHref: string;
  ctaLabel: string;
}

export default async function SeoLandingView({ config }: { config: SeoLandingConfig }) {
  const [pkgRes, destRes] = await Promise.all([
    apiFetch<{ packages: TravelPackage[] }>(`/packages?${config.query}`),
    apiFetch<{ destinations: Destination[] }>("/destinations"),
  ]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.answerBlocks.map((b) => ({
      "@type": "Question",
      name: b.q,
      acceptedAnswer: { "@type": "Answer", text: b.a },
    })),
  };

  return (
    <>
      <SiteHeader destinations={destRes.destinations} />
      <main className="flex-1 bg-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <section className="bg-[#103354] text-white py-14 lg:py-20">
          <div className="jt-container">
            <nav className="text-sm text-white/75 mb-3 flex gap-2">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <Link href="/holidays" className="hover:text-white">Holidays</Link>
            </nav>
            <h1 className="jt-inner-h1 !text-white mb-3">{config.h1}</h1>
            <p className="text-lg text-white/85 max-w-3xl mb-6">{config.intro}</p>
            <Link href={config.ctaHref} className="jt-btn-primary">
              {config.ctaLabel} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC]">
          <div className="jt-container">
            <h2 className="jt-section-h2 mb-6">Available Curated Packages</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pkgRes.packages.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </div>
        </section>

        <section className="jt-section bg-white">
          <div className="jt-container max-w-4xl space-y-5">
            <h2 className="jt-section-h2">Travel Planning Answers</h2>
            {config.answerBlocks.map((b) => (
              <div key={b.q} className="jt-card p-6">
                <h3 className="font-bold text-[#102A43] mb-2">{b.q}</h3>
                <p className="text-[#475569]">{b.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
