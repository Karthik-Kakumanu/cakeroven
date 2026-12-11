"use client";

import { useMemo } from "react";
import { useOrderStore } from "@/store/order-store";
import { formatINR } from "@/lib/utils";
import { Award, IndianRupee, ShoppingBag, TrendingUp } from "lucide-react";

export function AnalyticsView() {
  const { orders } = useOrderStore();
  const metrics = useMemo(() => {
    const validOrders = orders.filter((order) => !["rejected", "cancelled"].includes(order.status));
    const revenue = validOrders.reduce((sum, order) => sum + order.total, 0);
    const quantities = new Map<string, { name: string; count: number; revenue: number }>();
    validOrders.forEach((order) => order.items.forEach((item) => {
      const value = quantities.get(item.menuItem.id) ?? { name: item.menuItem.name, count: 0, revenue: 0 };
      value.count += item.quantity;
      value.revenue += item.itemTotal;
      quantities.set(item.menuItem.id, value);
    }));
    return { revenue, aov: validOrders.length ? Math.round(revenue / validOrders.length) : 0, topProducts: Array.from(quantities.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5) };
  }, [orders]);

  return <div className="space-y-5">
    <header className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[.17em] text-[#D54F62]">Reports &amp; analytics</p><h2 className="mt-1 font-serif text-2xl font-semibold">Order data overview</h2><p className="mt-1 text-xs text-[#846b65]">Calculated only from records saved in this browser demo.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">Demo data · not business reporting</span></div></header>
    <div className="grid gap-3 sm:grid-cols-3">
      {[{ title: "Recorded demo revenue", value: formatINR(metrics.revenue), icon: IndianRupee }, { title: "Saved demo orders", value: String(orders.length), icon: ShoppingBag }, { title: "Demo average order", value: formatINR(metrics.aov), icon: TrendingUp }].map(({ title, value, icon: Icon }) => <article key={title} className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><Icon className="h-4 w-4 text-[#D54F62]" /><p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#846b65]">{title}</p><strong className="mt-1 block font-serif text-2xl text-[#492a25]">{value}</strong></article>)}
    </div>
    <section className="rounded-2xl border border-[#f0e1e2] bg-white p-5"><div className="flex items-center gap-2"><Award className="h-4 w-4 text-[#D54F62]" /><h3 className="font-semibold">Products in saved demo orders</h3></div><p className="mt-1 text-[10px] text-[#927a73]">Sorted by line-item revenue; no external sales source is connected.</p>
      {metrics.topProducts.length ? <div className="mt-4 divide-y divide-[#f4eaeb]">{metrics.topProducts.map((product, index) => <div key={product.name} className="flex items-center justify-between gap-4 py-3 text-xs"><div className="flex min-w-0 items-center gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFF3F5] text-[10px] font-bold text-[#b34b59]">{index + 1}</span><span className="truncate font-semibold text-[#60433d]">{product.name}</span></div><span className="shrink-0 text-right text-[#846b65]">{product.count} sold <strong className="ml-2 text-[#783C2D]">{formatINR(product.revenue)}</strong></span></div>)}</div> : <div className="mt-4 rounded-xl bg-[#fffafb] p-5 text-center text-xs text-[#846b65]">No saved demo order items yet.</div>}
    </section>
    <div className="rounded-2xl border border-dashed border-[#e7cdd1] bg-[#fffafb] p-4 text-[10px] leading-5 text-[#846b65]">Real sales reporting requires a server-side order source, stable payment status, date/timezone rules, and access-controlled analytics. No projected totals or conversion claims are shown here.</div>
  </div>;
}
