"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Headphones, MessageCircle, Phone, Plane, ShieldCheck, Tag } from "lucide-react";
import { whatsappLink } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

const FEATURES = [
  { icon: Headphones, title: "Talk to a Travel Expert", text: "Get personalised recommendations" },
  { icon: Tag, title: "Customised Itineraries", text: "Holidays designed around you" },
  { icon: ShieldCheck, title: "Best Value & Support", text: "Honest pricing and end-to-end assistance" },
];

export default function CtaBanner() {
  return (
    <div className="relative overflow-hidden bg-[#054470] text-white">
      <img
        src="/media/brand/cta-summit.webp"
        alt=""
        loading="lazy"
        className="hidden lg:block absolute inset-0 w-full h-full object-cover object-[100%_75%]"
      />
      {/* Keeps the text readable where it reaches into the brighter sky. */}
      <div className="hidden lg:block xl:hidden absolute inset-0 bg-gradient-to-r from-[#043356]/80 via-[#043356]/45 to-transparent" />

      <div className="jt-container relative pt-8 pb-4 lg:py-12 flex items-center xl:min-h-[clamp(440px,31vw,600px)]">
        <div className="flex flex-col xl:flex-row xl:items-center gap-6 lg:gap-7 xl:gap-10">
          <div className="xl:w-[530px] shrink-0">
            {/* Dotted flight trail */}
            <div className="relative w-[210px] h-12 -ml-2 text-[#FFC94D]" aria-hidden="true">
              <svg viewBox="0 0 210 48" fill="none" className="absolute inset-0 w-full h-full">
                <path
                  d="M2 46C20 24 52 30 88 31c34 1 40-27 24-27s-8 30 24 28c18-1 32-8 44-17"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
              </svg>
              <Plane className="absolute -top-1 right-0 w-8 h-8 fill-current" />
            </div>

            {/* !text-white: the site-wide heading colour in globals.css would otherwise win */}
            <h2 className="!text-white text-[32px] sm:text-[40px] xl:text-[44px] font-extrabold leading-[1.15] tracking-tight mt-2">
              Let&apos;s Turn Your <span className="text-[#FFC94D]">Travel</span>
              <br className="hidden sm:block" /> Dreams Into Reality.
            </h2>
            <div className="w-24 h-1.5 rounded-full bg-[#FFC94D] mt-4 mb-4" />
            <p className="max-w-[500px] text-[17px] leading-relaxed text-white/95">
              Speak with our travel experts and start planning a holiday you&apos;ll remember long after you return.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-6">
              <Link
                href="/plan-my-trip"
                className="inline-flex items-center gap-3 h-[54px] px-7 rounded-xl bg-[#FFC94D] text-[#08233F] font-bold hover:bg-[#FFD978] transition-colors"
              >
                <Calendar className="w-6 h-6" /> Plan My Holiday <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={whatsappLink("Hi Just Travel, I would like to plan a holiday.")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { location: "final_cta" })}
                className="inline-flex items-center gap-3 h-[54px] px-7 rounded-xl border border-white/80 font-bold hover:bg-white/15 transition-colors"
              >
                <span className="relative flex items-center justify-center" aria-hidden="true">
                  <MessageCircle className="w-7 h-7" />
                  <Phone className="absolute w-3 h-3" fill="currentColor" />
                </span>
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 lg:gap-5 xl:gap-6 xl:border-l xl:border-white/50 xl:pl-10 xl:py-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-4 xl:gap-5">
                <f.icon className="w-8 h-8 xl:w-10 xl:h-10 shrink-0 text-[#FFC94D]" strokeWidth={1.75} />
                <div>
                  <p className="text-[17px] font-bold leading-snug">{f.title}</p>
                  <p className="text-[14px] text-white/90 mt-0.5">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Phones and tablets show the travellers below the text instead of behind it. */}
      <img
        src="/media/brand/cta-summit.webp"
        alt=""
        loading="lazy"
        className="lg:hidden block w-full h-52 sm:h-64 object-cover object-[92%_50%] [mask-image:linear-gradient(to_bottom,transparent,black_35%)]"
      />
    </div>
  );
}
