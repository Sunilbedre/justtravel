"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  CheckCircle2,
  Building2,
  Briefcase,
  Check,
  X as XIcon,
} from "lucide-react";
import type {
  Coupon,
  Departure,
  Destination,
  Guide,
  PackageCategory,
  Review,
  TravelPackage,
} from "@/lib/types";
import { formatINR } from "@/lib/api";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import HolidaySearchPanel from "./HolidaySearchPanel";
import PackageCard from "./PackageCard";
import EnquiryModal from "./EnquiryModal";
import TrustStrip from "./TrustStrip";
import GroupDepartures from "./GroupDepartures";

interface HomepageClientProps {
  destinations: Destination[];
  packages: TravelPackage[];
  departures: Departure[];
  experiences: PackageCategory[];
  offers: Coupon[];
  reviews: Review[];
  guides: Guide[];
}

const DIFFERENTIATORS = [
  { title: "Truly Tailor-Made", desc: "Built from a blank page around your interests, your people and your budget." },
  { title: "Premium for Less", desc: "Exclusive rates mean genuinely luxurious holidays at prices that make sense." },
  { title: "Dedicated Travel Expert", desc: "One knowledgeable person owns your journey end to end. No call centres." },
  { title: "End-to-End Management", desc: "Stays, transfers, experiences, visas, flights, insurance — all handled." },
  { title: "24/7 Human Support", desc: "Real help, day or night, before and during your travels." },
  { title: "Handpicked Stays", desc: "Hotels we trust, vetted for quality, location and value." },
  { title: "Local Insight, Global Reach", desc: "Insider knowledge with the network to deliver it anywhere." },
  { title: "Honest Pricing", desc: "Clear quotes, no hidden charges, advice always in your interest." },
];

const HOME_FAQS = [
  {
    q: "How do I book a holiday with Just Travel?",
    a: "Choose any package or fixed group departure, calculate your personalised pricing by occupancy and traveller ages, and either complete instant checkout (for confirmed group departures) or submit a booking request for supplier confirmation.",
  },
  {
    q: "Can I customise an existing holiday package?",
    a: "Yes. Every private package can be tailored to your preferred travel dates, departure city, hotel tier (3★, 4★ or 5★), room configuration, and sightseeing pace. Click 'Plan My Trip' or 'Request Customisation' on any package.",
  },
  {
    q: "How do fixed departure group tours work?",
    a: "Our group tours depart on confirmed dates from Bengaluru with pre-planned itineraries, included sightseeing, and tour manager support. Live seat availability is tracked per departure, and seats are held temporarily during checkout to prevent overbooking.",
  },
  {
    q: "What is the booking deposit requirement?",
    a: "A non-refundable booking deposit of ₹25,000 per person is required to confirm any tour package, as outlined in our Charges & Cancellation Policy. Remaining balances are scheduled prior to departure.",
  },
  {
    q: "Do you assist with tourist visas and travel insurance?",
    a: "Yes. We provide complete visa document checklists, application guidance, and travel insurance options. Select packages such as our Vietnam Group Departure and 6N/7D Premium Escape include Vietnam e-Visa assistance or coverage.",
  },
  {
    q: "What payment methods are accepted?",
    a: "Payments are processed securely online via Razorpay supporting UPI, Credit & Debit Cards (Visa, Mastercard, RuPay), and NetBanking, alongside administrator-issued secure payment links.",
  },
  {
    q: "What is your cancellation and refund policy?",
    a: "Written cancellation requests incur slab-based charges: 90+ days before departure (25% of tour cost), 60–89 days (50% excluding the non-refundable ₹25,000 deposit), 45–59 days (75% excluding deposit), and under 45 days (100% / no refund). Once a visa is approved, bookings are non-cancellable and non-refundable.",
  },
];

export default function HomepageClient({
  destinations,
  packages,
  departures,
  experiences,
  offers,
  reviews,
  guides,
}: HomepageClientProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [enquiryPkg, setEnquiryPkg] = useState<TravelPackage | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const trendingDestinations = useMemo(() => {
    const priority = ["vietnam", "thailand", "dubai", "malaysia", "sri-lanka", "london", "europe"];
    return [...destinations]
      .sort((a, b) => {
        const ia = priority.indexOf(a.slug);
        const ib = priority.indexOf(b.slug);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return 0;
      })
      .slice(0, 7);
  }, [destinations]);

  const filteredPackages = useMemo(() => {
    const list = packages.filter((pkg) => {
      if (activeCategory === "all") return true;
      if (activeCategory === "international") return pkg.is_international;
      if (activeCategory === "domestic") return pkg.is_domestic;
      if (activeCategory === "honeymoon") return pkg.is_honeymoon;
      if (activeCategory === "family") return pkg.is_family;
      if (activeCategory === "luxury") return pkg.is_luxury;
      if (activeCategory === "group") return pkg.is_group_tour;
      return true;
    });
    return list.slice(0, 6);
  }, [packages, activeCategory]);

  return (
    <>
      <SiteHeader destinations={destinations} />

      <main className="flex-1 bg-white">
        {/* SECTION 1: Hero & search panel */}
        <section className="relative bg-[#F5F8FC]">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#06305A] via-[#0A416F] to-[#1B6C99]">
            <img
              src="/media/brand/hero-longtail.webp"
              alt="Longtail boat on a turquoise bay beneath limestone cliffs"
              fetchPriority="high"
              className="absolute inset-0 w-full h-full object-cover object-[65%_50%] lg:left-auto lg:w-[58%] lg:object-[50%_60%] lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
            />
            {/* Keeps the text readable where the photo sits behind it (phones and tablets). */}
            <div className="absolute inset-0 bg-[#06305A]/70 lg:hidden" />

            <div className="jt-container relative pt-10 pb-[100px] lg:pt-9 lg:pb-[92px]">
              <div className="max-w-[700px] text-white">
                <p className="inline-block px-5 py-2 mb-4 rounded-full border border-[#F4B544]/80 text-[11px] sm:text-[13px] font-bold tracking-[0.2em] text-[#F4B544]">
                  EXPLORE • EXPERIENCE • CHERISH
                </p>

                <h1 className="!text-white text-[38px] sm:text-5xl xl:text-[64px] font-extrabold leading-[1.1] tracking-tight mb-4">
                  Your Next Adventure
                  <br className="hidden sm:block" /> Starts Here.
                </h1>
                <p className="max-w-[540px] text-base sm:text-[17px] leading-relaxed text-white/95 mb-5">
                  Discover extraordinary destinations, handpicked stays and unforgettable experiences. From personalised holidays to exciting group adventures, we take care of every detail so you can simply enjoy the journey.
                </p>

                <div className="flex flex-wrap items-center gap-5 mb-5">
                  <Link href="/holidays" className="inline-flex items-center gap-2.5 h-[50px] px-8 rounded-lg bg-[#0A74BA] text-white font-bold hover:bg-[#075C94] transition-colors">
                    <Briefcase className="w-5 h-5" /> Explore Holidays <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link href="/plan-my-trip" className="inline-flex items-center h-[50px] px-8 rounded-lg bg-white text-[#08233F] font-bold hover:bg-[#F1F5F9] transition-colors">
                    Plan My Trip
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[14px] font-bold">
                  <span className="mr-1">Popular:</span>
                  {["Vietnam", "Thailand", "Dubai", "Europe", "Malaysia"].map((name) => (
                    <Link
                      key={name}
                      href={`/destinations/${name.toLowerCase()}`}
                      className="px-5 py-1.5 rounded-full border border-white/45 bg-[#06305A]/30 hover:bg-white/20 transition-colors"
                    >
                      {name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Search panel overlapping the hero */}
          <div className="jt-container relative z-20 -mt-[68px] pb-10">
            <HolidaySearchPanel destinations={destinations} />
          </div>
        </section>

        {/* SECTION 2: Trust & Benefits Strip */}
        <section className="bg-[#F5F8FC] pb-12 pt-2">
          <div className="jt-container">
            <TrustStrip />
          </div>
        </section>

        {/* SECTION 3: Trending Destinations — Editorial Bento Showcase */}
        <section className="jt-section bg-white">
          <div className="jt-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#167BB8] mb-2">
                  Curated Destinations
                </p>
                <h2 className="jt-section-h2 mb-2">Where Would You Like to Go?</h2>
                <p className="text-[18px] text-[#475569]">
                  Explore remarkable destinations and discover experiences worth travelling for.
                </p>
              </div>
              <Link href="/destinations" className="jt-btn-secondary shrink-0">
                Explore All Destinations <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Mobile: Swipeable Cards | Desktop: Asymmetric Editorial Bento */}
            <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[235px] gap-5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory md:overflow-visible">
              {trendingDestinations.map((dest, idx) => {
                const isLead = idx === 0;
                return (
                  <Link
                    key={dest.id}
                    href={`/destinations/${dest.slug}`}
                    className={`group relative min-w-[280px] h-[300px] md:h-auto md:min-w-0 snap-start rounded-xl overflow-hidden border border-[#E2E8F0] shadow-sm block ${
                      isLead ? "lg:col-span-2 lg:row-span-2 lg:h-full" : "lg:h-full"
                    }`}
                  >
                    <img
                      src={dest.card_image || dest.hero_image || "/media/destinations/vietnam-halong.avif"}
                      alt={dest.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#103354]/92 via-[#103354]/30 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/95 text-[#102A43] text-xs font-bold shadow-sm">
                        {dest.packages_count ?? 0} {(dest.packages_count ?? 0) === 1 ? "Package" : "Packages"}
                      </span>
                      {dest.starting_price && (
                        <span className="px-3 py-1 rounded-full bg-[#103354]/90 border border-white/20 text-white text-xs font-bold tabular-nums">
                          From {formatINR(dest.starting_price)}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-5 lg:p-6 text-white">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#F4B544] mb-1">
                        {dest.region || dest.country}
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h3 className={`${isLead ? "text-3xl" : "text-[22px]"} font-bold !text-white`}>
                            {dest.name}
                          </h3>
                          {isLead && dest.tagline && (
                            <p className="text-sm text-white/85 mt-1 max-w-md line-clamp-2">{dest.tagline}</p>
                          )}
                        </div>
                        <span className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-[#167BB8] flex items-center justify-center shrink-0 transition-colors">
                          <ArrowRight className="w-4 h-4 text-white" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: Bestselling Holiday Packages */}
        <section className="jt-section bg-[#F5F8FC] border-y border-[#E2E8F0]">
          <div className="jt-container">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#167BB8] mb-2">
                  Signature Itineraries
                </p>
                <h2 className="jt-section-h2 mb-2">Handpicked Holidays You&apos;ll Love</h2>
                <p className="text-[18px] text-[#475569] max-w-2xl">
                  Explore our carefully curated holiday packages, designed to bring together exceptional experiences, comfortable stays and incredible value.
                </p>
              </div>
              <Link href="/holidays" className="jt-btn-secondary shrink-0">
                Browse All {packages.length} Holidays <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2.5 mb-8">
              {[
                { id: "all", label: "All Holidays" },
                { id: "international", label: "International" },
                { id: "domestic", label: "Domestic" },
                { id: "honeymoon", label: "Honeymoon" },
                { id: "family", label: "Family" },
                { id: "luxury", label: "Luxury" },
                { id: "group", label: "Group Tours" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all cursor-pointer ${
                    activeCategory === cat.id
                      ? "bg-[#103354] text-white border-[#103354] shadow-sm"
                      : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#167BB8] hover:text-[#102A43]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {filteredPackages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    onEnquire={(p) => {
                      setEnquiryPkg(p);
                      setEnquiryOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center">
                <p className="text-lg font-semibold text-[#102A43] mb-2">
                  Custom domestic itineraries crafted on request.
                </p>
                <p className="text-[#475569] mb-5 max-w-lg mx-auto">
                  Our travel experts design bespoke Indian luxury staycations and family holidays tailored to your dates.
                </p>
                <Link href="/plan-my-trip" className="jt-btn-primary">
                  Request Custom Itinerary
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 5: Fixed Departure Group Tours */}
        <GroupDepartures departures={departures} packages={packages} />

        {/* SECTION 6: Travel by Experience */}
        <section className="jt-section bg-[#F5F8FC] border-y border-[#E2E8F0]">
          <div className="jt-container">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#167BB8] mb-2">
                Curated Travel Styles
              </p>
              <h2 className="jt-section-h2 mb-2">Every Traveller Has a Different Story.</h2>
              <p className="text-[18px] text-[#475569]">
                Whatever your idea of the perfect holiday, we&apos;ll help you create an experience that feels uniquely yours.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {experiences.map((exp) => (
                <Link
                  key={exp.id}
                  href={`/experiences/${exp.slug}`}
                  className="group relative h-72 rounded-xl overflow-hidden border border-[#E2E8F0] shadow-sm block"
                >
                  <img
                    src={exp.image_url || "/media/services/honeymoon.jpg"}
                    alt={exp.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#103354]/95 via-[#103354]/35 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <h3 className="text-lg font-bold !text-white group-hover:text-[#F4B544] transition-colors">{exp.name}</h3>
                    <p className="text-xs text-white/85 line-clamp-2 mt-1 leading-relaxed">{exp.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7: Customised Holiday Planner Split Feature */}
        <section className="jt-section bg-white">
          <div className="jt-container">
            <div className="jt-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 h-72 lg:h-auto relative">
                <img
                  src="/media/brand/planner-couple.webp"
                  alt="Couple planning custom holiday with Just Travel"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-center bg-white">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16A6AC] mb-2">
                  Personalised Holiday Planning
                </p>
                <h2 className="jt-section-h2 mb-3">Your Holiday. Your Way.</h2>
                <p className="text-[17px] text-[#475569] leading-relaxed mb-6">
                  No two travellers are alike. Tell us where you dream of going, how you like to travel and what matters most to you. Our dedicated travel experts will create a personalised itinerary that fits your preferences and budget.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7 pt-5 border-t border-[#E2E8F0]">
                  <div>
                    <div className="text-xs font-bold text-[#167BB8] mb-1">01. SHARE YOUR DREAM</div>
                    <p className="text-xs text-[#475569]">Tell us your destinations, dates, and travel style.</p>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#167BB8] mb-1">02. WE CRAFT IT</div>
                    <p className="text-xs text-[#475569]">Receive a tailored quotation and refine every detail.</p>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#167BB8] mb-1">03. RELAX & TRAVEL</div>
                    <p className="text-xs text-[#475569]">Travel effortlessly with 24/7 human concierge care.</p>
                  </div>
                </div>

                <div>
                  <Link href="/plan-my-trip" className="jt-btn-primary">
                    Design My Holiday <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: Special Offers (Auto-hidden when no valid admin offers exist) */}
        {offers.length > 0 && (
          <section className="jt-section bg-[#F5F8FC] border-t border-[#E2E8F0]">
            <div className="jt-container">
              <div className="mb-8">
                <h2 className="jt-section-h2 mb-2">Exceptional Holidays. Exceptional Value.</h2>
                <p className="text-[18px] text-[#475569]">
                  Verified seasonal offers and promotional codes active for upcoming bookings.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {offers.map((offer) => (
                  <div key={offer.id} className="jt-card p-6 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-3 py-1 rounded-full bg-[#F4B544]/20 text-[#103354] text-xs font-bold mb-3">
                        CODE: {offer.code}
                      </span>
                      <h3 className="text-xl font-bold text-[#102A43] mb-2">{offer.title}</h3>
                      <p className="text-sm text-[#475569] mb-4">{offer.description}</p>
                    </div>
                    <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                      Valid until {new Date(offer.valid_until).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {offer.terms ? ` • ${offer.terms}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 9: Why Just Travel + Comparison */}
        <section className="jt-section bg-[#F5F8FC] border-y border-[#E2E8F0]">
          <div className="jt-container">
            <div className="max-w-3xl mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#167BB8] mb-2">
                The Just Travel Difference
              </p>
              <h2 className="jt-section-h2 mb-3">More Than a Booking. A Travel Partner.</h2>
              <p className="text-[18px] text-[#475569]">
                We believe the best journeys begin with understanding what makes travel special for you. From the first conversation to your return home, our team is here to make every moment effortless.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
              {DIFFERENTIATORS.map((item, idx) => (
                <div key={item.title} className="jt-card p-6 border-t-2 border-t-[#167BB8]">
                  <div className="text-xs font-extrabold text-[#167BB8] mb-2">0{idx + 1}</div>
                  <h3 className="text-[17px] font-bold text-[#102A43] mb-2">{item.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Compact Editorial Comparison Strip */}
            <div className="jt-card overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-3 bg-[#103354] text-white px-6 py-4 text-sm font-bold">
                <div>How We Compare</div>
                <div className="text-[#F4B544] hidden md:block">Just Travel</div>
                <div className="text-white/70 hidden md:block">Typical Online Portals</div>
              </div>
              <div className="divide-y divide-[#E2E8F0] text-sm">
                {[
                  ["Itinerary Planning", "Built around your pace, stays & interests", "Rigid templates or DIY guesswork"],
                  ["Point of Contact", "One dedicated Bengaluru travel expert", "Call centres, queues & chatbots"],
                  ["Pricing & Stays", "Transparent breakdown & vetted hotels", "Surprise add-ons & unfiltered listings"],
                ].map(([label, jt, diy]) => (
                  <div key={label} className="grid grid-cols-1 md:grid-cols-3 px-6 py-3.5 gap-2 items-center">
                    <div className="font-bold text-[#102A43]">{label}</div>
                    <div className="text-[#15803D] font-semibold flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0" /> {jt}
                    </div>
                    <div className="text-[#64748B] flex items-center gap-2">
                      <XIcon className="w-4 h-4 shrink-0 text-[#DC2626]/70" /> {diy}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10: Corporate Travel & MICE */}
        <section className="jt-section bg-white">
          <div className="jt-container">
            <div className="rounded-xl bg-[#103354] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-8 p-8 lg:p-12 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F4B544] mb-3">
                  <Building2 className="w-4 h-4" /> Corporate Travel & MICE
                </div>
                <h2 className="jt-section-h2 !text-white mb-3">
                  Business Travel, Beautifully Managed.
                </h2>
                <p className="text-base sm:text-lg text-white/85 leading-relaxed mb-6 max-w-2xl">
                  From corporate retreats and incentive trips to conferences and business travel, Just Travel helps organisations coordinate seamless travel experiences with professional planning and dedicated assistance.
                </p>
                <div>
                  <Link
                    href="/corporate-travel"
                    className="jt-btn-primary !bg-[#F4B544] !text-[#102A43] hover:!bg-white"
                  >
                    Discuss Corporate Travel <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-4 hidden lg:block relative">
                <img
                  src="/media/services/concierge.jpg"
                  alt="Corporate travel and concierge coordination"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-[#103354]/25" />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 11: Customer Experiences */}
        <section className="jt-section bg-[#F5F8FC] border-y border-[#E2E8F0]">
          <div className="jt-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="jt-section-h2 mb-2">Journeys Worth Remembering.</h2>
                <p className="text-[18px] text-[#475569]">
                  Genuine reviews, travel photographs, and reflections shared by Just Travel guests.
                </p>
              </div>
              <Link href="/contact-us" className="text-sm font-semibold text-[#167BB8] hover:underline">
                Share Your Trip Story →
              </Link>
            </div>

            {reviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {reviews.map((rev) => (
                  <div key={rev.id} className="jt-card p-6 flex flex-col justify-between">
                    <div>
                      <div className="text-[#F4B544] text-sm font-bold mb-2">
                        {"★".repeat(rev.rating)}
                      </div>
                      <p className="text-[#475569] text-[15px] leading-relaxed mb-4">&ldquo;{rev.content}&rdquo;</p>
                    </div>
                    <div className="pt-3 border-t border-[#E2E8F0]">
                      <div className="font-bold text-[#102A43] text-sm">{rev.customer_name}</div>
                      <div className="text-xs text-[#64748B]">
                        {[rev.trip_title, rev.customer_location].filter(Boolean).join(" • ")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="jt-card p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] mb-2">
                    <CheckCircle2 className="w-4 h-4" /> Authentic Traveller Feedback Policy
                  </div>
                  <p className="text-[#475569]">
                    We publish only verified customer reviews and trip photographs approved by our travellers. Speak directly with our Bengaluru consultants to explore recent customised itineraries and group departures.
                  </p>
                </div>
                <Link href="/plan-my-trip" className="jt-btn-secondary shrink-0">
                  Plan With Our Team
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 12: Travel Inspiration — Lead Feature + Editorial Stack */}
        <section className="jt-section bg-white">
          <div className="jt-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#167BB8] mb-2">
                  Editorial Journal & Visa Guides
                </p>
                <h2 className="jt-section-h2 mb-2">Inspiration for Your Next Journey.</h2>
                <p className="text-[18px] text-[#475569]">
                  Destination guides, visa checklists, best-time-to-visit insights and practical planning tips.
                </p>
              </div>
              <Link href="/guides" className="jt-btn-secondary shrink-0">
                Read All Guides <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {guides.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Featured Lead Guide */}
                <Link
                  href={`/guides/${guides[0].slug}`}
                  className="lg:col-span-6 group jt-card jt-card-interactive overflow-hidden flex flex-col"
                >
                  <div className="h-72 overflow-hidden bg-[#F5F8FC]">
                    <img
                      src={guides[0].cover_image || "/media/destinations/vietnam-halong.avif"}
                      alt={guides[0].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#167BB8]">
                        {guides[0].category.replace("-", " ")}
                      </span>
                      <h3 className="text-2xl font-bold text-[#102A43] group-hover:text-[#167BB8] mt-1.5 mb-2">
                        {guides[0].title}
                      </h3>
                      <p className="text-[#475569]">{guides[0].excerpt}</p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#167BB8]">
                      Read Featured Guide <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>

                {/* Stacked Secondary Guides */}
                <div className="lg:col-span-6 flex flex-col gap-4 justify-between">
                  {guides.slice(1, 4).map((g) => (
                    <Link
                      key={g.id}
                      href={`/guides/${g.slug}`}
                      className="group jt-card jt-card-interactive p-4 flex items-center gap-4"
                    >
                      <img
                        src={g.cover_image || "/media/destinations/vietnam-halong.avif"}
                        alt={g.title}
                        className="w-28 h-24 rounded-lg object-cover shrink-0 group-hover:scale-105 transition-transform"
                        loading="lazy"
                      />
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#167BB8]">
                          {g.category.replace("-", " ")}
                        </span>
                        <h3 className="text-[17px] font-bold text-[#102A43] group-hover:text-[#167BB8] line-clamp-2 mt-0.5">
                          {g.title}
                        </h3>
                        <p className="text-xs text-[#64748B] line-clamp-2 mt-1">{g.excerpt}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 13: Frequently Asked Questions */}
        <section className="jt-section bg-[#F5F8FC] border-t border-[#E2E8F0]">
          <div className="jt-container max-w-4xl">
            <div className="text-center mb-10">
              <h2 className="jt-section-h2 mb-2">Frequently Asked Questions</h2>
              <p className="text-[18px] text-[#475569]">
                Clear answers aligned with Just Travel&apos;s booking, deposit, visa and cancellation policies.
              </p>
            </div>
            <div className="space-y-3">
              {HOME_FAQS.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={faq.q} className="jt-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[#102A43] cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-5 h-5 text-[#167BB8] shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-[15px] text-[#475569] leading-relaxed border-t border-[#E2E8F0] pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </main>

      <SiteFooter />

      <EnquiryModal
        open={enquiryOpen}
        onClose={() => {
          setEnquiryOpen(false);
          setEnquiryPkg(null);
        }}
        pkg={enquiryPkg}
      />
    </>
  );
}
