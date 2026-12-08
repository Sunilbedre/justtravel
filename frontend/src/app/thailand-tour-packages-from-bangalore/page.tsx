import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Thailand Tour Packages from Bangalore",
  description: "Curated Thailand holiday packages from Bengaluru for Phuket, Krabi, Pattaya and Bangkok.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "Thailand Tour Packages from Bangalore",
        h1: "Thailand Tour Packages from Bangalore",
        intro: "Island-hopping escapes in Phuket & Krabi and 5-star Pattaya & Bangkok itineraries with Phi Phi Island tours and private transfers.",
        query: "destination=thailand",
        ctaHref: "/plan-my-trip?destination=Thailand&departure_city=Bengaluru",
        ctaLabel: "Plan Thailand Holiday",
        answerBlocks: [
          { q: "Which Thailand destinations can I combine from Bengaluru?", a: "Choose Krabi & Phuket (4N/5D or 5N/6D) for beaches and Phi Phi Island excursions, or Pattaya & Bangkok (4N/5D) for 5-star stays and Coral Island." },
        ],
      }}
    />
  );
}
