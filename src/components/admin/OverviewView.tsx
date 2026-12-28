"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Cake, CheckCircle2, CircleAlert,
  ClipboardList, Clock3, IndianRupee, PackageSearch, PartyPopper, Plus, Search,
  ShoppingBag, TrendingUp,
} from "lucide-react";
import { useOrderStore } from "@/store/order-store";
import { useCafeStore } from "@/store/cafe-store";
import { formatINR, formatDate } from "@/lib/utils";
import { fetchAdminOverview } from "@/lib/admin-data-client";
import type { AdminTab } from "@/components/admin/AdminSidebar";
import type { Order } from "@/types/cafe";

type QuickAction = "add-product" | "change-price" | "mark-stock" | "create-offer" | "cake-enquiry" | "party-booking";

function localDateKey(value: Date) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

function MetricCard({ label, value, hint, icon: Icon, accent = "pink", onClick }: {
  label: string; value: string; hint: string; icon: typeof ShoppingBag; accent?: "pink" | "brown" | "cream" | "green"; onClick?: () => void;
}) {
  const tones = {
    pink: "bg-[#FFF3F5] text-[#D54F62]",
    brown: "bg-[#f4e8e4] text-[#783C2D]",
    cream: "bg-[#F0F1CA] text-[#6c6434]",
    green: "bg-[#e8f4ec] text-[#31724a]",
  };
  const Content = <>
    <div className="flex items-start justify-between gap-2">
      <span className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#826760]">{label}</span>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tones[accent]}`}><Icon className="h-4 w-4" /></span>
    </div>
    <strong className="mt-3 block font-serif text-[1.7rem] font-semibold leading-none tracking-tight text-[#492a25]">{value}</strong>
    <span className="mt-2 block text-[10px] leading-4 text-[#927a73]">{hint}</span>
  </>;
  return onClick ? <button type="button" onClick={onClick} className="min-h-[134px] w-full min-w-0 rounded-[1.35rem] border border-[#eadfd9] bg-[#fffdfb] p-4 text-left shadow-[0_16px_35px_-28px_rgba(83,42,42,.6)] transition hover:-translate-y-1 hover:border-[#e7bec4] hover:shadow-[0_20px_38px_-25px_rgba(83,42,42,.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">{Content}</button>
    : <article className="min-h-[134px] w-full min-w-0 rounded-[1.35rem] border border-[#eadfd9] bg-[#fffdfb] p-4 shadow-[0_16px_35px_-28px_rgba(83,42,42,.6)]">{Content}</article>;
}

function statusStyle(status: Order["status"]) {
  if (status === "completed" || status === "ready") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (status === "rejected" || status === "cancelled") return "border-rose-200 bg-rose-50 text-rose-800";
  if (status === "preparing") return "border-blue-200 bg-blue-50 text-blue-800";
  return "border-amber-200 bg-amber-50 text-amber-900";
}

export function OverviewView({ selectedDate, onQuickAction, onTabChange, onSimulateOrder }: {
  selectedDate: string; onQuickAction: (action: QuickAction) => void; onTabChange: (tab: AdminTab) => void; onSimulateOrder: () => void;
}) {
  const { orders } = useOrderStore();
  const { outOfStockItemIds } = useCafeStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [liveStats, setLiveStats] = useState<Record<string, number> | null>(null);
  const [liveError, setLiveError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) return;
    const load = () => fetchAdminOverview(selectedDate)
      .then((data) => { setLiveStats(data as Record<string, number>); setLiveError(""); })
      .catch((error) => setLiveError(error instanceof Error ? error.message : "Unable to load live overview."));
    void load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, [selectedDate]);

  const dateOrders = useMemo(() => orders.filter((order) => !selectedDate || localDateKey(new Date(order.createdAt)) === selectedDate), [orders, selectedDate]);
  const revenueOrders = dateOrders.filter((order) => !["rejected", "cancelled"].includes(order.status));
  const totalRevenue = revenueOrders.reduce((sum, order) => sum + order.total, 0);
  const pendingOrders = dateOrders.filter((order) => ["placed", "accepted", "preparing", "ready"].includes(order.status));
  const completedOrders = dateOrders.filter((order) => order.status === "completed");
  const averageOrderValue = revenueOrders.length ? Math.round(totalRevenue / revenueOrders.length) : 0;
  const filteredRecent = [...dateOrders].filter((order) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || order.orderNumber.toLowerCase().includes(q) || order.items.some((item) => item.menuItem.name.toLowerCase().includes(q));
    return matchesQuery && (statusFilter === "all" || order.status === statusFilter);
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const popularProducts = useMemo(() => {
    const totals = new Map<string, { name: string; quantity: number; revenue: number }>();
    revenueOrders.forEach((order) => order.items.forEach((item) => {
      const current = totals.get(item.menuItem.id) ?? { name: item.menuItem.name, quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += item.itemTotal;
      totals.set(item.menuItem.id, current);
    }));
    return Array.from(totals.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [revenueOrders]);

  const weekBars = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (6 - index));
      const key = localDateKey(day);
      const revenue = orders.filter((order) => localDateKey(new Date(order.createdAt)) === key && !["rejected", "cancelled"].includes(order.status)).reduce((sum, order) => sum + order.total, 0);
      return { key, day: day.toLocaleDateString("en-IN", { weekday: "short" }), revenue };
    });
  }, [orders]);
  const maxRevenue = Math.max(...weekBars.map((bar) => bar.revenue), 1);

  const metrics = [
    { label: "Actual revenue", value: formatINR((liveStats?.actualRevenuePaise ?? liveStats?.revenuePaise ?? totalRevenue * 100) / 100), hint: "Paid orders only", icon: IndianRupee, accent: "pink" as const },
    { label: "COD to collect", value: formatINR((liveStats?.codPendingPaise ?? 0) / 100), hint: "Pending cash collection", icon: IndianRupee, accent: "cream" as const, tab: "orders" as AdminTab },
    { label: "Refunds", value: formatINR((liveStats?.refundsPaise ?? 0) / 100), hint: "Refunded orders", icon: IndianRupee, accent: "brown" as const },
    { label: "Total orders", value: String(liveStats?.totalOrders ?? dateOrders.length), hint: "Selected date · live orders", icon: ShoppingBag, accent: "brown" as const, tab: "orders" as AdminTab },
    { label: "Pending orders", value: String(liveStats?.pendingOrders ?? pendingOrders.length), hint: "Needs kitchen action", icon: Clock3, accent: "cream" as const, tab: "orders" as AdminTab },
    { label: "Completed orders", value: String(liveStats?.completedOrders ?? completedOrders.length), hint: "Completed or delivered", icon: CheckCircle2, accent: "green" as const, tab: "orders" as AdminTab },
    { label: "Custom cake enquiries", value: String(liveStats?.enquiryCount ?? 0), hint: `${liveStats?.newEnquiries ?? 0} new enquiries`, icon: Cake, accent: "pink" as const, tab: "cake-enquiries" as AdminTab },
    { label: "Party hall bookings", value: String(liveStats?.bookingCount ?? 0), hint: `${liveStats?.newBookings ?? 0} new bookings`, icon: PartyPopper, accent: "brown" as const, tab: "party-bookings" as AdminTab },
    { label: "Average order value", value: formatINR((liveStats?.averageOrderPaise ?? averageOrderValue * 100) / 100), hint: "Live selected-date average", icon: TrendingUp, accent: "cream" as const },
    { label: "Cancellations", value: String(liveStats?.cancellations ?? 0), hint: "Rejected or cancelled", icon: CircleAlert, accent: "brown" as const, tab: "orders" as AdminTab },
    { label: "Unavailable products", value: String(liveStats?.unavailableProducts ?? outOfStockItemIds.length), hint: `${liveStats?.productCount ?? 0} products in live catalog`, icon: PackageSearch, accent: "green" as const, tab: "menu" as AdminTab },
  ];

  const quickActions: { label: string; icon: typeof Plus; action: QuickAction; color: string }[] = [
    { label: "Add Product", icon: PackageSearch, action: "add-product", color: "text-[#D54F62] bg-[#FFF3F5]" },
    { label: "Change Price", icon: IndianRupee, action: "change-price", color: "text-[#783C2D] bg-[#f4e8e4]" },
    { label: "Mark Out of Stock", icon: CircleAlert, action: "mark-stock", color: "text-[#82782f] bg-[#F0F1CA]" },
    { label: "Create Offer", icon: Plus, action: "create-offer", color: "text-[#287347] bg-[#e8f4ec]" },
    { label: "Manage Cake Enquiry", icon: Cake, action: "cake-enquiry", color: "text-[#D54F62] bg-[#FFF3F5]" },
    { label: "Party Booking", icon: PartyPopper, action: "party-booking", color: "text-[#783C2D] bg-[#f4e8e4]" },
  ];

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-[1.7rem] bg-[linear-gradient(120deg,#3a201d_0%,#6e382c_56%,#b65a5b_100%)] px-5 py-6 text-white shadow-[0_22px_45px_-30px_rgba(75,32,29,.75)] sm:px-7 sm:py-7">
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/15" /><div className="absolute -right-4 -top-12 h-44 w-44 rounded-full border border-[#f0d493]/25" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#f0d493]">Owner command centre</p><h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">Good day, Cake Roven</h2><p className="mt-2 max-w-lg text-xs text-white/75">Your live view of orders, kitchen flow, catalogue health and customer demand.</p></div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold text-white/90 backdrop-blur"><span className={`h-1.5 w-1.5 rounded-full ${liveStats ? "bg-emerald-300" : "bg-[#f0d493]"}`} /> {liveStats ? "Live database" : "Connecting"}</span></div>
      </div>

      {liveError && <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[10px] font-semibold leading-5 text-amber-900">{liveError}</div>}

      <section aria-labelledby="snapshot-title" className="space-y-3">
        <div className="flex items-end justify-between gap-3"><div><h3 id="snapshot-title" className="font-serif text-xl font-semibold text-[#492a25]">Today at a glance</h3><p className="mt-1 text-[10px] text-[#927a73]">Financial position, order flow and customer demand for the selected date.</p></div><span className="hidden rounded-full bg-[#fff4e8] px-3 py-1.5 text-[10px] font-semibold text-[#9b641e] sm:inline-flex">Updates every 15 seconds</span></div>
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => <div className="min-w-0" key={metric.label}><MetricCard {...metric} onClick={metric.tab ? () => onTabChange(metric.tab!) : undefined} /></div>)}
        </div>
      </section>

      <section aria-labelledby="quick-actions-title" className="rounded-2xl border border-[#f0e1e2] bg-white p-4 shadow-[0_10px_28px_-25px_rgba(83,42,42,.5)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 id="quick-actions-title" className="font-semibold text-[#492a25]">Live operations</h3><p className="mt-1 text-[10px] text-[#927a73]">Open a module to manage production data and customer requests.</p></div><button type="button" onClick={() => onTabChange("orders")} className="min-h-9 rounded-full bg-[#783C2D] px-3.5 text-[10px] font-bold text-white transition hover:bg-[#603126] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Open live orders <ArrowRight className="ml-1 inline h-3 w-3" /></button></div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {quickActions.map(({ label, icon: Icon, action, color }) => <button key={action} type="button" onClick={() => onQuickAction(action)} className="flex min-h-[70px] flex-col items-start justify-between rounded-xl border border-[#f0e5e6] bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-[#e4bfc4] hover:bg-[#fffafb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><span className={`grid h-8 w-8 place-items-center rounded-lg ${color}`}><Icon className="h-4 w-4" /></span><span className="mt-2 text-[10px] font-semibold leading-4 text-[#70544d]">{label}</span></button>)}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <section aria-labelledby="sales-chart-title" className="rounded-2xl border border-[#f0e1e2] bg-white p-4 shadow-[0_10px_28px_-25px_rgba(83,42,42,.5)] sm:p-5">
          <div className="flex items-start justify-between gap-3"><div><h3 id="sales-chart-title" className="font-semibold text-[#492a25]">Sales overview</h3><p className="mt-1 text-[10px] text-[#927a73]">Seven-day order value trend</p></div><span className="inline-flex items-center gap-1 rounded-full bg-[#e8f4ec] px-2.5 py-1 text-[9px] font-semibold text-[#31724a]"><ArrowUpRight className="h-3 w-3" /> Live view</span></div>
          <div className="mt-5 flex h-40 items-end gap-2 border-b border-[#f1e4e5] pb-2 sm:gap-3" role="img" aria-label={`Sales chart for last seven days. Total ${formatINR(weekBars.reduce((sum, bar) => sum + bar.revenue, 0))}`}>
            {weekBars.map((bar, index) => <div key={bar.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[8px] font-medium tabular-nums text-[#927a73] sm:text-[9px]">{bar.revenue ? formatINR(bar.revenue) : "—"}</span>
              <div className="flex h-[76%] w-full items-end"><div className={`w-full rounded-t-lg transition-[height] duration-500 ${index === 6 ? "bg-[#D54F62]" : "bg-[#f1dadd]"}`} style={{ height: `${bar.revenue ? Math.max(10, (bar.revenue / maxRevenue) * 100) : 4}%` }} /></div>
              <span className="text-[9px] font-medium text-[#826a63]">{bar.day}</span>
            </div>)}
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[9px] leading-4 text-[#9a817a]"><ArrowDownRight className="h-3 w-3" /> Based on recorded orders available to this owner account.</p>
        </section>

        <section aria-labelledby="popular-products-title" className="rounded-2xl border border-[#f0e1e2] bg-white p-4 shadow-[0_10px_28px_-25px_rgba(83,42,42,.5)] sm:p-5">
          <div className="flex items-center justify-between gap-2"><div><h3 id="popular-products-title" className="font-semibold text-[#492a25]">Popular products</h3><p className="mt-1 text-[10px] text-[#927a73]">Top items from recorded orders</p></div><ShoppingBag className="h-4 w-4 text-[#D54F62]" /></div>
          {popularProducts.length ? <ol className="mt-4 space-y-3">{popularProducts.map((product, index) => <li key={product.name} className="flex items-center gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#FFF3F5] text-[10px] font-bold text-[#D54F62]">0{index + 1}</span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2 text-[10px]"><span className="truncate font-semibold text-[#6b504a]">{product.name}</span><span className="shrink-0 text-[#8d746e]">{product.quantity} sold</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f7edef]"><div className="h-full rounded-full bg-[#D54F62]" style={{ width: `${Math.max(8, (product.quantity / popularProducts[0].quantity) * 100)}%` }} /></div></div></li>)}</ol> : <div className="mt-4 rounded-xl bg-[#fffafb] px-4 py-8 text-center text-[11px] text-[#927a73]">No recorded orders for this date.</div>}
          <button type="button" onClick={() => onTabChange("analytics")} className="mt-4 inline-flex items-center gap-1 text-[10px] font-semibold text-[#a24d59] hover:text-[#783C2D]">Open reports <ArrowRight className="h-3 w-3" /></button>
        </section>
      </div>

      <section aria-labelledby="recent-orders-title" className="overflow-hidden rounded-2xl border border-[#f0e1e2] bg-white shadow-[0_10px_28px_-25px_rgba(83,42,42,.5)]">
        <div className="flex flex-col gap-3 border-b border-[#f2e7e8] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div><h3 id="recent-orders-title" className="font-semibold text-[#492a25]">Recent orders</h3><p className="mt-1 text-[10px] text-[#927a73]">Latest orders available to the owner account.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative"><span className="sr-only">Search orders or products</span><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a88e87]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search orders" className="h-9 w-full rounded-lg border border-[#eadbdd] bg-white pl-9 pr-3 text-[10px] text-[#563a35] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:w-40" /></label>
            <label><span className="sr-only">Filter orders by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-[10px] text-[#563a35] outline-none focus:border-[#D54F62] sm:w-36"><option value="all">All statuses</option><option value="placed">Placed</option><option value="accepted">Accepted</option><option value="preparing">Preparing</option><option value="ready">Ready</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option><option value="rejected">Rejected</option></select></label>
          </div>
        </div>
        {filteredRecent.length ? <div className="overflow-x-auto"><table className="w-full min-w-[580px] text-left text-[10px]"><thead className="bg-[#fffbfb] text-[9px] uppercase tracking-[.11em] text-[#947870]"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Time</th><th className="px-5 py-3">Items</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"><span className="sr-only">Open order controls</span></th></tr></thead><tbody className="divide-y divide-[#f5ebec]">{filteredRecent.slice(0, 5).map((order) => <tr key={order.id} className="transition hover:bg-[#fffafb]"><td className="px-5 py-3 font-mono font-semibold text-[#623f39]">#{order.orderNumber}<span className="ml-2 rounded-full bg-[#FFF3F5] px-1.5 py-0.5 text-[8px] font-sans text-[#a45d66]">DEMO</span></td><td className="px-5 py-3 text-[#826a63]">{formatDate(order.createdAt)}</td><td className="max-w-[240px] truncate px-5 py-3 text-[#826a63]">{order.items.map((item) => `${item.quantity}× ${item.menuItem.name}`).join(", ")}</td><td className="px-5 py-3 font-semibold text-[#563a35]">{formatINR(order.total)}</td><td className="px-5 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold uppercase ${statusStyle(order.status)}`}>{order.status}</span></td><td className="px-5 py-3"><button type="button" onClick={() => onTabChange("orders")} className="font-semibold text-[#a24d59] hover:underline">Manage</button></td></tr>)}</tbody></table></div> : <div className="px-5 py-12 text-center"><ClipboardList className="mx-auto h-7 w-7 text-[#d7b0b5]" /><p className="mt-2 text-xs font-semibold text-[#6d504a]">No orders match these filters</p><p className="mt-1 text-[10px] text-[#927a73]">Try another date, search term or status.</p></div>}
      </section>
      <p className="text-center text-[9px] leading-4 text-[#a68d85]">Live database metrics refresh automatically. Use Live Orders for kitchen status changes and rider assignment.</p>
    </div>
  );
}
