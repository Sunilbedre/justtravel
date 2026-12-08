"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Plane,
  Search,
  User,
  X,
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

const HOLIDAY_LINKS = [
  ["All Holiday Packages", "/holidays"],
  ["Customised International Holidays", "/customised-international-holiday-packages"],
  ["Family Holidays", "/experiences/family-adventures"],
  ["Luxury Staycations", "/experiences/luxury-staycations"],
  ["Beach Holidays", "/experiences/beach-holidays"],
  ["Adventure & Experiential Travel", "/experiences/adventure-experiential-travel"],
];

const MORE_LINKS = [
  ["All Travel Services", "/services"],
  ["Visa Assistance", "/services/visa-assistance"],
  ["Flights & Transfers", "/services/flights-transfers"],
  ["Travel Insurance", "/services/travel-insurance"],
  ["24/7 Concierge", "/services/24-7-concierge"],
  ["Travel Inspiration & Guides", "/guides"],
  ["About Us & Why Just Travel", "/about-us"],
];

type MenuName = "holidays" | "destinations" | "more" | "search";

const NAV_ITEM = "inline-flex items-center gap-1 h-full whitespace-nowrap hover:text-[#0A74BA] transition-colors cursor-pointer";
const TOP_ITEM = "inline-flex items-center gap-2 whitespace-nowrap hover:text-[#F4B544] transition-colors";
const TOP_RULE = "w-px h-4 bg-white/25";

function WhatsAppGlyph() {
  return (
    <span className="relative inline-flex items-center justify-center" aria-hidden="true">
      <MessageCircle className="w-[18px] h-[18px]" />
      <Phone className="absolute w-2 h-2" fill="currentColor" />
    </span>
  );
}

function DropdownList({ links, onPick, align }: { links: string[][]; onPick: () => void; align: "left" | "right" }) {
  return (
    <div className={`absolute top-full w-72 bg-white border border-[#E2E8F0] rounded-b-xl shadow-xl py-2 z-50 ${align === "left" ? "left-0" : "right-0"}`}>
      {links.map(([label, href]) => (
        <Link key={href} href={href} onClick={onPick} className="block px-4 py-2.5 text-sm hover:bg-[#F5F8FC] hover:text-[#0A74BA]">
          {label}
        </Link>
      ))}
    </div>
  );
}

export default function SiteHeader({ destinations }: SiteHeaderProps) {
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setOpenMenu(null);

  // Opens on hover or keyboard focus, closes when the pointer or focus leaves, or on Escape.
  const menuProps = (name: MenuName) => ({
    onMouseEnter: () => setOpenMenu(name),
    onMouseLeave: closeMenu,
    onFocus: () => setOpenMenu(name),
    onBlur: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeMenu();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    },
  });

  const chevron = (name: MenuName) => (
    <ChevronDown className={`w-4 h-4 transition-transform ${openMenu === name ? "rotate-180 text-[#0A74BA]" : ""}`} />
  );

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
    // No backdrop-filter or transform here: either one traps the fixed mobile drawer inside the header.
    <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
      {/* Top Utility Bar */}
      <div className="bg-[#05294B] text-white text-[13.5px] font-medium hidden md:block">
        <div className="jt-container h-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 xl:gap-5">
            <span className="hidden lg:inline-flex items-center gap-2 whitespace-nowrap">
              <Plane className="w-4 h-4" fill="currentColor" />
              Travel Expert Assistance
            </span>
            <span className={`hidden lg:block ${TOP_RULE}`} />
            <a href="tel:+919606082001" onClick={() => trackEvent("phone_click", { location: "header_utility" })} className={TOP_ITEM}>
              <Phone className="w-4 h-4" fill="currentColor" />
              +91 96060 82001
            </a>
            <span className={TOP_RULE} />
            <a
              href={whatsappLink("Hi Just Travel, I would like assistance planning a holiday.")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_click", { location: "header_utility" })}
              aria-label="WhatsApp +91 96060 75001"
              className={TOP_ITEM}
            >
              <WhatsAppGlyph />
              +91 96060 75001
            </a>
            <span className={`hidden lg:block ${TOP_RULE}`} />
            <a href="mailto:info@just-travel.in" className={`!hidden lg:!inline-flex ${TOP_ITEM}`}>
              <Mail className="w-4 h-4" />
              info@just-travel.in
            </a>
          </div>
          <div className="flex items-center gap-3 xl:gap-5">
            <Link href="/account" className={TOP_ITEM}>
              <CalendarDays className="w-4 h-4" />
              My Bookings
            </Link>
            <span className={TOP_RULE} />
            <Link href="/account" className={TOP_ITEM}>
              <User className="w-4 h-4" fill="currentColor" />
              Login
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="jt-container h-[76px] xl:h-[84px] flex items-center justify-between gap-3">
        <Link href="/" className="shrink-0 flex items-center" aria-label="Just Travel Home">
          <img
            src="/media/brand/logo.png"
            alt="Just Travel — Explore Experience Cherish"
            width={196}
            height={42}
            className="h-9 xl:h-[42px] w-auto object-contain"
          />
        </Link>
        <span className="hidden xl:block w-px h-9 bg-[#CBD5E1] 2xl:mx-2" />

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex flex-1 self-stretch items-center justify-center gap-[18px] 2xl:gap-6 text-[14.5px] 2xl:text-[15px] font-bold text-[#052F55]" aria-label="Main Navigation">
          <div className="relative h-full" {...menuProps("holidays")}>
            <Link href="/holidays" onClick={closeMenu} className={NAV_ITEM} aria-expanded={openMenu === "holidays"}>
              Holidays {chevron("holidays")}
            </Link>
            {openMenu === "holidays" && <DropdownList links={HOLIDAY_LINKS} onPick={closeMenu} align="left" />}
          </div>

          {/* Not "relative": the destinations panel spans the full width of the header. */}
          <div className="h-full" {...menuProps("destinations")}>
            <Link href="/destinations" onClick={closeMenu} className={NAV_ITEM} aria-expanded={openMenu === "destinations"}>
              Destinations {chevron("destinations")}
            </Link>
            {openMenu === "destinations" && (
              <div className="absolute left-0 right-0 top-full bg-white border-b border-t border-[#E2E8F0] shadow-2xl py-8 z-50 font-normal">
                <div className="jt-container">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#167BB8]">Explore by Country & City</p>
                      <h3 className="text-xl font-bold text-[#102A43]">Curated Holiday Destinations</h3>
                    </div>
                    <Link href="/destinations" onClick={closeMenu} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#167BB8] hover:underline">
                      Explore All Destinations <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {megaItems.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/destinations/${item.slug}`}
                        onClick={closeMenu}
                        className="group flex items-center gap-3.5 p-3 rounded-xl border border-[#E2E8F0] hover:border-[#167BB8] hover:bg-[#F5F8FC] transition-all"
                      >
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover shrink-0 group-hover:scale-105 transition-transform" />
                        <div className="min-w-0">
                          <div className="font-bold text-[#102A43] group-hover:text-[#167BB8] text-[15px]">{item.name}</div>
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

          <Link href="/group-tours" className={NAV_ITEM}>Group Tours</Link>
          <Link href="/holidays?holiday_type=honeymoon" className={NAV_ITEM}>Honeymoon</Link>
          <Link href="/services/cruise-holidays" className={NAV_ITEM}>Cruises</Link>
          <Link href="/corporate-travel" className={NAV_ITEM}>Corporate</Link>

          <div className="relative h-full" {...menuProps("more")}>
            <button type="button" onClick={() => setOpenMenu("more")} className={NAV_ITEM} aria-expanded={openMenu === "more"}>
              More {chevron("more")}
            </button>
            {openMenu === "more" && <DropdownList links={MORE_LINKS} onPick={closeMenu} align="right" />}
          </div>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden xl:flex items-center self-stretch gap-3 shrink-0">
          <span className="w-px h-9 bg-[#CBD5E1] 2xl:mr-2" />
          <div
            className="relative h-full flex items-center"
            onKeyDown={(e) => {
              if (e.key === "Escape") closeMenu();
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeMenu();
            }}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "search" ? null : "search"))}
              aria-label="Search Holidays"
              aria-expanded={openMenu === "search"}
              className="w-11 h-11 rounded-lg flex items-center justify-center text-[#052F55] hover:bg-[#F5F8FC] hover:text-[#0A74BA] cursor-pointer"
            >
              <Search className="w-6 h-6" />
            </button>
            {openMenu === "search" && (
              // A plain GET form: a full page load, so the results page always reads the new keyword.
              <form action="/holidays" method="get" className="absolute right-0 top-full w-80 flex gap-2 p-3 bg-white border border-[#E2E8F0] rounded-b-xl shadow-xl z-50">
                <input name="q" autoFocus required placeholder="Search destination or city" aria-label="Search holidays" className="jt-input !h-11 text-sm" />
                <button type="submit" className="jt-btn-primary !h-11 !px-4 text-sm">Search</button>
              </form>
            )}
          </div>
          <Link
            href="/plan-my-trip"
            className="inline-flex items-center gap-2 h-12 px-4 2xl:px-5 rounded-lg bg-[#0A74BA] text-white text-[15px] font-bold whitespace-nowrap hover:bg-[#05294B] transition-colors"
          >
            <CalendarDays className="w-5 h-5" />
            Plan My Trip
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex xl:hidden items-center gap-2">
          <Link href="/holidays" aria-label="Search Holidays" className="w-10 h-10 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#102A43]">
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
        <div className="fixed inset-0 z-50 bg-white flex flex-col overflow-y-auto xl:hidden">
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
