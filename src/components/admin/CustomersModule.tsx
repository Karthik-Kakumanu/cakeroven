"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, MapPin, Phone, RefreshCw, Search, ShoppingBag, UserRound } from "lucide-react";
import { formatINR } from "@/lib/utils";

type Address = Record<string, string | number | boolean | null>;
type Order = Record<string, unknown>;
type Customer = {
  id: string; name: string; phone: string; email: string | null; dob: string | null;
  orderCount: number; totalSpendPaise: number; lastOrderAt: string | null;
  addresses: Address[]; orders: Order[];
  crmMemberCode?: string | null; loyaltyStamps?: number; loyaltyRewards?: number;
};

function adminToken() { return window.localStorage.getItem("cr_adminToken") || ""; }
function text(value: unknown, fallback = "Not provided") { return value === null || value === undefined || value === "" ? fallback : String(value); }
function addressText(address: Address) { return [address.flat, address.street, address.landmark, address.city, address.pincode].filter(Boolean).join(", "); }
function dateText(value: unknown) { if (!value) return "Never"; const date = new Date(String(value)); return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }); }

export function CustomersModule() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/customers", { headers: { Authorization: `Bearer ${adminToken()}` }, cache: "no-store", signal });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof body.message === "string" ? body.message : "Unable to load customer profiles.");
      setCustomers(Array.isArray(body.customers) ? body.customers : []);
    } catch (cause) { if (cause instanceof DOMException && cause.name === "AbortError") return; setError(cause instanceof Error ? cause.message : "Unable to load customer profiles."); }
    finally { setLoading(false); }
  };
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, []);

  const searchIndex = useMemo(() => customers.map((customer) => ({ customer, text: [customer.name, customer.phone, customer.email, customer.dob, ...customer.addresses.map(addressText), ...customer.orders.map((order) => JSON.stringify(order))].filter(Boolean).join(" ").toLowerCase() })), [customers]);
  const filtered = useMemo(() => { const normalized = query.trim().toLowerCase(); return normalized ? searchIndex.filter(({ text: value }) => value.includes(normalized)).map(({ customer }) => customer) : customers; }, [customers, query, searchIndex]);
  return <div className="space-y-4">
    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-[0_10px_25px_-22px_rgba(83,42,42,.45)] sm:flex-row sm:items-end">
      <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D54F62]">Customer relationships · production</p><h2 className="mt-1 font-serif text-2xl font-semibold text-[#492a25]">Customer profiles</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-[#826a63]">Private profile data, every saved address and order history from the Cake Roven database.</p></div>
      <span className="inline-flex w-fit rounded-full border border-[#d8eadf] bg-[#effaf3] px-2.5 py-1 text-[9px] font-semibold text-[#197044]">{customers.length} profiles</span>
    </div>
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1e2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><label className="relative min-w-0 flex-1 sm:max-w-md"><span className="sr-only">Search customers</span><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a88e87]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, phone, address or order" className="h-10 w-full rounded-xl border border-[#eadbdd] pl-9 pr-3 text-base outline-none focus:border-[#D54F62] sm:text-xs" /></label><button type="button" onClick={() => void load()} disabled={loading} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#ead3d6] px-4 text-[10px] font-bold text-[#783C2D] disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />Refresh profiles</button></div>
    {error && <div className="rounded-xl border border-[#f0dadd] bg-[#FFF3F5] p-3 text-xs leading-5 text-[#83565a]">{error}</div>}
    {loading ? <div className="rounded-2xl border border-[#f0e1e2] bg-white p-10 text-center text-xs text-[#826a63]">Loading customer profiles…</div> : filtered.length ? <div className="space-y-3">{filtered.map((customer) => <article key={customer.id} className="rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-[0_10px_25px_-22px_rgba(83,42,42,.45)]"><div className="flex flex-col justify-between gap-4 lg:flex-row"><div><h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#563a35]"><UserRound className="h-4 w-4 text-[#D54F62]" />{customer.name}</h3><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[#826a63]"><span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{customer.phone}</span>{customer.email && <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" />{customer.email}</span>}<span>DOB: {text(customer.dob)}</span></div></div><div className="grid grid-cols-3 gap-2 text-center text-[10px]"><div className="rounded-xl bg-[#fff8f6] px-3 py-2"><strong className="block text-base text-[#563a35]">{customer.orderCount}</strong>orders</div><div className="rounded-xl bg-[#fff8f6] px-3 py-2"><strong className="block text-base text-[#563a35]">{formatINR(customer.totalSpendPaise / 100)}</strong>spent</div><div className="rounded-xl bg-[#fff8f6] px-3 py-2"><strong className="block text-xs text-[#563a35]">{dateText(customer.lastOrderAt)}</strong>last order</div></div></div><div className="mt-4 grid gap-4 border-t border-[#f5ebec] pt-4 lg:grid-cols-2"><section><h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8b6f68]"><MapPin className="h-3.5 w-3.5 text-[#D54F62]" />Saved addresses ({customer.addresses.length})</h4>{customer.addresses.length ? <div className="mt-2 space-y-2">{customer.addresses.map((address) => <div key={String(address.id)} className="rounded-xl border border-[#f2e4e5] bg-[#fffbfb] p-3 text-[10px] text-[#6f554e]"><strong className="text-[#563a35]">{text(address.tag, "Address")}{address.is_default ? " · Default" : ""}</strong><p className="mt-1">{addressText(address)}</p>{(address.latitude || address.longitude) && <p className="mt-1 text-[9px] text-[#967d76]">GPS: {text(address.latitude)}, {text(address.longitude)}{address.accuracy_meters ? ` · ±${address.accuracy_meters}m` : ""}</p>}</div>)}</div> : <p className="mt-2 text-[10px] text-[#927a73]">No saved address.</p>}</section><section><h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8b6f68]"><ShoppingBag className="h-3.5 w-3.5 text-[#D54F62]" />Order history ({customer.orders.length})</h4>{customer.orders.length ? <div className="mt-2 space-y-2">{customer.orders.slice(0, 8).map((order) => <details key={String(order.id)} className="rounded-xl border border-[#f2e4e5] bg-[#fffbfb] p-3 text-[10px] text-[#6f554e]"><summary className="cursor-pointer font-semibold text-[#563a35]">{text(order.order_number)} · {text(order.status)} · {formatINR(Number(order.total_paise || 0) / 100)}</summary><p className="mt-1">{dateText(order.created_at)} · {text(order.payment_method)} · {text(order.order_type)}</p><p className="mt-1">{Array.isArray(order.items) ? order.items.map((item: Record<string, unknown>) => `${text(item.name)} × ${text(item.quantity, "1")}`).join(", ") : "Items unavailable"}</p></details>)}</div> : <p className="mt-2 text-[10px] text-[#927a73]">No orders yet.</p>}</section></div></article>)}</div> : <div className="rounded-2xl border border-dashed border-[#e8cfd2] bg-white px-5 py-10 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#FFF3F5] text-[#D54F62]"><UserRound className="h-5 w-5" /></span><h3 className="mt-3 text-sm font-semibold text-[#563a35]">No customer profiles found</h3><p className="mx-auto mt-1 max-w-md text-[10px] leading-5 text-[#8c746d]">Profiles will appear after a customer verifies their phone number or completes checkout.</p></div>}
  </div>;
}
