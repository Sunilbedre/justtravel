import React from "react";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Just Travel collects, protects, processes and safeguards your personal travel and booking information.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white py-12">
        <div className="jt-container max-w-4xl space-y-6 text-[#475569]">
          <h1 className="jt-inner-h1">Privacy Policy</h1>
          <section className="space-y-3">
            <h2 className="jt-h3">Purpose</h2>
            <p>
              At Just-Travel.in, we value your privacy and are committed to protecting the personal information you share with us. This Privacy Policy explains how we collect, use, store, process, disclose, and safeguard your personal information when you access our website or use our travel-related products and services.
            </p>
          </section>
          <section className="space-y-3">
            <h2 className="jt-h3">Applicability & Consent</h2>
            <p>
              This Privacy Policy applies to all visitors, customers, and users who access our website, submit travel inquiries, book travel services, purchase holiday packages, or communicate with us through our website, email, telephone, WhatsApp, or social channels. By voluntarily providing your personal information, you consent to its collection and processing solely for fulfilling your requested travel services.
            </p>
          </section>
          <section className="space-y-3">
            <h2 className="jt-h3">Information We Collect</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Personal Information:</strong> Full name, gender, date of birth, nationality, passport details, contact number, email address, residential or mailing address, and emergency contact details.</li>
              <li><strong>Payment & Billing Information:</strong> Billing address, GST details (if applicable), transaction confirmations. Card details are processed securely through Razorpay and are not stored by Just Travel.</li>
              <li><strong>Travel & Visa Assistance Information:</strong> Booking history, accommodation/meal preferences, and supporting documents required by embassies, consulates, airlines, hotels, or insurance providers.</li>
              <li><strong>Private Document Security:</strong> Passports, visas, and identification documents uploaded to your Customer Portal are encrypted at rest on private storage and never exposed via public URLs.</li>
            </ul>
          </section>
          <section className="space-y-3">
            <h2 className="jt-h3">Contact</h2>
            <p>Just Travel • T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru, Karnataka – 560001 • info@just-travel.in</p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
