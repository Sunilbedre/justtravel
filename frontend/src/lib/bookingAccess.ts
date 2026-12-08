import { API_BASE } from "./api";

// Booking refs are guessable, so the API also requires the booking's secret token.
// It is sent in a request header. Links carry it after "#", which browsers never send to a server.
const storageKey = (ref: string) => `jt_booking_${ref}`;

export function rememberBookingToken(ref: string, token?: string) {
  if (token) localStorage.setItem(storageKey(ref), token);
}

export function bookingHeaders(ref: string): Record<string, string> {
  const token = localStorage.getItem(storageKey(ref));
  return token ? { "X-Booking-Token": token } : {};
}

/** Saves a token that arrived in the link, then removes it from the address bar. */
export function claimBookingTokenFromUrl(ref: string) {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
  if (!token) return;
  rememberBookingToken(ref, token);
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

export async function downloadBookingPdf(ref: string, kind: "voucher" | "invoice") {
  const res = await fetch(`${API_BASE}/bookings/${ref}/${kind}.pdf`, { headers: bookingHeaders(ref) });
  if (!res.ok) throw new Error(`Could not download the ${kind}. Please try again.`);

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = `${ref}-${kind}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
