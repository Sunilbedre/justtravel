import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Honeymoon Packages from Bangalore",
  description: "Private honeymoon escapes from Bengaluru across Maldives overwater villas, Thailand islands, Phu Quoc, and Europe.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "Honeymoon Packages from Bangalore",
        h1: "Honeymoon Packages from Bangalore",
        intro: "Intimate, thoughtfully paced journeys for two across the Maldives, Krabi & Phuket, Phu Quoc & Da Nang, and Iceland.",
        query: "holiday_type=honeymoon",
        ctaHref: "/plan-my-trip?experience=Honeymoon",
        ctaLabel: "Design Our Honeymoon",
        answerBlocks: [
          { q: "Which honeymoon destinations offer visa-free or easy-visa travel from Bengaluru?", a: "The Maldives offers a free visa on arrival for Indian passport holders, and Thailand and Vietnam offer streamlined entry options." },
        ],
      }}
    />
  );
}
