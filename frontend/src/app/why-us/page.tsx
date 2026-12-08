import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Why Just Travel | The Smarter, More Personal Way to Travel",
  description:
    "Eight reasons travellers choose Just Travel: tailor-made itineraries, dedicated experts, vetted stays, honest pricing and 24/7 human support.",
};

const REASONS = [
  { title: "Truly Tailor-Made", desc: "Built from a blank page around your interests, your people and your budget." },
  { title: "Premium for Less", desc: "Exclusive rates mean genuinely luxurious holidays at prices that make sense." },
  { title: "A Dedicated Expert", desc: "One knowledgeable person owns your journey end to end. No call centres." },
  { title: "End-to-End Management", desc: "Stays, transfers, experiences, visas, flights, insurance — all handled." },
  { title: "24×7 Human Support", desc: "Real help, day or night, before and during your travels." },
  { title: "Handpicked Stays Only", desc: "Hotels we trust, vetted for quality, location and value." },
  { title: "Local Insight, Global Reach", desc: "Insider knowledge with the network to deliver it anywhere." },
  { title: "Honest Pricing", desc: "Clear quotes, no hidden charges, advice always in your interest." },
];

const COMPARISON = [
  ["Itinerary", "Built from scratch, just for you", "Fixed packages or DIY guesswork"],
  ["Who plans it", "A dedicated human expert", "An algorithm and your own research"],
  ["Pricing", "Exclusive rates, transparent quotes", "List prices, surprise add-ons"],
  ["Stays", "Handpicked and vetted", "Endless unfiltered listings"],
  ["Support", "24×7, one point of contact", "Ticket queues and chatbots"],
  ["On-trip help", "Always available", "Largely on your own"],
  ["The feeling", "Effortless and personal", "Time-consuming and impersonal"],
];

export default function WhyUsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        <section className="bg-[#103354] text-white py-14 lg:py-20">
          <div className="jt-container">
            <h1 className="jt-inner-h1 !text-white mb-3">The Smarter, More Personal Way to Travel</h1>
            <p className="text-lg text-white/85 max-w-2xl">
              Anyone can book a trip. We design one that&apos;s worth taking — with the value, care and detail an algorithm simply can&apos;t match.
            </p>
          </div>
        </section>

        <section className="jt-section bg-[#F5F8FC]">
          <div className="jt-container">
            <h2 className="jt-section-h2 mb-8">Eight Reasons Travellers Choose Us</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {REASONS.map((r, i) => (
                <div key={r.title} className="jt-card p-6">
                  <div className="text-xs font-bold text-[#167BB8] mb-2">0{i + 1}</div>
                  <h3 className="font-bold text-[#102A43] mb-1.5">{r.title}</h3>
                  <p className="text-sm text-[#475569]">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="jt-section">
          <div className="jt-container max-w-4xl">
            <h2 className="jt-section-h2 mb-6 text-center">Just Travel vs. Booking It Yourself</h2>
            <div className="jt-card overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#103354] text-white">
                  <tr>
                    <th className="p-4">Feature</th>
                    <th className="p-4">Just Travel</th>
                    <th className="p-4">A Typical Booking Site</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {COMPARISON.map(([feat, jt, diy]) => (
                    <tr key={feat}>
                      <td className="p-4 font-bold text-[#102A43]">{feat}</td>
                      <td className="p-4 text-[#15803D] font-semibold">
                        <Check className="w-4 h-4 inline mr-1.5" /> {jt}
                      </td>
                      <td className="p-4 text-[#64748B]">{diy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-center mt-8">
              <Link href="/plan-my-trip" className="jt-btn-primary">Experience the Difference</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
