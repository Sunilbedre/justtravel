"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

export default function AnalyticsScripts() {
  const [consent, setConsent] = useState<"unknown" | "accepted" | "declined">("accepted");
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("jt_analytics_consent");
    if (!stored) {
      setShowBanner(true);
    } else if (stored === "declined") {
      setConsent("declined");
    }
  }, []);

  const ga4 = process.env.NEXT_PUBLIC_GA4_ID;
  const gtm = process.env.NEXT_PUBLIC_GTM_ID;
  const metaPixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const clarity = process.env.NEXT_PUBLIC_CLARITY_ID;

  return (
    <>
      {consent !== "declined" && ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
          <Script id="jt-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`}
          </Script>
        </>
      )}

      {consent !== "declined" && gtm && (
        <Script id="jt-gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}

      {consent !== "declined" && metaPixel && (
        <Script id="jt-meta" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}
        </Script>
      )}

      {consent !== "declined" && clarity && (
        <Script id="jt-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}
        </Script>
      )}

      {showBanner && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40 bg-white border border-[#E2E8F0] rounded-xl shadow-xl p-4 flex flex-col gap-3">
          <p className="text-xs text-[#475569] leading-relaxed">
            We use cookies and analytics to improve holiday discovery and conversion tracking. No sensitive traveller or passport details are ever shared with analytics providers.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("jt_analytics_consent", "declined");
                setConsent("declined");
                setShowBanner(false);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#102A43] cursor-pointer"
            >
              Decline Analytics
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("jt_analytics_consent", "accepted");
                setConsent("accepted");
                setShowBanner(false);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#167BB8] text-white text-xs font-semibold cursor-pointer"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
