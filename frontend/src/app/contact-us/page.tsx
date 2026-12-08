import React from "react";
import type { Metadata } from "next";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/api";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import QuickEnquiryBox from "@/components/QuickEnquiryBox";

export const metadata: Metadata = {
  title: "Contact Us | Start Your Travel Story With Just Travel",
  description:
    "Reach Just Travel at T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru – 560001. Call +91 96060 82001 / +91 96060 75001 or email info@just-travel.in.",
};

export default function ContactUsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC]">
        <section className="bg-[#103354] text-white py-14">
          <div className="jt-container">
            <h1 className="jt-inner-h1 !text-white mb-2">Start Your Travel Story With Us</h1>
            <p className="text-lg text-white/85">Our Bengaluru travel specialists are ready to assist you.</p>
          </div>
        </section>

        <section className="jt-section">
          <div className="jt-container grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-5">
              <div className="jt-card p-6 flex items-start gap-4">
                <MapPin className="w-6 h-6 text-[#167BB8] shrink-0 mt-1" />
                <div>
                  <h2 className="font-bold text-[#102A43]">Office Address</h2>
                  <p className="text-[#475569] mt-1">T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru, Karnataka – 560001</p>
                </div>
              </div>
              <div className="jt-card p-6 flex items-start gap-4">
                <Phone className="w-6 h-6 text-[#167BB8] shrink-0 mt-1" />
                <div>
                  <h2 className="font-bold text-[#102A43]">Phone Numbers</h2>
                  <p className="text-[#475569] mt-1">
                    <a href="tel:+919606082001" className="hover:text-[#167BB8] font-semibold">+91 96060 82001</a> /{" "}
                    <a href="tel:+919606075001" className="hover:text-[#167BB8] font-semibold">+91 96060 75001</a>
                  </p>
                </div>
              </div>
              <div className="jt-card p-6 flex items-start gap-4">
                <Mail className="w-6 h-6 text-[#167BB8] shrink-0 mt-1" />
                <div>
                  <h2 className="font-bold text-[#102A43]">Email Address</h2>
                  <p className="text-[#475569] mt-1">
                    <a href="mailto:info@just-travel.in" className="hover:text-[#167BB8] font-semibold">info@just-travel.in</a>
                  </p>
                </div>
              </div>
              <a
                href={whatsappLink("Hi Just Travel, I would like to connect with a travel expert.")}
                target="_blank"
                rel="noopener noreferrer"
                className="jt-btn-primary !bg-[#15803D] w-full"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp (+91 96060 75001)
              </a>
            </div>

            <QuickEnquiryBox title="Get in Touch" subtitle="Send us a message and a consultant will respond promptly." enquiryType="contact" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
