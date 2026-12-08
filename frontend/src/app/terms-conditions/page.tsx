import React from "react";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms & Conditions governing bookings, payments, travel documents, and services provided by Just Travel.",
};

export default function TermsConditionsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white py-12">
        <div className="jt-container max-w-4xl space-y-6 text-[#475569]">
          <h1 className="jt-inner-h1">Terms & Conditions</h1>
          <p>
            Welcome to the official website of Just Travel. By accessing, browsing, or using our website and travel services, you confirm that you are at least 18 years of age and agree to be bound by these Terms & Conditions, together with our Privacy Policy and Charges & Cancellation Policy.
          </p>
          <h2 className="jt-h3">Booking Policy</h2>
          <p>
            All bookings are subject to availability and confirmation by the respective airlines, hotels, resorts, cruise operators, transport providers, and activity operators. Customers must provide accurate legal names, dates of birth, nationality, passport details (where applicable), and contact details.
          </p>
          <h2 className="jt-h3">Pricing & Payment</h2>
          <p>
            Prices are subject to availability and may change until the booking is confirmed. Full or partial payment (booking deposit) may be required depending on package or supplier terms. Additional charges including GST, TCS, visa fees, foreign exchange fluctuations, and service charges may apply where applicable.
          </p>
          <h2 className="jt-h3">Travel Documents & Visa Requirements</h2>
          <p>
            Travelers are responsible for ensuring valid passports, visas for destination and transit countries, permits, and health clearances. Just Travel acts as a travel facilitator and cannot be held liable for embassy visa refusals or immigration decisions.
          </p>
          <h2 className="jt-h3">Limitation of Liability & Force Majeure</h2>
          <p>
            Just Travel acts as an intermediary between travelers and third-party service providers (airlines, hotels, cruises, transport, visa agencies). Just Travel shall not be liable for delays, cancellations, or disruptions caused by weather, natural disasters, airline schedule changes, government restrictions, or force majeure events.
          </p>
          <h2 className="jt-h3">Governing Law & Contact</h2>
          <p>
            Governed by the laws of India. Registered Office: T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru, Karnataka – 560001, India • info@just-travel.in • +91 96060 82001 / +91 96060 75001.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
