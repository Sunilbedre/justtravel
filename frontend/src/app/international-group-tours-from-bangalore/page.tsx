import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "International Group Tours from Bangalore",
  description: "Join Just Travel's fixed departure international group tours departing Bengaluru with confirmed itineraries and seat availability.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "International Group Tours from Bangalore",
        h1: "International Group Tours from Bangalore",
        intro: "Travel with like-minded companions on Just Travel's Bengaluru group departures to Vietnam and Dubai & Abu Dhabi.",
        query: "holiday_type=group-tours",
        ctaHref: "/group-tours",
        ctaLabel: "View Live Seat Availability",
        answerBlocks: [
          { q: "How much deposit is required to reserve a group tour seat?", a: "A booking deposit of ₹25,000 per person secures your seat on any confirmed group departure." },
        ],
      }}
    />
  );
}
