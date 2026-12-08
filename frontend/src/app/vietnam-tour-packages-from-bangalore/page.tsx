import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vietnam Tour Packages from Bangalore",
  description: "Vietnam tour packages and Bengaluru fixed group departures covering Hanoi, Ha Long Bay, Ninh Binh, Da Nang, Hoi An and Phu Quoc.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "Vietnam Tour Packages from Bangalore",
        h1: "Vietnam Tour Packages from Bangalore",
        intro: "Explore hosted group departures from Bengaluru (including return international & domestic flights) alongside 5N to 8N private Vietnam itineraries.",
        query: "destination=vietnam",
        ctaHref: "/plan-my-trip?destination=Vietnam&departure_city=Bengaluru",
        ctaLabel: "Customise Vietnam Trip",
        answerBlocks: [
          { q: "Are flights from Bengaluru included in Vietnam packages?", a: "Our Vietnam Group Departure (11 Jan 2027, ₹1,25,000) includes return international flights from Bengaluru plus the Hanoi–Da Nang domestic flight. Land-only packages exclude international airfare unless stated." },
          { q: "Do Indian travellers need a Vietnam visa?", a: "Yes, an e-Visa is required. Several Just Travel Vietnam itineraries include Vietnam visa assistance or full e-Visa coverage." },
        ],
      }}
    />
  );
}
