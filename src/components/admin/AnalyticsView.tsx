"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, BarChart3, CalendarDays, Download, IndianRupee, RefreshCw, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { fetchAdminOverview } from "@/lib/admin-data-client";

type Overview = { revenuePaise: number; totalOrders: number; averageOrderPaise: number; pendingOrders: number; completedOrders: number; unavailableProducts: number; productCount: number; customerCount: number; enquiryCount: number; newEnquiries: number; bookingCount: number; newBookings: number };
type Analytics = { daily: { day: string; orders: number; revenue_paise: number }[]; statuses: { status: string; count: number }[]; products: { name: string; quantity: number; revenue_paise: number }[] };

function csvCell(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function exportAnalytics(date: string, overview: Overview | null, analytics: Analytics | null) {
  if (!overview || !analytics) return;
  const rows = [
    ["Cake Roven analytics", date],
    [],
    ["Metric", "Value"],
    ["Revenue", overview.revenuePaise / 100],
    ["Orders", overview.totalOrders],
    ["Average order value", overview.averageOrderPaise / 100],
    ["Customers", overview.customerCount],
    [],
    ["Daily trend", "Orders", "Revenue"],
    ...analytics.daily.map((row) => [row.day, row.orders, row.revenue_paise / 100]),
    [],
    ["Order status", "Count"],
    ...analytics.statuses.map((row) => [row.status, row.count]),
    [],
    ["Top product", "Quantity", "Revenue"],
    ...analytics.products.map((row) => [row.name, row.quantity, row.revenue_paise / 100]),
  ];
  const blob = new Blob([rows.map((row) => row.map(csvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cakeroven-analytics-${date}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

const statusLabel = (status: string) => status.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function AnalyticsView() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [overview, setOverview] = useState<Overview | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      fetchAdminOverview(date, { force: true, signal: controller.signal }),
      fetch(`/api/admin/analytics?date=${encodeURIComponent(date)}`, { headers: { Authorization: `Bearer ${window.localStorage.getItem("cr_adminToken") || ""}` }, cache: "no-store", signal: controller.signal }).then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Unable to load analytics.");
        return body as Analytics;
      }),
    ]).then(([summary, details]) => {
      if (!controller.signal.aborted) { setOverview(summary as Overview); setAnalytics(details); setError(""); }
    }).catch((reason) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Unable to load production analytics.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [date]);

  const maxRevenue = useMemo(() => Math.max(...(analytics?.daily.map((row) => Number(row.revenue_paise)) || [1]), 1), [analytics]);
  const maxStatus = Math.max(...(analytics?.statuses.map((row) => Number(row.count)) || [1]), 1);
  const maxProduct = Math.max(...(analytics?.products.map((row) => Number(row.quantity)) || [1]), 1);
  const primary = overview ? [[IndianRupee, "Revenue", formatINR(overview.revenuePaise / 100), "Selected date"], [ShoppingBag, "Orders", overview.totalOrders, "All order states"], [Activity, "Average order", formatINR(overview.averageOrderPaise / 100), "Selected-date average"], [Users, "Customers", overview.customerCount, "Production profiles"]] as const : [];

  return <div className="space-y-5">
    <header className="rounded-[1.5rem] bg-[linear-gradient(120deg,#3a201d,#7a3e31_58%,#b65a5b)] p-5 text-white shadow-[0_22px_45px_-30px_rgba(75,32,29,.75)] sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#f0d493]">Reports &amp; analytics</p><h2 className="mt-2 font-serif text-3xl font-semibold">Business performance</h2><p className="mt-2 max-w-xl text-xs text-white/75">A Power BI-style operating view of sales, demand, products and fulfilment.</p></div><span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[10px] font-semibold"><span className={`h-2 w-2 rounded-full ${overview && analytics ? "bg-emerald-300" : "bg-amber-200"}`} />{overview && analytics ? "Live database" : "Loading"}</span></div>
    </header>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f0e1e2] bg-white p-4"><label className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#846b65]"><CalendarDays className="h-4 w-4 text-[#D54F62]" />Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="ml-1 h-10 rounded-xl border border-[#eadbdd] px-3 text-base font-normal normal-case tracking-normal text-[#563a35] outline-none focus:border-[#D54F62] sm:text-xs" /></label><div className="flex gap-2"><button type="button" disabled={!overview || !analytics} onClick={() => exportAnalytics(date, overview, analytics)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#783C2D] px-4 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"><Download className="h-3.5 w-3.5" />Export Excel CSV</button><button type="button" onClick={() => setDate(new Date().toISOString().slice(0, 10))} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#ead3d6] px-4 text-[10px] font-bold text-[#783C2D]"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />Refresh</button></div></div>
    {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{primary.map(([Icon, label, value, detail]) => <article key={label} className="rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-[0_10px_25px_-22px_rgba(83,42,42,.45)]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FFF3F5] text-[#D54F62]"><Icon className="h-4 w-4" /></span><p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-[#846b65]">{label}</p><strong className="mt-1 block font-serif text-3xl text-[#492a25]">{value}</strong><p className="mt-1 text-[10px] text-[#927a73]">{detail}</p></article>)}</div>
    {overview && analytics && <>
      <section className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-[#D54F62]" /><div><h3 className="font-semibold text-[#492a25]">Revenue &amp; order trend</h3><p className="mt-1 text-[10px] text-[#927a73]">Last 14 days ending on the selected date.</p></div></div><div className="mt-6 flex h-56 items-end gap-1.5 overflow-x-auto border-b border-[#f0e1e2] pb-0 sm:gap-3">{analytics.daily.length ? analytics.daily.map((row) => <div key={row.day} className="flex min-w-8 flex-1 flex-col items-center justify-end gap-2"><div className="w-full rounded-t-lg bg-[#D54F62] transition-all" style={{ height: `${Math.max(8, (Number(row.revenue_paise) / maxRevenue) * 180)}px` }} title={`${row.day}: ${formatINR(Number(row.revenue_paise) / 100)}`} /><span className="mb-2 -rotate-45 whitespace-nowrap text-[8px] text-[#927a73]">{row.day.slice(5)}</span></div>) : <p className="mb-8 w-full text-center text-xs text-[#927a73]">No order activity for this period.</p>}</div></section>
      <div className="grid gap-5 lg:grid-cols-2"><section className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><div className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-[#D54F62]" /><div><h3 className="font-semibold text-[#492a25]">Order status mix</h3><p className="mt-1 text-[10px] text-[#927a73]">Selected-date operational workload.</p></div></div><div className="mt-5 space-y-4">{analytics.statuses.length ? analytics.statuses.map((row) => <div key={row.status}><div className="mb-1 flex justify-between text-[10px] font-semibold text-[#684b45]"><span>{statusLabel(row.status)}</span><span>{row.count}</span></div><div className="h-2 rounded-full bg-[#f8edef]"><div className="h-2 rounded-full bg-[#b65a5b]" style={{ width: `${(Number(row.count) / maxStatus) * 100}%` }} /></div></div>) : <p className="text-xs text-[#927a73]">No orders on the selected date.</p>}</div></section><section className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><div className="flex items-center gap-2"><ShoppingBag className="h-4 w-4 text-[#D54F62]" /><div><h3 className="font-semibold text-[#492a25]">Top products</h3><p className="mt-1 text-[10px] text-[#927a73]">Best-selling items in the last 30 days.</p></div></div><div className="mt-5 space-y-3">{analytics.products.length ? analytics.products.map((row, index) => <div key={`${row.name}-${index}`}><div className="flex items-center justify-between gap-3 text-[10px]"><span className="truncate font-semibold text-[#684b45]">{index + 1}. {row.name}</span><span className="whitespace-nowrap text-[#927a73]">{row.quantity} sold · {formatINR(Number(row.revenue_paise) / 100)}</span></div><div className="mt-1 h-1.5 rounded-full bg-[#f8edef]"><div className="h-1.5 rounded-full bg-[#e5b54e]" style={{ width: `${(Number(row.quantity) / maxProduct) * 100}%` }} /></div></div>) : <p className="text-xs text-[#927a73]">No product sales yet.</p>}</div></section></div>
      <section className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><div><p className="text-[10px] uppercase tracking-wider text-[#846b65]">Pending orders</p><strong className="mt-1 block font-serif text-2xl text-[#492a25]">{overview.pendingOrders}</strong></div><div><p className="text-[10px] uppercase tracking-wider text-[#846b65]">Completed orders</p><strong className="mt-1 block font-serif text-2xl text-[#492a25]">{overview.completedOrders}</strong></div><div><p className="text-[10px] uppercase tracking-wider text-[#846b65]">New enquiries</p><strong className="mt-1 block font-serif text-2xl text-[#492a25]">{overview.newEnquiries}</strong></div><div><p className="text-[10px] uppercase tracking-wider text-[#846b65]">Party bookings</p><strong className="mt-1 block font-serif text-2xl text-[#492a25]">{overview.newBookings}</strong></div></div></section>
    </>}
    {!overview && !loading && <div className="rounded-2xl border border-dashed border-[#e8cfd2] bg-white p-12 text-center"><p className="text-sm font-semibold text-[#563a35]">No production analytics available</p><p className="mt-1 text-xs text-[#927a73]">Check the database connection and try again.</p></div>}
  </div>;
}
