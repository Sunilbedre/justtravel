import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "About Us | We Don't Just Book Trips — We Craft Journeys",
  description:
    "Learn about Just Travel — a team of passionate travel experts in Bengaluru designing tailor-made holidays, group departures and corporate journeys.",
};

export default function AboutUsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        <section className="bg-[#103354] text-white py-14 lg:py-20">
          <div className="jt-container">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F4B544] mb-2">About Just Travel</p>
            <h1 className="jt-inner-h1 !text-white mb-3">We Don&apos;t Just Book Trips — We Craft Journeys</h1>
            <p className="text-lg text-white/85 max-w-2xl">
              A team of passionate travel experts on a simple mission: to make extraordinary holidays effortless for every traveller we serve.
            </p>
          </div>
        </section>

        <section className="jt-section">
          <div className="jt-container grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4 text-[#475569] leading-relaxed">
              <h2 className="jt-section-h2">Born from a Love of Travel</h2>
              <p>
                Just Travel began with a frustration every traveller knows too well: planning a holiday had become a tangle of endless tabs, conflicting reviews and impersonal booking sites — and the more you spent, the less personal it felt.
              </p>
              <p>
                We believed it could be better. So we built a travel company around people, not portals — pairing every traveller with a dedicated expert who listens first and plans second.
              </p>
              <p>
                Every Just Travel holiday starts with a conversation, where your dedicated expert learns what you love. From there we design a fully personalised itinerary, refining it with you until every day feels right. Once you&apos;re happy, we book and manage everything — stays, transfers, experiences and the paperwork in between — and stay on call throughout your journey.
              </p>
            </div>
            <img src="/media/brand/planner-couple.webp" alt="Just Travel holiday planning" className="w-full h-80 object-cover rounded-xl border border-[#E2E8F0]" />
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC] border-y border-[#E2E8F0]">
          <div className="jt-container grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="jt-card p-8">
              <h2 className="jt-h3 mb-3">Our Mission</h2>
              <p className="text-[#475569]">
                To make luxury travel personal, effortless and genuinely good value — designing tailor-made journeys that turn every traveller&apos;s dream into a beautifully managed reality.
              </p>
            </div>
            <div className="jt-card p-8">
              <h2 className="jt-h3 mb-3">Our Vision</h2>
              <p className="text-[#475569]">
                To become the most trusted travel partner for discerning travellers across India and beyond — the first name people think of when they want to travel well.
              </p>
            </div>
          </div>

          <div className="jt-container mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="jt-card p-6">
              <h3 className="font-bold text-[#102A43] mb-2">Traveller First</h3>
              <p className="text-sm text-[#475569]">Your trip, your way. Every decision starts with what&apos;s right for you.</p>
            </div>
            <div className="jt-card p-6">
              <h3 className="font-bold text-[#102A43] mb-2">Honesty & Transparency</h3>
              <p className="text-sm text-[#475569]">Clear pricing, honest advice and no hidden surprises — ever.</p>
            </div>
            <div className="jt-card p-6">
              <h3 className="font-bold text-[#102A43] mb-2">Craft & Detail</h3>
              <p className="text-sm text-[#475569]">We sweat the small things so your journey feels seamless throughout.</p>
            </div>
          </div>

          <div className="jt-container text-center mt-10">
            <Link href="/plan-my-trip" className="jt-btn-primary">Plan My Trip</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
