"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useOrderStore } from "@/store/order-store";
import type { OrderStatus } from "@/types/cafe";
import { formatINR, formatDate } from "@/lib/utils";
 import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";
import { Bike, CheckCircle2, MapPin, ShieldCheck, Store } from "lucide-react";

type DeliveryTab = "assigned" | "ready" | "out" | "completed" | "issue";
const tabs: { id: DeliveryTab; label: string; statuses: OrderStatus[] }[] = [
  { id: "assigned", label: "Assigned Orders", statuses: ["assigned"] },
  { id: "ready", label: "Ready for Pickup", statuses: ["ready"] },
  { id: "out", label: "Out for Delivery", statuses: ["picked-up", "out-for-delivery"] },
  { id: "completed", label: "Completed", statuses: ["delivered", "completed"] },
  { id: "issue", label: "Delivery Issue", statuses: ["delivery-issue"] },
];

const nextStatus: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  "delivery-issue": { status: "assigned", label: "Return to assigned (demo)" },
  ready: { status: "assigned", label: "Accept demo assignment" },
  assigned: { status: "picked-up", label: "Confirm demo pickup" },
  "picked-up": { status: "out-for-delivery", label: "Start demo delivery" },
  "out-for-delivery": { status: "delivered", label: "Mark demo delivered" },
};

export default function DeliveryPortalPage() {
  const { orders, updateOrderStatus } = useOrderStore();
  const [activeTab, setActiveTab] = useState<DeliveryTab>("assigned");
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const isProduction = process.env.NODE_ENV === "production";
  const selectedTab = tabs.find((tab) => tab.id === activeTab)!;
  const deliveryOrders = useMemo(() => orders.filter((order) => order.orderType === "delivery"), [orders]);
  const visibleOrders = deliveryOrders.filter((order) => selectedTab.statuses.includes(order.status));

  if (isProduction) return <main className="mx-auto max-w-xl px-5 py-20 text-center"><ShieldCheck className="mx-auto h-10 w-10 text-[#D54F62]" /><h1 className="mt-4 font-serif text-3xl text-[#783C2D]">Delivery portal unavailable</h1><p className="mt-3 text-sm leading-6 text-[#806c63]">Staff authentication and server-side authorization must be connected before this route can be used in production.</p><Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#D54F62] px-5 text-sm font-semibold text-white">Return to Cake Roven</Link></main>;

  return <main className="min-h-[75vh] bg-[#FFF8F9] px-3 py-5 sm:px-6 sm:py-8"><div className="mx-auto max-w-4xl space-y-4">
    <header className="rounded-3xl border border-[#f0e1e2] bg-white p-5 sm:p-7"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D54F62]">Cake Roven · browser demo</p><h1 className="mt-1 font-serif text-3xl text-[#492a25]">Delivery partner portal</h1><p className="mt-2 text-xs leading-5 text-[#806c63]">Orders and status changes are local demonstrations in this browser, not a live dispatch system. Real customer contact and address details are hidden in this demo.</p><div className="mt-4 flex flex-wrap gap-2"><span className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-[#FFF3F5] px-3 text-[11px] font-bold text-[#9d3d4d]"><ShieldCheck className="h-4 w-4" />PREPAID ONLY · PAYMENT NOT VERIFIED IN DEMO</span><a href={STORE_MAP_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-[#eadbdd] px-3 text-[11px] font-semibold text-[#783C2D]"><MapPin className="h-4 w-4" />Open store address</a></div></header>

    <nav aria-label="Delivery order views" className="no-scrollbar flex gap-2 overflow-x-auto rounded-2xl border border-[#f0e1e2] bg-white p-2">{tabs.map((tab) => {
      const count = deliveryOrders.filter((order) => tab.statuses.includes(order.status)).length;
      return <button key={tab.id} type="button" aria-pressed={activeTab === tab.id} onClick={() => { setActiveTab(tab.id); setConfirmingOrderId(null); }} className={`min-h-11 shrink-0 rounded-xl px-3 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${activeTab === tab.id ? "bg-[#783C2D] text-white" : "text-[#755c54] hover:bg-[#FFF3F5]"}`}>{tab.label}<span className="ml-1.5 opacity-75">{count}</span></button>;
    })}</nav>

    {visibleOrders.length === 0 ? <section className="rounded-3xl border border-[#f0e1e2] bg-white p-9 text-center"><Bike className="mx-auto h-9 w-9 text-[#c67a84]" /><h2 className="mt-3 font-serif text-xl text-[#563a35]">No {selectedTab.label.toLowerCase()}</h2><p className="mt-2 text-xs text-[#806c63]">Delivery task examples appear here only when a local demo order reaches this stage.</p></section> : visibleOrders.map((order) => {
      const action = nextStatus[order.status];
      const needsFinalConfirmation = order.status === "out-for-delivery";
      return <article key={order.id} className="space-y-4 rounded-3xl border border-[#f0e1e2] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-[9px] font-bold uppercase tracking-wider text-[#D54F62]">{order.status.replaceAll("-", " ")} · local demo</span><h2 className="mt-1 font-serif text-xl text-[#492a25]">Demo order #{order.orderNumber}</h2><p className="mt-1 text-[10px] text-[#846b65]">{formatDate(order.createdAt)} · Customer details hidden</p></div><strong className="text-sm text-[#783C2D]">{formatINR(order.total)} · demo total</strong></div>
        <div className="rounded-2xl bg-[#fffafb] p-3 text-[11px] leading-5 text-[#806c63]"><p className="font-semibold text-[#563a35]">Delivery details are not connected</p><p>Real address, phone, instructions and destination coordinates are intentionally hidden. No live navigation or GPS is available.</p><p className="mt-1 inline-flex items-center gap-1.5 font-semibold"><Store className="h-3.5 w-3.5" />Store: {STORE_CONFIG.address}</p></div>
        <div className="space-y-2"><h3 className="text-[10px] font-bold uppercase tracking-wider text-[#846b65]">Demo package</h3>{order.items.map((line) => <div key={line.cartItemId} className="flex justify-between gap-3 rounded-xl border border-[#f2e6e8] px-3 py-2 text-xs"><span>{line.quantity} × {line.menuItem.name}{line.selectedSize ? ` · ${line.selectedSize.name}` : ""}{line.selectedCustomizations.flatMap((group) => group.selectedOptions.map((option) => ` · ${option.name}`)).join("")}</span><b>{formatINR(line.itemTotal)}</b></div>)}</div>
        <p className="rounded-xl bg-[#FFF3F5] p-3 text-[10px] leading-4 text-[#8d4650]">Prepaid is the required payment method. This local demo cannot verify that a payment was actually completed.</p>
        {action && <div className="space-y-2">{needsFinalConfirmation && confirmingOrderId === order.id ? <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-950">Confirm this demo delivery as complete?</p><p className="mt-1 text-[10px] text-amber-900">This changes only the local demonstration status.</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => { updateOrderStatus(order.id, action.status); setConfirmingOrderId(null); setActiveTab("completed"); }} className="min-h-11 rounded-xl bg-[#D54F62] px-4 text-xs font-bold text-white">Confirm demo delivery</button><button type="button" onClick={() => setConfirmingOrderId(null)} className="min-h-11 rounded-xl border border-amber-300 px-4 text-xs font-semibold text-amber-950">Cancel</button></div></div> : <button type="button" onClick={() => needsFinalConfirmation ? setConfirmingOrderId(order.id) : updateOrderStatus(order.id, action.status)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#D54F62] px-4 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2">{action.status === "delivered" ? <CheckCircle2 className="h-4 w-4" /> : <Bike className="h-4 w-4" />}{action.label}</button>}{["picked-up", "out-for-delivery"].includes(order.status) && <button type="button" onClick={() => updateOrderStatus(order.id, "delivery-issue")} className="min-h-10 w-full rounded-xl border border-[#eadbdd] text-xs font-semibold text-[#783C2D]">Report delivery issue (demo)</button>}</div>}
      </article>;
    })}
  </div></main>;
}
