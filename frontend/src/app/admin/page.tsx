"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Map,
  Package,
  CalendarDays,
  Inbox,
  FileSpreadsheet,
  CreditCard,
  AlertTriangle,
  Settings,
  Download,
  CheckCircle2,
  LogOut,
  Plus,
} from "lucide-react";
import { API_BASE, apiFetch, formatINR } from "@/lib/api";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface OverviewPayload {
  kpis: {
    total_enquiries: number;
    new_enquiries: number;
    pending_follow_ups: number;
    quotations_generated: number;
    accepted_quotations: number;
    confirmed_bookings: number;
    payments_received: number;
    outstanding_payments: number;
    upcoming_departures_count: number;
    seat_occupancy_percent: number;
    conversion_rate_percent: number;
    open_audit_flags: number;
  };
  upcoming_departures: Array<{ id: number; departure_date: string; available_seats: number; max_capacity: number; status: string; package?: { title: string } }>;
  destination_performance: Array<{ destination_text: string; enquiries_count: number }>;
  lead_source_performance: Array<{ source: string; count: number }>;
}

export default function AdminDashboardPage() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<AdminUser | null>(null);
  const [email, setEmail] = useState("admin@just-travel.in");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [packages, setPackages] = useState<Array<{ id: number; title: string; slug: string; base_price_per_person: number; booking_mode: string; is_active: boolean; destination?: { name: string } }>>([]);
  const [departures, setDepartures] = useState<Array<{ id: number; departure_date: string; return_date: string; departure_city: string; max_capacity: number; confirmed_bookings: number; available_seats: number; adult_price: number; status: string; package?: { title: string } }>>([]);
  const [enquiries, setEnquiries] = useState<Array<{ id: number; reference_code: string; enquiry_type: string; name: string; email: string; phone: string; destination_text?: string; adults: number; children: number; status: string; lead_source?: string }>>([]);
  const [quotations, setQuotations] = useState<Array<{ id: number; reference_code: string; access_token: string; title: string; customer_name: string; total_amount: number; status: string; current_version: number }>>([]);
  const [bookings, setBookings] = useState<Array<{ id: number; booking_ref: string; access_token: string; booking_mode: string; primary_name: string; total_amount: number; paid_amount: number; balance_amount: number; status: string; package?: { title: string } }>>([]);
  const [auditFlags, setAuditFlags] = useState<Array<{ id: number; source_url: string; source_page_title: string; severity: string; issue_summary: string; details: string; status: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: number; action: string; entity_type: string; entity_id?: number; created_at: string; user?: { name: string; role: string } }>>([]);
  const [coupons, setCoupons] = useState<Array<{ id: number; code: string; title: string; discount_type: string; discount_value: number; valid_until: string; is_active: boolean }>>([]);
  const [notice, setNotice] = useState("");

  // Quick Quotation Builder state
  const [qTitle, setQTitle] = useState("");
  const [qName, setQName] = useState("");
  const [qEmail, setQEmail] = useState("");
  const [qPhone, setQPhone] = useState("");
  const [qAdultPrice, setQAdultPrice] = useState(65000);
  const [qAdults, setQAdults] = useState(2);
  const [qTaxes, setQTaxes] = useState(6500);
  const [qEnquiryId, setQEnquiryId] = useState<number | null>(null);

  const loadAll = useCallback(async (tok: string) => {
    try {
      const me = await apiFetch<{ user: AdminUser }>("/admin/auth/me", { token: tok });
      setUser(me.user);
      const [ov, pkg, dep, enq, qtn, bkg, flg, cpn] = await Promise.all([
        apiFetch<OverviewPayload>("/admin/overview", { token: tok }),
        apiFetch<{ packages: typeof packages }>("/admin/packages", { token: tok }).catch(() => ({ packages: [] })),
        apiFetch<{ departures: typeof departures }>("/admin/departures", { token: tok }).catch(() => ({ departures: [] })),
        apiFetch<{ enquiries: { data: typeof enquiries } }>("/admin/enquiries", { token: tok }).catch(() => ({ enquiries: { data: [] } })),
        apiFetch<{ quotations: { data: typeof quotations } }>("/admin/quotations", { token: tok }).catch(() => ({ quotations: { data: [] } })),
        apiFetch<{ bookings: { data: typeof bookings } }>("/admin/bookings", { token: tok }).catch(() => ({ bookings: { data: [] } })),
        apiFetch<{ flags: typeof auditFlags }>("/admin/audit-flags", { token: tok }).catch(() => ({ flags: [] })),
        apiFetch<{ coupons: typeof coupons }>("/admin/coupons", { token: tok }).catch(() => ({ coupons: [] })),
      ]);
      setOverview(ov);
      setPackages(pkg.packages);
      setDepartures(dep.departures);
      setEnquiries(enq.enquiries.data || []);
      setQuotations(qtn.quotations.data || []);
      setBookings(bkg.bookings.data || []);
      setAuditFlags(flg.flags);
      setCoupons(cpn.coupons);
      if (me.user.role === "super_admin") {
        const al = await apiFetch<{ audit_logs: { data: typeof auditLogs } }>("/admin/audit-logs", { token: tok }).catch(() => ({ audit_logs: { data: [] } }));
        setAuditLogs(al.audit_logs.data || []);
      }
    } catch {
      localStorage.removeItem("jt_admin_token");
      setToken("");
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("jt_admin_token");
    if (saved) {
      setToken(saved);
      loadAll(saved);
    }
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    try {
      const res = await apiFetch<{ token: string; user: AdminUser }>("/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("jt_admin_token", res.token);
      setToken(res.token);
      setUser(res.user);
      await loadAll(res.token);
    } catch (err) {
      setLoginErr(err instanceof Error ? err.message : "Login failed.");
    }
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ quotation: { reference_code: string; access_token: string } }>("/admin/quotations", {
      method: "POST",
      token,
      body: JSON.stringify({
        enquiry_id: qEnquiryId,
        title: qTitle,
        customer_name: qName,
        customer_email: qEmail,
        customer_phone: qPhone,
        adults: qAdults,
        children: 0,
        adult_unit_price: qAdultPrice,
        taxes_amount: qTaxes,
        send_immediately: true,
        inclusions: ["Handpicked hotel accommodation", "Daily breakfast", "Airport transfers", "Sightseeing as per itinerary"],
        exclusions: ["International airfare unless specified", "Personal expenses"],
      }),
    });
    setNotice(`Created Quotation ${res.quotation.reference_code} — Customer link: /quotations/${res.quotation.access_token}`);
    setQTitle("");
    await loadAll(token);
  };

  if (!token || !user) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center p-4">
        <div className="jt-card p-8 w-full max-w-md space-y-5">
          <div>
            <img src="/media/brand/logo.png" alt="Just Travel" className="h-9 w-auto mb-3" />
            <h1 className="jt-h3">Just Travel Admin Console</h1>
            <p className="text-sm text-[#64748B]">Role-based access for consultants, sales, operations, finance & content managers.</p>
          </div>
          {loginErr && <div className="p-3 rounded-lg bg-red-50 text-sm text-[#DC2626]">{loginErr}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#102A43] mb-1">Staff Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="jt-input" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#102A43] mb-1">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="jt-input" placeholder="Enter staff password" />
            </div>
            <button type="submit" className="jt-btn-primary w-full">Sign In to Admin</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      <header className="bg-[#103354] text-white px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="font-bold text-lg">Just Travel Admin</span>
          <span className="px-2.5 py-0.5 rounded bg-white/15 text-xs font-semibold uppercase">{user.role.replace("_", " ")}</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden sm:inline">{user.name}</span>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("jt_admin_token");
              setToken("");
              setUser(null);
            }}
            className="inline-flex items-center gap-1.5 text-white/85 hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <div className="jt-container py-8 flex-1 w-full">
        {notice && (
          <div className="mb-5 p-4 rounded-xl bg-green-50 border border-green-200 text-sm text-[#15803D] flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} className="font-bold">×</button>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "enquiries", label: `Enquiries (${enquiries.length})`, icon: Inbox },
            { id: "quotations", label: `Quotations (${quotations.length})`, icon: FileSpreadsheet },
            { id: "bookings", label: `Bookings & Payments (${bookings.length})`, icon: CreditCard },
            { id: "departures", label: `Departures (${departures.length})`, icon: CalendarDays },
            { id: "packages", label: `Packages (${packages.length})`, icon: Package },
            { id: "coupons", label: `Coupons & Offers`, icon: Map },
            { id: "audit-flags", label: `Migration Audit Flags (${auditFlags.filter((f) => f.status === "open").length})`, icon: AlertTriangle },
            { id: "audit-logs", label: "Audit Trail", icon: Settings },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                tab === t.id ? "bg-[#167BB8] text-white border-[#167BB8]" : "bg-white text-[#102A43] border-[#E2E8F0]"
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW KPIs */}
        {tab === "overview" && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Enquiries", val: overview.kpis.total_enquiries, sub: `${overview.kpis.new_enquiries} new` },
                { label: "Quotations Generated", val: overview.kpis.quotations_generated, sub: `${overview.kpis.accepted_quotations} accepted` },
                { label: "Confirmed Bookings", val: overview.kpis.confirmed_bookings, sub: `${overview.kpis.conversion_rate_percent}% conv. rate` },
                { label: "Payments Received", val: formatINR(overview.kpis.payments_received), sub: `${formatINR(overview.kpis.outstanding_payments)} balance due` },
                { label: "Pending Follow-ups", val: overview.kpis.pending_follow_ups, sub: "Due within 24h" },
                { label: "Seat Occupancy", val: `${overview.kpis.seat_occupancy_percent}%`, sub: `${overview.kpis.upcoming_departures_count} upcoming departures` },
                { label: "Open Content Flags", val: overview.kpis.open_audit_flags, sub: "Migrated site conflicts" },
              ].map((k) => (
                <div key={k.label} className="jt-card p-5">
                  <div className="text-xs font-semibold text-[#64748B]">{k.label}</div>
                  <div className="text-2xl font-extrabold text-[#102A43] mt-1">{k.val}</div>
                  <div className="text-xs text-[#167BB8] mt-1">{k.sub}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <a href={`${API_BASE}/admin/reports/export/bookings`} className="jt-btn-secondary !h-10 text-xs">
                <Download className="w-4 h-4" /> Export Bookings CSV (Auth Required in Client)
              </a>
            </div>
          </div>
        )}

        {/* ENQUIRIES */}
        {tab === "enquiries" && (
          <div className="jt-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="p-3.5">Ref</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Destination</th>
                  <th className="p-3.5">Pax</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {enquiries.map((e) => (
                  <tr key={e.id}>
                    <td className="p-3.5 font-bold text-[#103354]">{e.reference_code}</td>
                    <td className="p-3.5 uppercase text-xs">{e.enquiry_type}</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-[#102A43]">{e.name}</div>
                      <div className="text-xs text-[#64748B]">{e.email} • {e.phone}</div>
                    </td>
                    <td className="p-3.5">{e.destination_text || "—"}</td>
                    <td className="p-3.5">{e.adults}A / {e.children}C</td>
                    <td className="p-3.5 font-semibold">{e.status}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setQEnquiryId(e.id);
                          setQTitle(`Custom ${e.destination_text || "Holiday"} Proposal`);
                          setQName(e.name);
                          setQEmail(e.email);
                          setQPhone(e.phone);
                          setQAdults(e.adults);
                          setTab("quotations");
                        }}
                        className="text-xs font-semibold text-[#167BB8] hover:underline cursor-pointer"
                      >
                        Build Quotation →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* QUOTATION BUILDER & LIST */}
        {tab === "quotations" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleCreateQuotation} className="jt-card p-6 space-y-3">
              <h3 className="font-bold text-[#102A43] flex items-center gap-2"><Plus className="w-4 h-4 text-[#167BB8]" /> Create Branded Quotation</h3>
              <input required placeholder="Quotation Title" value={qTitle} onChange={(e) => setQTitle(e.target.value)} className="jt-input !h-10 text-sm" />
              <input required placeholder="Customer Name" value={qName} onChange={(e) => setQName(e.target.value)} className="jt-input !h-10 text-sm" />
              <input required type="email" placeholder="Customer Email" value={qEmail} onChange={(e) => setQEmail(e.target.value)} className="jt-input !h-10 text-sm" />
              <input required placeholder="Customer Phone" value={qPhone} onChange={(e) => setQPhone(e.target.value)} className="jt-input !h-10 text-sm" />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-[#64748B]">Adults</label>
                  <input type="number" min={1} value={qAdults} onChange={(e) => setQAdults(Number(e.target.value))} className="jt-input !h-10 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-[#64748B]">Rate/Adult</label>
                  <input type="number" min={0} value={qAdultPrice} onChange={(e) => setQAdultPrice(Number(e.target.value))} className="jt-input !h-10 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-[#64748B]">Taxes</label>
                  <input type="number" min={0} value={qTaxes} onChange={(e) => setQTaxes(Number(e.target.value))} className="jt-input !h-10 text-sm" />
                </div>
              </div>
              <button type="submit" className="jt-btn-primary w-full">Generate & Send Quotation</button>
            </form>

            <div className="lg:col-span-2 jt-card overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F8FC] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                  <tr>
                    <th className="p-3.5">Ref</th>
                    <th className="p-3.5">Title & Guest</th>
                    <th className="p-3.5">Total</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Customer Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {quotations.map((q) => (
                    <tr key={q.id}>
                      <td className="p-3.5 font-bold text-[#103354]">{q.reference_code} (v{q.current_version})</td>
                      <td className="p-3.5">
                        <div className="font-semibold">{q.title}</div>
                        <div className="text-xs text-[#64748B]">{q.customer_name}</div>
                      </td>
                      <td className="p-3.5 font-bold">{formatINR(q.total_amount)}</td>
                      <td className="p-3.5 uppercase text-xs font-semibold">{q.status}</td>
                      <td className="p-3.5">
                        <a href={`/quotations/${q.access_token}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#167BB8] hover:underline">
                          Open View / PDF
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {tab === "bookings" && (
          <div className="jt-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="p-3.5">Ref</th>
                  <th className="p-3.5">Package & Guest</th>
                  <th className="p-3.5">Total / Paid / Bal</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-3.5 font-bold text-[#103354]">{b.booking_ref}</td>
                    <td className="p-3.5">
                      <div className="font-semibold">{b.package?.title || "Custom"}</div>
                      <div className="text-xs text-[#64748B]">{b.primary_name} ({b.booking_mode})</div>
                    </td>
                    <td className="p-3.5 text-xs">
                      <strong>{formatINR(b.total_amount)}</strong> / {formatINR(b.paid_amount)} paid / {formatINR(b.balance_amount)} due
                    </td>
                    <td className="p-3.5 uppercase text-xs font-bold">{b.status}</td>
                    <td className="p-3.5 space-x-2">
                      {b.status === "pending_confirmation" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/admin/bookings/${b.id}/confirm-supplier`, { method: "POST", token });
                            setNotice(`Confirmed supplier inventory for ${b.booking_ref}`);
                            await loadAll(token);
                          }}
                          className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                        >
                          Confirm Supplier
                        </button>
                      )}
                      <a href={`/checkout/${b.booking_ref}#token=${b.access_token}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#167BB8] hover:underline">
                        Checkout Page
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* DEPARTURES */}
        {tab === "departures" && (
          <div className="jt-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="p-3.5">Package</th>
                  <th className="p-3.5">Dates</th>
                  <th className="p-3.5">City</th>
                  <th className="p-3.5">Seats (Conf / Avail / Max)</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {departures.map((d) => (
                  <tr key={d.id}>
                    <td className="p-3.5 font-semibold">{d.package?.title}</td>
                    <td className="p-3.5">{d.departure_date.slice(0, 10)} → {d.return_date.slice(0, 10)}</td>
                    <td className="p-3.5">{d.departure_city}</td>
                    <td className="p-3.5">{d.confirmed_bookings} / {d.available_seats} / {d.max_capacity}</td>
                    <td className="p-3.5 font-bold">{formatINR(d.adult_price)}</td>
                    <td className="p-3.5 uppercase text-xs font-bold">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PACKAGES */}
        {tab === "packages" && (
          <div className="jt-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Destination</th>
                  <th className="p-3.5">Mode</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {packages.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 font-semibold"><a href={`/packages/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-[#167BB8] hover:underline">{p.title}</a></td>
                    <td className="p-3.5">{p.destination?.name}</td>
                    <td className="p-3.5 uppercase text-xs">{p.booking_mode}</td>
                    <td className="p-3.5 font-bold">{p.base_price_per_person > 0 ? formatINR(p.base_price_per_person) : "Custom"}</td>
                    <td className="p-3.5">{p.is_active ? "Active" : "Draft"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* COUPONS */}
        {tab === "coupons" && (
          <div className="jt-card p-6">
            <h3 className="font-bold text-[#102A43] mb-3">Active Promotional Coupons & Offers</h3>
            {coupons.length === 0 ? (
              <p className="text-sm text-[#64748B]">No promotional coupons configured yet (the homepage Special Offers section remains automatically hidden until genuine offers are added).</p>
            ) : (
              <div className="space-y-2">
                {coupons.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg bg-[#F5F8FC] flex justify-between text-sm">
                    <span><strong>{c.code}</strong> — {c.title}</span>
                    <span>Valid until {c.valid_until}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CONTENT AUDIT FLAGS */}
        {tab === "audit-flags" && (
          <div className="space-y-4">
            <div className="jt-card p-5 bg-[#FFFBEB] border-[#F4B544]">
              <h3 className="font-bold text-[#102A43]">Migrated Website Content Audit Flags ({auditFlags.length})</h3>
              <p className="text-sm text-[#475569]">
                Every conflicting price, duplicated day description, template bleed, and contact discrepancy discovered during the audit of <code>just-travel.in</code> is logged below for administrator verification.
              </p>
            </div>
            {auditFlags.map((flag) => (
              <div key={flag.id} className="jt-card p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${flag.severity === "high" ? "bg-red-100 text-[#DC2626]" : "bg-amber-100 text-amber-800"}`}>
                      {flag.severity}
                    </span>
                    <span className="text-xs text-[#64748B]">{flag.source_page_title}</span>
                    <span className={`text-xs font-bold uppercase ${flag.status === "open" ? "text-[#DC2626]" : "text-[#15803D]"}`}>
                      [{flag.status}]
                    </span>
                  </div>
                  <div className="font-bold text-[#102A43]">{flag.issue_summary}</div>
                  <p className="text-sm text-[#475569]">{flag.details}</p>
                  <div className="text-xs text-[#167BB8]">{flag.source_url}</div>
                </div>
                {flag.status === "open" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/admin/audit-flags/${flag.id}/resolve`, { method: "POST", token, body: JSON.stringify({ status: "resolved" }) });
                      await loadAll(token);
                    }}
                    className="jt-btn-secondary !h-9 !px-3 text-xs shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" /> Mark Verified
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* AUDIT TRAIL */}
        {tab === "audit-logs" && (
          <div className="jt-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F8FC] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="p-3.5">Action</th>
                  <th className="p-3.5">Entity</th>
                  <th className="p-3.5">Staff Member</th>
                  <th className="p-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="p-3.5 font-semibold">{l.action}</td>
                    <td className="p-3.5">{l.entity_type} #{l.entity_id}</td>
                    <td className="p-3.5">{l.user?.name || "System"} ({l.user?.role || "guest"})</td>
                    <td className="p-3.5 text-xs text-[#64748B]">{new Date(l.created_at).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
