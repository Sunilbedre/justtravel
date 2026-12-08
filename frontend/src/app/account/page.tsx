"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  KeyRound,
  Briefcase,
  FileText,
  Upload,
  Download,
  Heart,
  LifeBuoy,
  User,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { apiFetch, formatINR } from "@/lib/api";
import { downloadBookingPdf, rememberBookingToken } from "@/lib/bookingAccess";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface DashboardData {
  customer: { id: number; name: string; email?: string; phone?: string; city?: string; billing_address?: string; gst_company?: string; gstin?: string };
  upcoming_trips: Array<{ id: number; booking_ref: string; access_token: string; status: string; total_amount: number; paid_amount?: number; balance_amount?: number; travel_date?: string; package?: { title: string; slug: string } }>;
  booking_requests: Array<{ id: number; booking_ref: string; access_token: string; status: string; total_amount: number; paid_amount?: number; balance_amount?: number; package?: { title: string; slug: string } }>;
  past_bookings: Array<{ id: number; booking_ref: string; access_token: string; status: string; total_amount: number; paid_amount?: number; balance_amount?: number; package?: { title: string; slug: string } }>;
  quotations: Array<{ id: number; reference_code: string; access_token: string; title: string; status: string; total_amount: number }>;
  saved_packages: Array<{ id: number; title: string; slug: string; base_price_per_person: number }>;
  documents: Array<{ id: number; document_type: string; original_filename: string; is_verified: boolean; created_at: string }>;
  support_requests: Array<{ id: number; subject: string; status: string; created_at: string }>;
}

export default function CustomerAccountPage() {
  const [token, setToken] = useState<string>("");
  const [identifier, setIdentifier] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [otp, setOtp] = useState("");
  const [authError, setAuthError] = useState("");
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [tab, setTab] = useState("bookings");

  // Upload & support states
  const [docType, setDocType] = useState("passport");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [supSubject, setSupSubject] = useState("");
  const [supMessage, setSupMessage] = useState("");
  const [notice, setNotice] = useState("");

  const loadDashboard = useCallback(async (tok: string) => {
    try {
      const res = await apiFetch<DashboardData>("/customer/dashboard", { token: tok });
      [...res.upcoming_trips, ...res.booking_requests, ...res.past_bookings].forEach((b) =>
        rememberBookingToken(b.booking_ref, b.access_token)
      );
      setDash(res);
    } catch {
      localStorage.removeItem("jt_customer_token");
      setToken("");
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("jt_customer_token");
    if (saved) {
      setToken(saved);
      loadDashboard(saved);
    }
  }, [loadDashboard]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await apiFetch<{ message: string; dev_otp?: string }>("/customer/auth/request-otp", {
        method: "POST",
        body: JSON.stringify({ identifier }),
      });
      setOtpSent(true);
      if (res.dev_otp) setDevOtpHint(res.dev_otp);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Failed to send OTP.");
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await apiFetch<{ token: string }>("/customer/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ identifier, otp }),
      });
      localStorage.setItem("jt_customer_token", res.token);
      setToken(res.token);
      await loadDashboard(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid OTP.");
    }
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile || !token) return;
    const fd = new FormData();
    fd.append("document_type", docType);
    fd.append("file", docFile);
    await apiFetch("/customer/documents", { method: "POST", body: fd, token });
    setDocFile(null);
    setNotice("Document encrypted and uploaded privately.");
    await loadDashboard(token);
  };

  const handleDownloadSignedDoc = async (id: number) => {
    const res = await apiFetch<{ download_url: string }>(`/customer/documents/${id}/signed-url`, { token });
    window.open(res.download_url, "_blank", "noopener,noreferrer");
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/customer/support-requests", {
      method: "POST",
      token,
      body: JSON.stringify({ subject: supSubject, message: supMessage }),
    });
    setSupSubject("");
    setSupMessage("");
    setNotice("Support request submitted.");
    await loadDashboard(token);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dash) return;
    await apiFetch("/customer/profile", {
      method: "PUT",
      token,
      body: JSON.stringify(dash.customer),
    });
    setNotice("Profile updated.");
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F5F8FC] py-12">
        <div className="jt-container">
          {!token || !dash ? (
            <div className="max-w-md mx-auto jt-card p-8">
              <div className="w-12 h-12 rounded-xl bg-[#167BB8]/10 text-[#167BB8] flex items-center justify-center mb-4">
                <KeyRound className="w-6 h-6" />
              </div>
              <h1 className="jt-h3 mb-1">Customer Account & My Bookings</h1>
              <p className="text-sm text-[#475569] mb-6">
                Sign in securely with your email address or mobile number using a one-time passcode.
              </p>

              {authError && <div className="p-3 rounded-lg bg-red-50 text-sm text-[#DC2626] mb-4">{authError}</div>}

              {!otpSent ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Email or Mobile Number</label>
                    <input
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com or +91 98XXX XXXXX"
                      className="jt-input"
                    />
                  </div>
                  <button type="submit" className="jt-btn-primary w-full">Send Verification Code</button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  {devOtpHint && (
                    <div className="p-3 rounded-lg bg-[#F5F8FC] border border-[#167BB8]/30 text-xs text-[#103354]">
                      Local Verification Code: <strong>{devOtpHint}</strong>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-semibold text-[#102A43] mb-1">Enter 6-Digit OTP</label>
                    <input
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-digit code"
                      className="jt-input tracking-widest text-center font-bold"
                    />
                  </div>
                  <button type="submit" className="jt-btn-primary w-full">Verify & Sign In</button>
                  <button type="button" onClick={() => setOtpSent(false)} className="text-xs text-[#167BB8] font-semibold w-full text-center">
                    Use a different email/mobile
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="jt-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#167BB8]">Customer Portal</p>
                  <h1 className="jt-h3">Welcome, {dash.customer.name}</h1>
                  <p className="text-sm text-[#64748B]">{dash.customer.email || dash.customer.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("jt_customer_token");
                    setToken("");
                    setDash(null);
                  }}
                  className="jt-btn-secondary !h-10 text-xs"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>

              {notice && <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-sm text-[#15803D]">{notice}</div>}

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "bookings", label: "My Bookings", icon: Briefcase },
                  { id: "quotations", label: "Quotations", icon: FileText },
                  { id: "documents", label: "Travel Documents Vault", icon: ShieldCheck },
                  { id: "saved", label: "Saved Packages", icon: Heart },
                  { id: "support", label: "Support", icon: LifeBuoy },
                  { id: "profile", label: "Profile", icon: User },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer ${
                      tab === t.id ? "bg-[#103354] text-white border-[#103354]" : "bg-white text-[#475569] border-[#E2E8F0]"
                    }`}
                  >
                    <t.icon className="w-4 h-4" /> {t.label}
                  </button>
                ))}
              </div>

              {tab === "bookings" && (
                <div className="space-y-4">
                  {[...dash.upcoming_trips, ...dash.booking_requests, ...dash.past_bookings].length === 0 ? (
                    <div className="jt-card p-8 text-center">
                      <p className="text-[#475569] mb-4">You have no bookings yet.</p>
                      <Link href="/holidays" className="jt-btn-primary">Explore Holiday Packages</Link>
                    </div>
                  ) : (
                    [...dash.upcoming_trips, ...dash.booking_requests, ...dash.past_bookings].map((b) => (
                      <div key={b.id} className="jt-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-bold text-[#167BB8]">{b.booking_ref} • {b.status.replace("_", " ").toUpperCase()}</div>
                          <h3 className="font-bold text-lg text-[#102A43]">{b.package?.title || "Custom Holiday"}</h3>
                          <div className="text-sm text-[#475569]">
                            Total: {formatINR(b.total_amount)} • Paid: {formatINR(b.paid_amount ?? 0)} • Balance: {formatINR(b.balance_amount ?? 0)}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Link href={`/checkout/${b.booking_ref}`} className="jt-btn-primary !h-10 text-xs">
                            View / Pay
                          </Link>
                          <button type="button" onClick={() => downloadBookingPdf(b.booking_ref, "voucher").catch((e: Error) => setNotice(e.message))} className="jt-btn-secondary !h-10 text-xs cursor-pointer">
                            <Download className="w-3.5 h-3.5" /> Voucher
                          </button>
                          <button type="button" onClick={() => downloadBookingPdf(b.booking_ref, "invoice").catch((e: Error) => setNotice(e.message))} className="jt-btn-secondary !h-10 text-xs cursor-pointer">
                            <Download className="w-3.5 h-3.5" /> Invoice
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "quotations" && (
                <div className="space-y-4">
                  {dash.quotations.length === 0 ? (
                    <div className="jt-card p-8 text-center text-[#475569]">No quotations assigned to your account yet.</div>
                  ) : (
                    dash.quotations.map((q) => (
                      <div key={q.id} className="jt-card p-5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-bold text-[#167BB8]">{q.reference_code} • {q.status.toUpperCase()}</div>
                          <div className="font-bold text-[#102A43]">{q.title}</div>
                          <div className="text-sm text-[#475569]">{formatINR(q.total_amount)}</div>
                        </div>
                        <Link href={`/quotations/${q.access_token}`} className="jt-btn-primary !h-10 text-xs">Open Quotation</Link>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "documents" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form onSubmit={handleUploadDoc} className="jt-card p-6 space-y-4">
                    <h3 className="font-bold text-[#102A43] flex items-center gap-2">
                      <Upload className="w-4 h-4 text-[#167BB8]" /> Upload Private Travel Document
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Passports, visas, and IDs are encrypted at rest on private storage and accessible only via expiring signed download URLs.
                    </p>
                    <select value={docType} onChange={(e) => setDocType(e.target.value)} className="jt-input">
                      <option value="passport">Passport Copy</option>
                      <option value="visa">Visa Document</option>
                      <option value="id_proof">Government ID</option>
                      <option value="insurance">Travel Insurance</option>
                    </select>
                    <input type="file" required onChange={(e) => setDocFile(e.target.files?.[0] || null)} className="text-sm" />
                    <button type="submit" className="jt-btn-primary w-full">Encrypt & Upload</button>
                  </form>

                  <div className="jt-card p-6 space-y-3">
                    <h3 className="font-bold text-[#102A43]">Your Stored Documents</h3>
                    {dash.documents.length === 0 ? (
                      <p className="text-sm text-[#64748B]">No travel documents uploaded.</p>
                    ) : (
                      dash.documents.map((doc) => (
                        <div key={doc.id} className="p-3 rounded-lg bg-[#F5F8FC] flex items-center justify-between gap-2 text-sm">
                          <div>
                            <div className="font-semibold text-[#102A43]">{doc.original_filename}</div>
                            <div className="text-xs text-[#64748B] uppercase">{doc.document_type}</div>
                          </div>
                          <button type="button" onClick={() => handleDownloadSignedDoc(doc.id)} className="jt-btn-secondary !h-9 !px-3 text-xs">
                            <Download className="w-3.5 h-3.5" /> Secure Download
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {tab === "saved" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {dash.saved_packages.map((p) => (
                    <Link key={p.id} href={`/packages/${p.slug}`} className="jt-card p-5 hover:border-[#167BB8]">
                      <div className="font-bold text-[#102A43]">{p.title}</div>
                      <div className="text-sm text-[#167BB8] mt-1">{formatINR(p.base_price_per_person)}</div>
                    </Link>
                  ))}
                  {dash.saved_packages.length === 0 && (
                    <div className="jt-card p-6 text-sm text-[#64748B]">Save packages using the heart icon on any holiday card.</div>
                  )}
                </div>
              )}

              {tab === "support" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form onSubmit={handleSupportSubmit} className="jt-card p-6 space-y-3">
                    <h3 className="font-bold text-[#102A43]">Raise a Support Request</h3>
                    <input required placeholder="Subject" value={supSubject} onChange={(e) => setSupSubject(e.target.value)} className="jt-input" />
                    <textarea required rows={3} placeholder="How can our concierge team assist?" value={supMessage} onChange={(e) => setSupMessage(e.target.value)} className="w-full p-3 border border-[#CBD5E1] rounded-lg text-sm" />
                    <button type="submit" className="jt-btn-primary">Submit Request</button>
                  </form>
                  <div className="jt-card p-6 space-y-3">
                    <h3 className="font-bold text-[#102A43]">Recent Support Tickets</h3>
                    {dash.support_requests.map((sr) => (
                      <div key={sr.id} className="p-3 rounded-lg bg-[#F5F8FC] text-sm flex justify-between">
                        <span className="font-semibold text-[#102A43]">{sr.subject}</span>
                        <span className="text-xs uppercase font-bold text-[#167BB8]">{sr.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "profile" && (
                <form onSubmit={handleProfileSave} className="jt-card p-6 max-w-xl space-y-4">
                  <h3 className="font-bold text-[#102A43]">Profile Details</h3>
                  <input value={dash.customer.name} onChange={(e) => setDash({ ...dash, customer: { ...dash.customer, name: e.target.value } })} className="jt-input" placeholder="Full Name" />
                  <input value={dash.customer.phone || ""} onChange={(e) => setDash({ ...dash, customer: { ...dash.customer, phone: e.target.value } })} className="jt-input" placeholder="Phone" />
                  <input value={dash.customer.city || ""} onChange={(e) => setDash({ ...dash, customer: { ...dash.customer, city: e.target.value } })} className="jt-input" placeholder="City" />
                  <input value={dash.customer.billing_address || ""} onChange={(e) => setDash({ ...dash, customer: { ...dash.customer, billing_address: e.target.value } })} className="jt-input" placeholder="Billing Address" />
                  <button type="submit" className="jt-btn-primary">Save Profile</button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
