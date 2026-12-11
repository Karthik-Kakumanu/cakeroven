"use client";

import { useEffect, useState } from "react";
import { useOrderStore } from "@/store/order-store";
import { formatDate } from "@/lib/utils";
import { ChefHat, Clock3, Maximize2, Minimize2, PackageCheck } from "lucide-react";

export function KitchenManagementView() {
  const { orders, updateOrderStatus } = useOrderStore();
  const [fullscreen, setFullscreen] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const lanes = [
    { status: "accepted" as const, title: "Accepted · Start prep", next: "preparing" as const, action: "Start preparing" },
    { status: "preparing" as const, title: "Preparing · In kitchen", next: "ready" as const, action: "Mark ready" },
    { status: "ready" as const, title: "Ready for handoff", next: null, action: "Ready" },
  ];
  const activeCount = orders.filter((order) => ["accepted", "preparing", "ready"].includes(order.status)).length;

  return <section className={fullscreen ? "fixed inset-0 z-[100] overflow-auto bg-[#fffafb] p-3 sm:p-6" : "space-y-4"}>
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f0e1e2] bg-white p-4 sm:p-5"><div><p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#D54F62]">Kitchen · local demo queue</p><h2 className="mt-1 font-serif text-xl font-semibold text-[#492a25]">Kitchen management</h2><p className="mt-1 text-[10px] text-[#826a63]">Status changes update customer tracking in this browser and same-origin tabs.</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-[#FFF3F5] px-3 py-1.5 text-[10px] font-semibold text-[#9c4652]">{activeCount} active</span><button type="button" onClick={() => setFullscreen((value) => !value)} aria-pressed={fullscreen} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#eadbdd] px-3 text-[10px] font-semibold text-[#783C2D]">{fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}{fullscreen ? "Exit full screen" : "Kitchen screen"}</button></div></header>
    <div className="grid gap-4 lg:grid-cols-3">{lanes.map((lane) => {
      const laneOrders = orders.filter((order) => order.status === lane.status).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      return <section key={lane.status} aria-labelledby={`kitchen-${lane.status}`} className="min-h-48 rounded-2xl border border-[#f0e1e2] bg-white p-3 sm:p-4"><div className="mb-3 flex items-center justify-between"><h3 id={`kitchen-${lane.status}`} className="text-xs font-bold text-[#563a35]">{lane.title}</h3><span className="rounded-lg bg-[#fff7f8] px-2 py-1 text-[9px] font-bold text-[#a95862]">{laneOrders.length}</span></div>{laneOrders.length === 0 ? <p className="rounded-xl bg-[#fffafb] px-3 py-8 text-center text-[10px] text-[#927a73]">No orders in this lane.</p> : <div className="space-y-3">{laneOrders.map((order) => {
        const waitedSeconds = Math.floor((now - new Date(order.createdAt).getTime()) / 1000);
        const urgency = waitedSeconds >= 120 ? "Urgent" : waitedSeconds >= 60 ? "Manager check" : waitedSeconds >= 30 ? "Waiting" : "On time";
        return <article key={order.id} className={`rounded-xl border p-3 ${waitedSeconds >= 120 ? "border-rose-300 bg-rose-50" : waitedSeconds >= 60 ? "border-amber-300 bg-amber-50" : "border-[#f0e6e7] bg-[#fffdfd]"}`}><div className="flex items-start justify-between gap-2"><div><p className="font-mono text-[10px] font-bold text-[#563a35]">#{order.orderNumber}</p><p className="mt-1 text-[9px] text-[#8e7770]">{formatDate(order.createdAt)} · {order.estimatedDeliveryTime}</p></div><span className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#805c56]"><Clock3 className="h-3 w-3" />{Math.floor(waitedSeconds / 60)}:{String(waitedSeconds % 60).padStart(2,"0")} · {urgency}</span></div><div className="mt-3 space-y-1.5">{order.items.map((item) => <div key={item.cartItemId} className="rounded-lg bg-white/80 px-2.5 py-2 text-[10px]"><p className="font-semibold text-[#563a35]">{item.quantity} × {item.menuItem.name}{item.selectedSize ? ` · ${item.selectedSize.name}` : ""}</p>{item.selectedCustomizations.flatMap((group) => group.selectedOptions).length > 0 && <p className="mt-1 text-[9px] text-[#836b65]">{item.selectedCustomizations.flatMap((group) => group.selectedOptions.map((option) => option.name)).join(" · ")}</p>}{item.specialInstructions && <p className="mt-1 text-[9px] font-medium text-[#9a4654]">Kitchen note: {item.specialInstructions}</p>}</div>)}</div>{order.specialInstructions && <p className="mt-2 rounded-lg bg-amber-100/70 p-2 text-[9px] text-amber-900">Order note: {order.specialInstructions}</p>}{lane.next && <button type="button" onClick={() => updateOrderStatus(order.id, lane.next!)} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#D54F62] px-3 text-[11px] font-bold text-white"><PackageCheck className="h-4 w-4" />{lane.action}</button>}{lane.status === "ready" && <p className="mt-2 flex items-center gap-1 text-[9px] text-[#846b65]"><ChefHat className="h-3 w-3" />Handoff controlled from Live Orders.</p>}</article>;
      })}</div>}</section>;
    })}</div>
  </section>;
}
