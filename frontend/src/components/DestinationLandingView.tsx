import React from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Calendar,
  FileCheck2,
  Coins,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import type { City, Destination } from "@/lib/types";
import PackageCard from "./PackageCard";

interface DestinationLandingViewProps {
  destination: Destination;
  city?: City | null;
}

export default function DestinationLandingView({
  destination,
  city,
}: DestinationLandingViewProps) {
  const title = city ? `${city.name}, ${destination.name}` : destination.name;
  const heroImage = city?.hero_image || destination.hero_image || "/media/destinations/vietnam-halong.avif";
  const packages = destination.packages || [];
  const cities = destination.cities || [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: title,
    description: city?.overview || destination.overview,
    url: city
      ? `https://just-travel.in/destinations/${destination.slug}/${city.slug}`
      : `https://just-travel.in/destinations/${destination.slug}`,
    touristType: ["Couples", "Families", "Group Travellers"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Premium Destination Hero */}
      <section className="relative bg-[#103354] text-white">
        <div className="relative h-[380px] lg:h-[440px] overflow-hidden">
          <img
            src={heroImage}
            alt={title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#103354]/95 via-[#103354]/55 to-[#103354]/30" />
          <div className="absolute inset-0 flex items-end">
            <div className="jt-container pb-10 lg:pb-12 w-full">
              <nav aria-label="Breadcrumb" className="text-sm text-white/80 mb-3 flex flex-wrap items-center gap-2">
                <Link href="/" className="hover:text-white">Home</Link>
                <span>/</span>
                <Link href="/destinations" className="hover:text-white">Destinations</Link>
                <span>/</span>
                {city ? (
                  <>
                    <Link href={`/destinations/${destination.slug}`} className="hover:text-white">
                      {destination.name}
                    </Link>
                    <span>/</span>
                    <span className="text-[#F4B544] font-semibold">{city.name}</span>
                  </>
                ) : (
                  <span className="text-[#F4B544] font-semibold">{destination.name}</span>
                )}
              </nav>
              <h1 className="jt-inner-h1 !text-white mb-2">
                {city ? `${city.name} Travel & Holiday Packages` : `${destination.name} Holiday Packages`}
              </h1>
              <p className="text-lg text-white/90 max-w-2xl">
                {city?.overview || destination.tagline || destination.overview}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Facts Strip */}
      <section className="bg-[#F5F8FC] border-b border-[#E2E8F0] py-6">
        <div className="jt-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#167BB8] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#64748B] uppercase">Recommended Duration</div>
              <div className="font-bold text-[#102A43] text-sm mt-0.5">
                {city?.recommended_duration || destination.recommended_duration || "4 to 7 Nights"}
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] flex items-start gap-3">
            <Calendar className="w-5 h-5 text-[#167BB8] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#64748B] uppercase">Best Time to Visit</div>
              <div className="font-bold text-[#102A43] text-sm mt-0.5">
                {destination.best_time_to_visit?.[0]?.season || "Seasonal / Year-round"}
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] flex items-start gap-3">
            <FileCheck2 className="w-5 h-5 text-[#167BB8] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#64748B] uppercase">Visa Overview</div>
              <div className="font-semibold text-[#102A43] text-xs mt-0.5 line-clamp-2">
                {destination.visa_info || "Visa assistance available"}
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] flex items-start gap-3">
            <Coins className="w-5 h-5 text-[#167BB8] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#64748B] uppercase">Currency & Language</div>
              <div className="font-semibold text-[#102A43] text-xs mt-0.5">
                {destination.currency_language || "Local Currency"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Available Holiday Packages */}
      <section className="jt-section bg-white">
        <div className="jt-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="jt-section-h2 mb-2">Available {destination.name} Holiday Packages</h2>
              <p className="text-[#475569] text-[17px]">
                {packages.length} verified package{packages.length === 1 ? "" : "s"} available — ready to book or customise around your dates.
              </p>
            </div>
            <Link href={`/plan-my-trip?destination=${encodeURIComponent(destination.name)}`} className="jt-btn-primary shrink-0">
              Customise a {destination.name} Trip <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {packages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <div className="jt-card p-8 text-center">
              <p className="text-[#475569] mb-4">All {title} holidays are crafted custom to your dates and hotel preferences.</p>
              <Link href={`/plan-my-trip?destination=${encodeURIComponent(destination.name)}`} className="jt-btn-primary">
                Request Custom Quote
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Overview, Attractions, Things to Do & Visa Details */}
      <section className="jt-section bg-[#F5F8FC] border-y border-[#E2E8F0]">
        <div className="jt-container grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="jt-card p-6 lg:p-8">
              <h2 className="jt-h3 mb-3">About {title}</h2>
              <p className="text-[#475569] leading-relaxed mb-4">{destination.overview}</p>
              {destination.description && (
                <p className="text-[#475569] leading-relaxed">{destination.description}</p>
              )}
            </div>

            {destination.top_attractions && destination.top_attractions.length > 0 && (
              <div className="jt-card p-6 lg:p-8">
                <h2 className="jt-h3 mb-4">Top Attractions & Experiences</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {destination.top_attractions.map((attr) => (
                    <div key={attr} className="flex items-start gap-2.5 text-[15px] text-[#102A43]">
                      <CheckCircle2 className="w-4 h-4 text-[#167BB8] shrink-0 mt-1" />
                      <span>{attr}</span>
                    </div>
                  ))}
                </div>
                {destination.things_to_do && destination.things_to_do.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                    <h3 className="text-base font-bold text-[#102A43] mb-3">Things To Do</h3>
                    <ul className="space-y-2 text-sm text-[#475569]">
                      {destination.things_to_do.map((t) => (
                        <li key={t} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A6AC]" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Gallery */}
            {destination.gallery && destination.gallery.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {destination.gallery.map((img, i) => (
                  <img
                    key={img + i}
                    src={img}
                    alt={`${destination.name} gallery ${i + 1}`}
                    className="w-full h-48 object-cover rounded-xl border border-[#E2E8F0]"
                    loading="lazy"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Popular Cities */}
            {cities.length > 0 && (
              <div className="jt-card p-6">
                <h3 className="text-lg font-bold text-[#102A43] mb-4">Popular Cities in {destination.name}</h3>
                <div className="space-y-3">
                  {cities.map((c) => (
                    <Link
                      key={c.id}
                      href={`/destinations/${destination.slug}/${c.slug}`}
                      className={`block p-3.5 rounded-lg border transition-colors ${
                        city?.id === c.id
                          ? "border-[#167BB8] bg-[#F5F8FC]"
                          : "border-[#E2E8F0] hover:border-[#167BB8]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-[#102A43] text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#167BB8]" />
                          {c.name}
                        </span>
                        <span className="text-xs text-[#64748B]">{c.recommended_duration}</span>
                      </div>
                      <p className="text-xs text-[#475569] mt-1 line-clamp-2">{c.overview}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Best Time Breakdown */}
            {destination.best_time_to_visit && destination.best_time_to_visit.length > 0 && (
              <div className="jt-card p-6">
                <h3 className="text-lg font-bold text-[#102A43] mb-3">Best Time to Visit</h3>
                <div className="space-y-3">
                  {destination.best_time_to_visit.map((b) => (
                    <div key={b.season} className="pb-3 border-b border-[#E2E8F0] last:border-b-0 last:pb-0">
                      <div className="font-semibold text-sm text-[#103354]">{b.season}</div>
                      <p className="text-xs text-[#475569] mt-0.5">{b.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Holiday Enquiry Box */}
            <div className="rounded-xl bg-[#103354] text-white p-6">
              <h3 className="text-lg font-bold !text-white mb-2">Ready for {title}?</h3>
              <p className="text-sm text-white/85 mb-4">
                Tell us your preferred travel dates and let our travel experts design a personalised {destination.name} itinerary.
              </p>
              <Link
                href={`/plan-my-trip?destination=${encodeURIComponent(destination.name)}`}
                className="jt-btn-primary !bg-[#F4B544] !text-[#102A43] w-full"
              >
                Plan My {destination.name} Trip
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Destination FAQs & Related Guides */}
      {((destination.faqs && destination.faqs.length > 0) || (destination.guides && destination.guides.length > 0)) && (
        <section className="jt-section bg-white">
          <div className="jt-container grid grid-cols-1 lg:grid-cols-2 gap-10">
            {destination.faqs && destination.faqs.length > 0 && (
              <div>
                <h2 className="jt-h3 mb-4">{destination.name} Travel FAQs</h2>
                <div className="space-y-3">
                  {destination.faqs.map((faq) => (
                    <div key={faq.q} className="jt-card p-5">
                      <h3 className="font-bold text-[#102A43] text-[15px] mb-1.5">{faq.q}</h3>
                      <p className="text-sm text-[#475569]">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {destination.guides && destination.guides.length > 0 && (
              <div>
                <h2 className="jt-h3 mb-4">Related Travel Guides</h2>
                <div className="space-y-3">
                  {destination.guides.map((g) => (
                    <Link key={g.id} href={`/guides/${g.slug}`} className="block jt-card p-5 hover:border-[#167BB8] transition-colors">
                      <div className="font-bold text-[#102A43] mb-1">{g.title}</div>
                      <p className="text-sm text-[#475569] line-clamp-2">{g.excerpt}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
