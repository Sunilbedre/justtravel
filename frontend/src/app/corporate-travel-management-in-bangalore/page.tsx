import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corporate Travel Management in Bangalore",
  description: "Corporate retreats, incentive travel, conferences and MICE management by Just Travel in Bengaluru.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "Corporate Travel Management in Bangalore",
        h1: "Corporate Travel Management & MICE in Bangalore",
        intro: "End-to-end corporate offsites, incentive tours, executive travel and conference coordination managed from Infantry Road, Bengaluru.",
        query: "tour_type=group",
        ctaHref: "/corporate-travel",
        ctaLabel: "Submit Corporate Brief",
        answerBlocks: [
          { q: "Does Just Travel support GST invoicing for corporate bookings?", a: "Yes, our checkout and quotation workflows capture corporate entity details and GSTIN for compliant tax invoicing." },
        ],
      }}
    />
  );
}
