import type { Metadata } from "next";
import SeoLandingView from "@/components/SeoLandingView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dubai Holiday Packages & Abu Dhabi Tours",
  description: "Explore Dubai 4N/5D, 5N/6D and Bengaluru Group Departure packages with Burj Khalifa, Marina Dhow Cruise, Desert Safari and Abu Dhabi.",
};

export default function Page() {
  return (
    <SeoLandingView
      config={{
        title: "Dubai Holiday Packages",
        h1: "Dubai Holiday Packages & Abu Dhabi Tours",
        intro: "Discover Dubai's skyline, Burj Khalifa 124th/125th floors, Desert Safari BBQ dinners, Miracle Garden, Global Village, and Abu Dhabi excursions.",
        query: "destination=dubai",
        ctaHref: "/plan-my-trip?destination=Dubai&departure_city=Bengaluru",
        ctaLabel: "Plan Dubai Holiday",
        answerBlocks: [
          { q: "What is the best time to visit Dubai?", a: "November through March offers pleasant weather when outdoor highlights like Global Village and Dubai Miracle Garden are open." },
        ],
      }}
    />
  );
}
