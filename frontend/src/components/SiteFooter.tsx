import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, ShieldCheck } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="bg-[#103354] text-white pt-16 pb-10">
      <div className="jt-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/15">
          {/* Column 1: Brand introduction & logo */}
          <div className="lg:col-span-1 space-y-4">
            <div className="inline-block bg-white rounded-lg px-3 py-2">
              <img
                src="/media/brand/logo.png"
                alt="Just Travel"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[#F4B544] uppercase">
              EXPLORE • EXPERIENCE • CHERISH
            </p>
            <p className="text-[15px] text-white/80 leading-relaxed">
              Personalised holidays, hosted Bengaluru group departures, and end-to-end corporate travel crafted around the way you love to travel.
            </p>
          </div>

          {/* Column 2: Popular destinations */}
          <div>
            <h4 className="text-[17px] font-semibold text-white mb-4">Popular Destinations</h4>
            <ul className="space-y-2.5 text-[15px] text-white/80">
              <li><Link href="/destinations/vietnam" className="hover:text-[#F4B544] transition-colors">Vietnam</Link></li>
              <li><Link href="/destinations/thailand" className="hover:text-[#F4B544] transition-colors">Thailand</Link></li>
              <li><Link href="/destinations/dubai" className="hover:text-[#F4B544] transition-colors">Dubai & Abu Dhabi</Link></li>
              <li><Link href="/destinations/malaysia" className="hover:text-[#F4B544] transition-colors">Malaysia</Link></li>
              <li><Link href="/destinations/sri-lanka" className="hover:text-[#F4B544] transition-colors">Sri Lanka</Link></li>
              <li><Link href="/destinations/london" className="hover:text-[#F4B544] transition-colors">London</Link></li>
              <li><Link href="/destinations/europe" className="hover:text-[#F4B544] transition-colors">Europe Highlights</Link></li>
            </ul>
          </div>

          {/* Column 3: Holiday experiences */}
          <div>
            <h4 className="text-[17px] font-semibold text-white mb-4">Holiday Experiences</h4>
            <ul className="space-y-2.5 text-[15px] text-white/80">
              <li><Link href="/experiences/honeymoon-escapes" className="hover:text-[#F4B544] transition-colors">Honeymoon Escapes</Link></li>
              <li><Link href="/experiences/family-adventures" className="hover:text-[#F4B544] transition-colors">Family Adventures</Link></li>
              <li><Link href="/experiences/luxury-staycations" className="hover:text-[#F4B544] transition-colors">Luxury Staycations</Link></li>
              <li><Link href="/experiences/beach-holidays" className="hover:text-[#F4B544] transition-colors">Beach Holidays</Link></li>
              <li><Link href="/group-tours" className="hover:text-[#F4B544] transition-colors">Fixed Group Departures</Link></li>
              <li><Link href="/experiences/cruise-holidays" className="hover:text-[#F4B544] transition-colors">Cruise Holidays</Link></li>
              <li><Link href="/corporate-travel" className="hover:text-[#F4B544] transition-colors">Corporate & MICE</Link></li>
            </ul>
          </div>

          {/* Column 4: Travel services */}
          <div>
            <h4 className="text-[17px] font-semibold text-white mb-4">Travel Services</h4>
            <ul className="space-y-2.5 text-[15px] text-white/80">
              <li><Link href="/plan-my-trip" className="hover:text-[#F4B544] transition-colors">Custom Holiday Planner</Link></li>
              <li><Link href="/services/visa-assistance" className="hover:text-[#F4B544] transition-colors">Visa Assistance</Link></li>
              <li><Link href="/services/flights-transfers" className="hover:text-[#F4B544] transition-colors">Flights & Transfers</Link></li>
              <li><Link href="/services/travel-insurance" className="hover:text-[#F4B544] transition-colors">Travel Insurance</Link></li>
              <li><Link href="/services/24-7-concierge" className="hover:text-[#F4B544] transition-colors">24/7 Concierge</Link></li>
              <li><Link href="/guides" className="hover:text-[#F4B544] transition-colors">Travel Guides</Link></li>
              <li><Link href="/about-us" className="hover:text-[#F4B544] transition-colors">About Us & Why Us</Link></li>
            </ul>
          </div>

          {/* Column 5: Contact & customer support */}
          <div>
            <h4 className="text-[17px] font-semibold text-white mb-4">Contact & Support</h4>
            <ul className="space-y-3 text-[15px] text-white/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F4B544] shrink-0 mt-1" />
                <span>T2, 3rd Floor, Gem Plaza, Infantry Road, Bengaluru, Karnataka – 560001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F4B544] shrink-0" />
                <div className="flex flex-col">
                  <a href="tel:+919606082001" className="hover:text-[#F4B544]">+91 96060 82001</a>
                  <a href="tel:+919606075001" className="hover:text-[#F4B544]">+91 96060 75001</a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F4B544] shrink-0" />
                <a href="mailto:info@just-travel.in" className="hover:text-[#F4B544]">info@just-travel.in</a>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-xs text-white/70 flex items-center gap-1.5 mb-2">
                <ShieldCheck className="w-4 h-4 text-[#16A6AC]" />
                Secured Payments via Razorpay
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-white/85">
                <span className="px-2 py-0.5 rounded bg-white/10">UPI</span>
                <span className="px-2 py-0.5 rounded bg-white/10">Visa</span>
                <span className="px-2 py-0.5 rounded bg-white/10">Mastercard</span>
                <span className="px-2 py-0.5 rounded bg-white/10">RuPay</span>
                <span className="px-2 py-0.5 rounded bg-white/10">NetBanking</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Links Row */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[14px] text-white/75">
          <p>© {new Date().getFullYear()} Just Travel. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link>
            <Link href="/charges-cancellation-policy" className="hover:text-white transition-colors">Charges & Cancellation Policy</Link>
            <Link href="/contact-us" className="hover:text-white transition-colors">Contact Us</Link>
            <Link href="/admin" className="hover:text-white transition-colors text-white/50">Staff Console</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
