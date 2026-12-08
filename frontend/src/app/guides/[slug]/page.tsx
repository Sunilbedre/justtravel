import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Destination, Guide } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await apiFetch<{ guide: Guide }>(`/guides/${slug}`);
    return { title: res.guide.title, description: res.guide.excerpt };
  } catch {
    return { title: "Guide Not Found" };
  }
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: { guide: Guide; related_guides: Guide[] };
  let destRes: { destinations: Destination[] };
  try {
    [data, destRes] = await Promise.all([
      apiFetch<{ guide: Guide; related_guides: Guide[] }>(`/guides/${slug}`),
      apiFetch<{ destinations: Destination[] }>("/destinations"),
    ]);
  } catch {
    notFound();
  }

  const g = data.guide;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.excerpt,
    author: { "@type": "Organization", name: g.author_name || "Just Travel" },
    publisher: { "@type": "Organization", name: "Just Travel" },
    datePublished: g.published_at,
  };

  return (
    <>
      <SiteHeader destinations={destRes.destinations} />
      <main className="flex-1 bg-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <article className="jt-container py-12 max-w-4xl">
          <nav className="text-sm text-[#64748B] mb-4 flex gap-2">
            <Link href="/" className="hover:text-[#167BB8]">Home</Link>
            <span>/</span>
            <Link href="/guides" className="hover:text-[#167BB8]">Guides</Link>
          </nav>
          <span className="text-xs font-bold uppercase tracking-wider text-[#167BB8]">{g.category.replace("-", " ")}</span>
          <h1 className="jt-inner-h1 mt-2 mb-4">{g.title}</h1>
          <p className="text-sm text-[#64748B] mb-6">By {g.author_name}</p>

          {g.cover_image && (
            <img src={g.cover_image} alt={g.title} className="w-full h-72 sm:h-96 object-cover rounded-xl mb-8" />
          )}

          <div className="space-y-4 text-[#475569] text-[17px] leading-relaxed whitespace-pre-line">
            {g.content}
          </div>

          <div className="mt-10 p-6 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-[#102A43]">Ready to plan this journey?</h3>
              <p className="text-sm text-[#475569]">Speak with a Just Travel consultant for custom dates and pricing.</p>
            </div>
            <Link href="/plan-my-trip" className="jt-btn-primary shrink-0">Plan My Trip</Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
