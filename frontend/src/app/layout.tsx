import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import AnalyticsScripts from "@/components/AnalyticsScripts";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://just-travel.in"),
  title: {
    default: "Just Travel | Explore • Experience • Cherish — Customised Holidays & Group Tours",
    template: "%s | Just Travel",
  },
  description:
    "Discover extraordinary destinations, handpicked stays, fixed Bengaluru group departures, and tailor-made international holiday packages with Just Travel.",
  icons: {
    icon: "/media/brand/icon-192.png",
    apple: "/media/brand/icon-192.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Just Travel",
    title: "Just Travel | Your Next Adventure Starts Here",
    description:
      "Personalised holiday planning, fixed group departures from Bengaluru, and boutique travel commerce.",
    images: ["/media/brand/hero-coastal.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": ["Organization", "TravelAgency"],
    name: "Just Travel",
    url: "https://just-travel.in",
    logo: "https://just-travel.in/media/brand/logo.png",
    slogan: "EXPLORE • EXPERIENCE • CHERISH",
    email: "info@just-travel.in",
    telephone: ["+91-96060-82001", "+91-96060-75001"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "T2, 3rd Floor, Gem Plaza, Infantry Road",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560001",
      addressCountry: "IN",
    },
  };

  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#475569]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        {children}
        <AnalyticsScripts />
      </body>
    </html>
  );
}
