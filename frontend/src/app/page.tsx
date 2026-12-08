import React from "react";
import { apiFetch } from "@/lib/api";
import type {
  Coupon,
  Departure,
  Destination,
  Guide,
  PackageCategory,
  Review,
  ServiceItem,
  TravelPackage,
} from "@/lib/types";
import HomepageClient from "@/components/HomepageClient";

export const dynamic = "force-dynamic";

interface HomepagePayload {
  destinations: Destination[];
  packages: TravelPackage[];
  departures: Departure[];
  experiences: PackageCategory[];
  offers: Coupon[];
  reviews: Review[];
  guides: Guide[];
  services: ServiceItem[];
}

export default async function HomePage() {
  const data = await apiFetch<HomepagePayload>("/homepage");

  return (
    <HomepageClient
      destinations={data.destinations}
      packages={data.packages}
      departures={data.departures}
      experiences={data.experiences}
      offers={data.offers}
      reviews={data.reviews}
      guides={data.guides}
    />
  );
}
