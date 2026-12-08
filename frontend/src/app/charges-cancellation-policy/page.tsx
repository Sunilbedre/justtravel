import React from "react";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Charges & Cancellation Policy",
  description: "Just Travel booking deposit terms, cancellation charge slabs, visa refusal terms, and refund timelines.",
};

export default function CancellationPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white py-12">
        <div className="jt-container max-w-4xl space-y-6 text-[#475569]">
          <h1 className="jt-inner-h1">Charges & Cancellation Policy</h1>
          <p className="text-sm text-[#64748B]">Effective Date: July 15, 2026</p>

          <section className="space-y-2">
            <h2 className="jt-h3">1. Booking Confirmation & Initial Deposit</h2>
            <p>
              A <strong>non-refundable booking deposit of ₹25,000 per person</strong> is required to confirm any tour package. Bookings are confirmed only after receipt of the required deposit. The booking deposit is strictly non-refundable under all circumstances, including voluntary cancellations or visa refusals, unless otherwise required by applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="jt-h3">2. Customer-Initiated Cancellation Policy</h2>
            <p>All cancellation requests must be submitted in writing via email to info@just-travel.in.</p>
            <div className="jt-card overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#103354] text-white">
                  <tr>
                    <th className="p-3.5">Cancellation Period</th>
                    <th className="p-3.5">Cancellation Charges</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr><td className="p-3.5 font-semibold">90 days or more before departure</td><td className="p-3.5">25% of the total tour cost</td></tr>
                  <tr><td className="p-3.5 font-semibold">60–89 days before departure</td><td className="p-3.5">50% of the total tour cost (excluding the non-refundable ₹25,000 booking deposit)</td></tr>
                  <tr><td className="p-3.5 font-semibold">45–59 days before departure</td><td className="p-3.5">75% of the total tour cost (excluding the non-refundable ₹25,000 booking deposit)</td></tr>
                  <tr><td className="p-3.5 font-semibold">Less than 45 days before departure</td><td className="p-3.5">100% of the total tour cost (no refund)</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="jt-h3">3. Visa & Immigration Policy</h2>
            <p>
              Once a visa has been approved, the booking becomes non-cancellable and non-refundable. In the event of a visa refusal, the non-refundable booking deposit of ₹25,000 per person is retained and any remaining eligible amount is refunded after deducting visa fees and non-recoverable expenses incurred.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="jt-h3">4. Refund Processing</h2>
            <p>
              Eligible refunds are processed to the original mode of payment subject to deduction of non-refundable deposits, visa fees, airline/hotel cancellation charges, service fees, and applicable forex charges as per supplier processing timelines.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
