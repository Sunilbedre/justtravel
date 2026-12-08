import React from "react";
import Link from "next/link";
import { ChevronRight, Landmark, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { whatsappLink } from "@/lib/api";
import CtaBanner from "./CtaBanner";

const DESTINATIONS = [
  ["Vietnam", "/destinations/vietnam"],
  ["Thailand", "/destinations/thailand"],
  ["Dubai & Abu Dhabi", "/destinations/dubai"],
  ["Malaysia", "/destinations/malaysia"],
  ["Sri Lanka", "/destinations/sri-lanka"],
  ["London", "/destinations/london"],
  ["Europe", "/destinations/europe"],
];

const EXPERIENCES = [
  ["Honeymoon Escapes", "/experiences/honeymoon-escapes"],
  ["Family Holidays", "/experiences/family-adventures"],
  ["Luxury Staycations", "/experiences/luxury-staycations"],
  ["Beach Holidays", "/experiences/beach-holidays"],
  ["Fixed Group Departures", "/group-tours"],
  ["Cruise Holidays", "/experiences/cruise-holidays"],
  ["Corporate & MICE", "/corporate-travel"],
];

const SERVICES = [
  ["Custom Holiday Planner", "/plan-my-trip"],
  ["Visa Assistance", "/services/visa-assistance"],
  ["Flights & Transfers", "/services/flights-transfers"],
  ["Travel Insurance", "/services/travel-insurance"],
  ["24/7 Concierge", "/services/24-7-concierge"],
  ["Travel Guides", "/guides"],
  ["About Us & Why Us", "/about-us"],
];

const LEGAL = [
  ["Privacy Policy", "/privacy-policy"],
  ["Terms & Conditions", "/terms-conditions"],
  ["Charges & Cancellation Policy", "/charges-cancellation-policy"],
  ["Contact Us", "/contact-us"],
];

// Set these in frontend/.env.local, then rebuild. An icon with no address is shown but is not a link.
const SOCIAL = [
  {
    label: "Instagram",
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: process.env.NEXT_PUBLIC_FACEBOOK_URL,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.4H7.8V13h2.7v8h3z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: process.env.NEXT_PUBLIC_LINKEDIN_URL,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M4 9h3.6v11H4V9zm1.8-5.5a2.1 2.1 0 110 4.2 2.1 2.1 0 010-4.2zM10 9h3.4v1.5h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5V20h-3.6v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V20H10V9z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: process.env.NEXT_PUBLIC_YOUTUBE_URL,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M5 5.5h14a3 3 0 013 3v7a3 3 0 01-3 3H5a3 3 0 01-3-3v-7a3 3 0 013-3zm5 3.6v5.8l5-2.9-5-2.9z"
        />
      </svg>
    ),
  },
];

const BADGE = "h-9 min-w-[76px] px-2.5 rounded-md bg-white flex items-center justify-center gap-1";

function PayArrow() {
  return (
    <svg viewBox="0 0 10 14" className="w-2 h-3" aria-hidden="true">
      <path d="M1 0l6 7-6 7z" fill="#F58220" />
      <path d="M4 3l5 4-5 4z" fill="#0A8A43" />
    </svg>
  );
}

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* !text-white: the site-wide heading colour in globals.css would otherwise win */}
      <h4 className="text-[17px] font-bold !text-white whitespace-nowrap">{children}</h4>
      <span className="block w-12 h-[3px] rounded bg-[#F4B544] mt-2.5 mb-4" />
    </>
  );
}

function LinkColumn({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <ColumnHeading>{title}</ColumnHeading>
      <ul className="space-y-2.5 text-[14px] text-white/90">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="inline-flex items-center gap-1.5 hover:text-[#F4B544] transition-colors">
              {label}
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteFooter() {
  return (
    <footer className="bg-[#072B4C] text-white">
      <CtaBanner />

      <div className="jt-container pt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.35fr_1fr_1.05fr_1.05fr_1.3fr] gap-x-6 gap-y-10 pb-6 border-b border-white/20">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-3 xl:col-span-1 xl:pr-6 xl:border-r xl:border-white/15">
            <Link href="/" aria-label="Just Travel Home" className="inline-block">
              <img src="/media/brand/logo-light.png" alt="Just Travel" width={280} height={60} className="w-[260px] h-auto" />
            </Link>
            <p className="pl-[68px] -mt-2 text-[11px] font-semibold tracking-[0.1em] text-[#F4B544] whitespace-nowrap">
              EXPLORE • EXPERIENCE • CHERISH
            </p>
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-white/85">
              Discover the world your way. From tailor-made holidays and exciting group departures to seamless corporate travel, we make every journey extraordinary.
            </p>
            <div className="flex gap-3.5 mt-5">
              {SOCIAL.map((s) => {
                const box = "w-10 h-10 rounded-lg border border-white/45 flex items-center justify-center";
                return s.href ? (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={`${box} hover:border-[#F4B544] hover:text-[#F4B544] transition-colors`}>
                    {s.icon}
                  </a>
                ) : (
                  <span key={s.label} title={s.label} className={box}>
                    {s.icon}
                  </span>
                );
              })}
            </div>
          </div>

          <LinkColumn title="Popular Destinations" links={DESTINATIONS} />
          <LinkColumn title="Holiday Experiences" links={EXPERIENCES} />
          <LinkColumn title="Travel Services" links={SERVICES} />

          {/* Contact */}
          <div className="sm:col-span-2 lg:col-span-3 xl:col-span-1 xl:pl-6 xl:border-l xl:border-white/15">
            <ColumnHeading>Contact Us</ColumnHeading>
            <div className="space-y-4 text-[14px] max-w-xs">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-6 h-6 text-[#F4B544] shrink-0 mt-0.5" />
                <address className="not-italic leading-relaxed text-white/90">
                  T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru, Karnataka – 560001
                </address>
              </div>
              <div className="flex items-center gap-3.5">
                <Phone className="w-6 h-6 text-[#F4B544] shrink-0" />
                <div className="text-[16px] font-bold">
                  <a href="tel:+919606082001" className="block hover:text-[#F4B544]">+91 96060 82001</a>
                  <a href="tel:+919606075001" className="block hover:text-[#F4B544]">+91 96060 75001</a>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <Mail className="w-6 h-6 text-[#F4B544] shrink-0" />
                <a href="mailto:info@just-travel.in" className="text-[15px] hover:text-[#F4B544]">info@just-travel.in</a>
              </div>
              <a
                href={whatsappLink("Hi Just Travel, I would like assistance planning a holiday.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 h-12 rounded-lg bg-[#12823F] border border-[#3FBF70] font-bold text-[15px] hover:bg-[#169A4B] transition-colors"
              >
                <span className="relative flex items-center justify-center" aria-hidden="true">
                  <MessageCircle className="w-7 h-7" />
                  <Phone className="absolute w-3 h-3" fill="currentColor" />
                </span>
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Payments */}
        <div className="py-4 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
          <p className="flex items-center gap-3 text-[14px]">
            <ShieldCheck className="w-8 h-8 text-[#4FD1A5] shrink-0" />
            <span>
              <strong>Secure Online Payments</strong> via Razorpay
            </span>
          </p>
          <ul className="flex flex-wrap justify-center gap-4 md:border-l md:border-white/25 md:pl-8">
            <li className={`${BADGE} italic font-extrabold text-[15px] text-[#5F6368]`}>
              UPI <PayArrow />
            </li>
            <li className={`${BADGE} italic font-black text-[17px] text-[#1A1F71]`}>VISA</li>
            <li className={BADGE}>
              <svg viewBox="0 0 38 24" className="h-6" role="img" aria-label="Mastercard">
                <circle cx="13" cy="12" r="11" fill="#EB001B" />
                <circle cx="25" cy="12" r="11" fill="#F79E1B" />
                <path d="M19 2.8a11 11 0 010 18.4 11 11 0 010-18.4z" fill="#FF5F00" />
              </svg>
            </li>
            <li className={`${BADGE} italic font-extrabold text-[15px] text-[#1B3281]`}>
              RuPay <PayArrow />
            </li>
            <li className={`${BADGE} font-bold text-[12px] text-[#0B2E4F]`}>
              <Landmark className="w-4 h-4 text-[#1B5FA8]" /> Net Banking
            </li>
          </ul>
        </div>
      </div>

      {/* Legal */}
      <div className="bg-[#05213D] border-t border-white/10">
        <div className="jt-container py-5 flex flex-col lg:flex-row items-center justify-between gap-3 text-[14px] text-white/85">
          <p>© {new Date().getFullYear()} Just Travel. All rights reserved.</p>
          <ul className="flex flex-wrap justify-center items-center gap-y-2 divide-x divide-white/25">
            {LEGAL.map(([label, href]) => (
              <li key={href} className="px-5 first:pl-0 last:pr-0">
                <Link href={href} className="hover:text-white transition-colors">{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
