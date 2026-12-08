import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customised International Holiday Packages",
  description: "Tailor-made international holidays crafted by a dedicated travel expert around your dates, stays and pace.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "Customised International Holiday Packages",
        h1: "Customised International Holiday Packages",
        intro: "Every itinerary can be personalised around your preferred hotels, flight departures, room types and sightseeing pace.",
        query: "tour_type=private",
        ctaHref: "/plan-my-trip",
        ctaLabel: "Start 7-Step Trip Planner",
        answerBlocks: [
          { q: "How does customised holiday quotation work?", a: "Submit your preferences via our 7-step planner. Your assigned consultant prepares a versioned quotation with branded PDF and online deposit acceptance." },
        ],
      }}
    />
  );
}
