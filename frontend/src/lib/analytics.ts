"use client";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export type AnalyticsEvent =
  | "holiday_search"
  | "package_view"
  | "filter_usage"
  | "wishlist_add"
  | "itinerary_download"
  | "enquiry_submit"
  | "whatsapp_click"
  | "phone_click"
  | "checkout_initiate"
  | "booking_request"
  | "payment_success"
  | "purchase";

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("jt_analytics_consent") !== "declined";
}

export function trackEvent(
  event: AnalyticsEvent,
  params: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;

  // Strip any accidental PII keys before dispatching to ad/analytics platforms
  const sanitized: Record<string, string | number | boolean | undefined> = {};
  const blockedKeys = ["email", "phone", "passport", "address", "gst", "name"];
  for (const [k, v] of Object.entries(params)) {
    if (!blockedKeys.some((b) => k.toLowerCase().includes(b))) {
      sanitized[k] = v;
    }
  }

  const eventId = `jt_${event}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (window.dataLayer) {
    window.dataLayer.push({ event, event_id: eventId, ...sanitized });
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", event, { ...sanitized, event_id: eventId });
  }
  if (typeof window.fbq === "function") {
    const metaMap: Partial<Record<AnalyticsEvent, string>> = {
      package_view: "ViewContent",
      wishlist_add: "AddToWishlist",
      enquiry_submit: "Lead",
      checkout_initiate: "InitiateCheckout",
      purchase: "Purchase",
    };
    const metaEvent = metaMap[event];
    if (metaEvent) {
      window.fbq("track", metaEvent, sanitized, { eventID: eventId });
    }
  }
}

export function getUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const sp = new URLSearchParams(window.location.search);
  return {
    utm_source: sp.get("utm_source") || "",
    utm_medium: sp.get("utm_medium") || "",
    utm_campaign: sp.get("utm_campaign") || "",
    landing_page_url: window.location.href,
  };
}
