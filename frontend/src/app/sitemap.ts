import type { MetadataRoute } from "next";
import { apiFetch, SITE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

interface SitemapPayload {
  destinations: Array<{ slug: string; updated_at: string }>;
  packages: Array<{ slug: string; updated_at: string }>;
  categories: Array<{ slug: string; updated_at: string }>;
  services: Array<{ slug: string; updated_at: string }>;
  guides: Array<{ slug: string; updated_at: string }>;
  seo_pages: Array<{ path: string; updated_at: string }>;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrls = [
    "",
    "/holidays",
    "/destinations",
    "/group-tours",
    "/plan-my-trip",
    "/services",
    "/corporate-travel",
    "/guides",
    "/about-us",
    "/why-us",
    "/contact-us",
    "/privacy-policy",
    "/terms-conditions",
    "/charges-cancellation-policy",
  ].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1.0 : 0.8 }));

  try {
    const data = await apiFetch<SitemapPayload>("/sitemap-data");
    return [
      ...staticUrls,
      ...data.destinations.map((d) => ({ url: `${SITE_URL}/destinations/${d.slug}`, lastModified: d.updated_at, priority: 0.85 })),
      ...data.packages.map((p) => ({ url: `${SITE_URL}/packages/${p.slug}`, lastModified: p.updated_at, priority: 0.9 })),
      ...data.categories.map((c) => ({ url: `${SITE_URL}/experiences/${c.slug}`, lastModified: c.updated_at, priority: 0.75 })),
      ...data.services.map((s) => ({ url: `${SITE_URL}/services/${s.slug}`, lastModified: s.updated_at, priority: 0.75 })),
      ...data.guides.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated_at, priority: 0.7 })),
      ...data.seo_pages.map((sp) => ({ url: `${SITE_URL}${sp.path}`, lastModified: sp.updated_at, priority: 0.8 })),
    ];
  } catch {
    return staticUrls;
  }
}
