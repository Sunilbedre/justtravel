"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Menu,
  X,
  Phone,
  Mail,
  MessageCircle,
  User,
  Search,
  Briefcase,
  ArrowRight,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { Destination } from "@/lib/types";
import { trackEvent } from "@/lib/analytics";
import { formatINR, whatsappLink } from "@/lib/api";

interface SiteHeaderProps {
  destinations?: Destination[];
}

const DEFAULT_MEGA_DESTINATIONS = [
  { name: "Vietnam", slug: "vietnam", cities: "Hanoi • Ha Long Bay • Da Nang • Hoi An", image: "/media/destinations/vietnam-halong.avif", price: 38000 },
  { name: "Thailand", slug: "thailand", cities: "Phuket • Krabi • Pattaya • Bangkok", image: "/media/destinations/thailand-krabi.jpg", price: 40000 },
  { name: "Dubai", slug: "dubai", cities: "Dubai • Abu Dhabi • Burj Khalifa", image: "/media/destinations/dubai-burj.webp", price: 65000 },
  { name: "Malaysia", slug: "malaysia", cities: "Kuala Lumpur • Genting • Langkawi", image: "/media/destinations/malaysia.jpg", price: 65000 },
  { name: "Sri Lanka", slug: "sri-lanka", cities: "Kandy • Colombo • Galle", image: "/media/destinations/sri-lanka.jpg", price: 65000 },
  { name: "London", slug: "london", cities: "London • Warner Bros. Studio Tour", image: "/media/destinations/london.webp", price: 140000 },
  { name: "Europe", slug: "europe", cities: "Paris • Amsterdam • Zurich • Rome", image: "/media/destinations/europe-paris.webp", price: 440000 },
  { name: "Maldives", slug: "maldives", cities: "Malé • Private Overwater Villas", image: "/media/destinations/maldives.webp", price: null },
];

export default function SiteHeader({ destinations }: SiteHeaderProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const megaItems =
    destinations && destinations.length > 0
      ? destinations.slice(0, 8).map((d) => ({
          name: d.name,
          slug: d.slug,
          cities: d.cities?.map((c) => c.name).join(" • ") || d.tagline || d.country,
          image: d.card_image || d.hero_image || "/media/destinations/vietnam-halong.avif",
          price: d.starting_price ?? null,
        }))
      : DEFAULT_MEGA_DESTINATIONS;

  return (
    <header className="sticky top-0 z-50 bg-white/98 backdrop-blur-sm border-b border-[#E2E8F0]">
      {/* Top Utility Bar */}
      <div className="bg-[#103354] text-white text-[13px] py-2 hidden md:block">
        <div className="jt-container flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5 font-medium text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F4B544]" />
              Travel expert assistance
            </span>
            <a
              href="tel:+919606082001"
              onClick={() => trackEvent("phone_click", { location: "header_utility" })}
              className="inline-flex items-center gap-1.5 text-white/90 hover:text-[#F4B544] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#F4B544]" />
              +91 96060 82001
            </a>
            <a
              href="mailto:info@just-travel.in"
              className="inline-flex items-center gap-1.5 text-white/90 hover:text-[#F4B544] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#F4B544]" />
              info@just-travel.in
            </a>
          </div>
          <div className="flex items-center gap-6">
            <a
              href={whatsappLink("Hi Just Travel, I would like assistance planning a holiday.")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_click", { location: "header_utility" })}
              className="inline-flex items-center gap-1.5 text-[#F4B544] font-semibold hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Expert
            </a>
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-[#F4B544] transition-colors font-medium"
            >
              <Briefcase className="w-3.5 h-3.5" />
              My Bookings
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (~80px) */}
      <div className="jt-container h-[76px] lg:h-[82px] flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0 flex items-center" aria-label="Just Travel Home">
          <img
            src="/media/brand/logo.png"
            alt="Just Travel — Explore Experience Cherish"
            width={187}
            height={40}
            className="h-9 lg:h-10 w-auto object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-[15px] font-semibold text-[#102A43]" aria-label="Main Navigation">
          <Link href="/holidays" className="hover:text-[#167BB8] transition-colors whitespace-nowrap">
            Holidays
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              className="inline-flex items-center gap-1 hover:text-[#167BB8] transition-colors py-6 whitespace-nowrap cursor-pointer"
              aria-expanded={megaOpen}
            >
              Destinations
              <ChevronDown className={`w-4 h-4 transition-transform ${megaOpen ? "rotate-180 text-[#167BB8]" : ""}`} />
            </button>

            {megaOpen && (
              <div className="fixed left-0 right-0 top-[117px] bg-white border-b border-t border-[#E2E8F0] shadow-2xl py-8 z-50">
                <div className="jt-container">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#167BB8]">Explore by Country & City</p>
                      <h3 className="text-xl font-bold text-[#102A43]">Curated Holiday Destinations</h3>
                    </div>
                    <Link
                      href="/destinations"
                      onClick={() => setMegaOpen(false)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#167BB8] hover:underline"
                    >
                      Explore All Destinations <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {megaItems.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/destinations/${item.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="group flex items-center gap-3.5 p-3 rounded-xl border border-[#E2E8F0] hover:border-[#167BB8] hover:bg-[#F5F8FC] transition-all"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-lg object-cover shrink-0 group-hover:scale-105 transition-transform"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#102A43] group-hover:text-[#167BB8] text-[15px]">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{item.cities}</div>
                          <div className="text-xs font-semibold text-[#167BB8] mt-1">
                            {item.price ? `From ${formatINR(item.price)}` : "Customised Escapes"}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link href="/group-tours" className="hover:text-[#167BB8] transition-colors whitespace-nowrap">
            Group Tours
          </Link>
          <Link href="/holidays?holiday_type=honeymoon" className="hover:text-[#167BB8] transition-colors whitespace-nowrap">
            Honeymoon
          </Link>
          <Link href="/services/cruise-holidays" className="hover:text-[#167BB8] transition-colors whitespace-nowrap">
            Cruises
          </Link>
          <Link href="/corporate-travel" className="hover:text-[#167BB8] transition-colors whitespace-nowrap">
            Corporate Travel
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((o) => !o)}
              className="inline-flex items-center gap-1 hover:text-[#167BB8] transition-colors py-6 whitespace-nowrap cursor-pointer"
            >
              More Services
              <ChevronDown className={`w-4 h-4 transition-transform ${servicesOpen ? "rotate-180 text-[#167BB8]" : ""}`} />
            </button>
            {servicesOpen && (
              <div className="absolute right-0 top-full w-64 bg-white border border-[#E2E8F0] rounded-xl shadow-xl py-2 z-50">
                <Link href="/services" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">All Travel Services</Link>
                <Link href="/services/visa-assistance" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">Visa Assistance</Link>
                <Link href="/services/flights-transfers" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">Flights & Transfers</Link>
                <Link href="/services/travel-insurance" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">Travel Insurance</Link>
                <Link href="/services/24-7-concierge" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">24/7 Concierge</Link>
                <Link href="/guides" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">Travel Inspiration & Guides</Link>
                <Link href="/about-us" onClick={() => setServicesOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#167BB8]">About Us & Why Just Travel</Link>
              </div>
            )}
          </div>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            href="/account"
            className="w-11 h-11 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#102A43] hover:border-[#167BB8] hover:text-[#167BB8] hover:bg-[#F5F8FC] transition-colors"
            title="Customer Account & My Bookings"
            aria-label="Customer Login"
          >
            <User className="w-5 h-5" />
          </Link>
          <Link href="/plan-my-trip" className="jt-btn-primary whitespace-nowrap">
            <Sparkles className="w-4 h-4 text-[#F4B544]" />
            Plan My Trip
          </Link>
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/holidays"
            aria-label="Search Holidays"
            className="w-10 h-10 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#102A43]"
          >
            <Search className="w-5 h-5" />
          </Link>
          <a
            href={whatsappLink("Hi Just Travel, I need help planning a trip.")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Expert"
            className="w-10 h-10 rounded-lg bg-[#15803D] text-white flex items-center justify-center"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open Navigation Menu"
            className="w-10 h-10 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#102A43]"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col overflow-y-auto lg:hidden">
          <div className="flex items-center justify-between px-4 h-[76px] border-b border-[#E2E8F0]">
            <img src="/media/brand/logo.png" alt="Just Travel" className="h-9 w-auto" />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="w-10 h-10 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#102A43]"
              aria-label="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 space-y-1.5 flex-1">
            <Link href="/holidays" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">Holidays</Link>
            <Link href="/destinations" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">
              <span>Destinations</span>
              <MapPin className="w-4 h-4 text-[#167BB8]" />
            </Link>
            <Link href="/group-tours" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">Group Tours</Link>
            <Link href="/holidays?holiday_type=honeymoon" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">Honeymoon</Link>
            <Link href="/services/cruise-holidays" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">Cruises</Link>
            <Link href="/corporate-travel" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">Corporate Travel</Link>
            <Link href="/services" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">All Services</Link>
            <Link href="/guides" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#102A43] hover:bg-[#F5F8FC]">Travel Guides</Link>
            <Link href="/account" onClick={() => setMobileOpen(false)} className="block py-3 px-3 rounded-lg font-semibold text-[#167BB8] bg-[#F5F8FC]">My Bookings & Account</Link>
          </div>
          <div className="p-4 border-t border-[#E2E8F0] space-y-3 bg-[#F5F8FC]">
            <Link href="/plan-my-trip" onClick={() => setMobileOpen(false)} className="jt-btn-primary w-full">
              Plan My Trip
            </Link>
            <div className="flex items-center justify-between text-sm text-[#475569] pt-1">
              <a href="tel:+919606082001" className="font-semibold text-[#102A43]">+91 96060 82001</a>
              <a href={whatsappLink("Hi Just Travel!")} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#15803D]">WhatsApp Support</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
