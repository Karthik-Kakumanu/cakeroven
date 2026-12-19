"use client";

import { useEffect, useMemo, useState } from "react";
import { Bike, Clock3, LocateFixed, LogOut, MapPin, Navigation, Phone, ShieldCheck, Truck } from "lucide-react";
import { STORE_MAP_URL } from "@/store/store-config";

type Address = { flat?: string; street?: string; landmark?: string; city?: string; pincode?: string; latitude?: number; longitude?: number };
type OrderItem = { item_name: string; quantity: number; item_total_paise: number };
type DeliveryOrder = { id: string; order_number: string; status: string; customer_name: string; customer_phone: string; delivery_address?: Address | string | null; total_paise: number; payment_method: string; estimated_delivery_time?: string | null; special_instructions?: string | null; created_at: string; items?: OrderItem[] };

const transitions: Record<string, { status: string; label: string }> = {
  assigned: { status: "picked-up", label: "Confirm pickup" },
  "picked-up": { status: "out-for-delivery", label: "Start delivery" },
  "out-for-delivery": { status: "delivered", label: "Mark delivered" },
};
const riderSteps = ["assigned", "picked-up", "out-for-delivery", "delivered"];
const money = (paise: number) => `₹${(Number(paise || 0) / 100).toLocaleString("en-IN")}`;

function parseAddress(value: DeliveryOrder["delivery_address"]): Address {
  if (typeof value !== "string") return value || {};
  try { return JSON.parse(value) as Address; } catch { return { street: value }; }
}
function addressText(address: Address) { return [address.flat, address.street, address.landmark, address.city, address.pincode].filter(Boolean).join(", "); }
function labelStatus(status: string) { return status.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()); }

export default function DeliveryPortalPage() {
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [rider, setRider] = useState<{ name: string } | null>(null);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<DeliveryOrder | null>(null);
  const [gpsState, setGpsState] = useState<"idle" | "active" | "waiting" | "blocked">("idle");
  const activeOrders = useMemo(() => orders.filter((order) => ["assigned", "picked-up", "out-for-delivery", "delivery-issue"].includes(order.status)), [orders]);

  useEffect(() => {
    const savedToken = localStorage.getItem("cr_deliveryToken");
    const savedRider = localStorage.getItem("cr_deliveryRider");
    if (savedToken) setToken(savedToken);
    if (savedRider) { try { setRider(JSON.parse(savedRider) as { name: string }); } catch { localStorage.removeItem("cr_deliveryRider"); } }
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/delivery/orders", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        const data = await response.json().catch(() => ({})) as { orders?: DeliveryOrder[]; message?: string };
        if (response.status === 401) { localStorage.removeItem("cr_deliveryToken"); localStorage.removeItem("cr_deliveryRider"); setToken(""); setRider(null); throw new Error("Your rider session has expired."); }
        if (!response.ok) throw new Error(data.message || "Unable to load assigned deliveries.");
        if (!cancelled) { setOrders(data.orders || []); setError(""); }
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Unable to load assigned deliveries."); }
    };
    void load();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 8000);
    const onVisibilityChange = () => { if (document.visibilityState === "visible") void load(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => { cancelled = true; window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisibilityChange); };
  }, [token]);

  useEffect(() => {
    if (!token || activeOrders.length === 0) { setGpsState("idle"); return; }
    if (!navigator.geolocation) { setGpsState("blocked"); return; }
    let stopped = false;
    let sending = false;
    const sendPosition = async (position: GeolocationPosition) => {
      if (sending || stopped) return;
      sending = true;
      try {
        await fetch("/api/delivery/location", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy }), keepalive: true });
        if (!stopped) setGpsState("active");
      } catch { if (!stopped) setGpsState("blocked"); } finally { sending = false; }
    };
    navigator.geolocation.getCurrentPosition(sendPosition, () => setGpsState("blocked"), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
    const watch = navigator.geolocation.watchPosition(sendPosition, () => setGpsState("blocked"), { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 });
    const pingTimer = window.setInterval(() => {
      navigator.geolocation.getCurrentPosition(sendPosition, () => undefined, { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 });
    }, 15000);
    setGpsState("waiting");
    return () => { stopped = true; navigator.geolocation.clearWatch(watch); window.clearInterval(pingTimer); };
  }, [token, activeOrders.length]);

  const login = async (event: React.FormEvent) => {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch("/api/delivery/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await response.json().catch(() => ({})) as { token?: string; rider?: { name: string }; message?: string };
      if (!response.ok || !data.token || !data.rider) throw new Error(data.message || "Invalid rider credentials.");
      localStorage.setItem("cr_deliveryToken", data.token); localStorage.setItem("cr_deliveryRider", JSON.stringify(data.rider)); setToken(data.token); setRider(data.rider); setPassword("");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); } finally { setLoading(false); }
  };
  const signOut = () => { localStorage.removeItem("cr_deliveryToken"); localStorage.removeItem("cr_deliveryRider"); setToken(""); setRider(null); setOrders([]); };
  const update = async (order: DeliveryOrder, status: string) => {
    setUpdatingId(order.id); setError("");
    try {
      const response = await fetch(`/api/delivery/orders/${order.id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
      const data = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) throw new Error(data.message || "Unable to update this delivery.");
      const refreshed = await fetch("/api/delivery/orders", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const refreshedData = await refreshed.json().catch(() => ({})) as { orders?: DeliveryOrder[]; message?: string };
      if (!refreshed.ok) throw new Error(refreshedData.message || "Delivery updated, but the latest queue could not be loaded.");
      setOrders(refreshedData.orders || []); setConfirming(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to update this delivery."); } finally { setUpdatingId(null); }
  };

  if (!token) return <main className="grid min-h-[100svh] place-items-center bg-[#fff8f9] px-4 py-6"><form onSubmit={login} className="w-full max-w-md space-y-4 rounded-[2rem] border border-[#f0e1e2] bg-white p-6 shadow-[0_24px_70px_rgba(92,34,40,.12)]"><div className="text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fff0f2]"><ShieldCheck className="h-7 w-7 text-[#d54f62]" /></div><p className="mt-5 text-[10px] font-bold uppercase tracking-[.2em] text-[#a33f4d]">Cake Roven · Rider access</p><h1 className="mt-2 font-serif text-3xl text-[#492a25]">Delivery portal</h1><p className="mt-2 text-sm leading-5 text-[#806c63]">Sign in to receive assigned orders and share your live route securely.</p></div><div><label htmlFor="delivery-username" className="mb-1.5 block text-sm font-semibold text-[#563a35]">Username</label><input id="delivery-username" required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" className="h-12 w-full rounded-xl border border-[#eadbdd] px-3 text-base outline-none focus:border-[#d54f62]" /></div><div><label htmlFor="delivery-password" className="mb-1.5 block text-sm font-semibold text-[#563a35]">Password</label><input id="delivery-password" required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="h-12 w-full rounded-xl border border-[#eadbdd] px-3 text-base outline-none focus:border-[#d54f62]" /></div>{error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}<button type="submit" disabled={loading} className="min-h-12 w-full rounded-full bg-[#a33f4d] text-sm font-bold text-white disabled:opacity-60">{loading ? "Signing in…" : "Open delivery portal"}</button><p className="text-center text-[11px] leading-5 text-[#6f5a54]">Use credentials created by the Cake Roven admin. Location is shared only during active deliveries.</p></form></main>;

  return <main className="min-h-[100svh] bg-[#fff8f9] px-3 py-4 pb-8 sm:px-5"><div className="mx-auto w-full max-w-md space-y-3"><header className="rounded-[1.75rem] border border-[#f0e1e2] bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#d54f62]">Cake Roven · delivery</p><h1 className="mt-1 font-serif text-3xl text-[#492a25]">Hi, {rider?.name || "rider"}</h1><p className="mt-1 text-xs text-[#806c63]">Your assigned route, customer details and delivery actions.</p></div><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#fff0f2]"><Truck className="h-5 w-5 text-[#d54f62]" /></div></div><div className="mt-4 grid grid-cols-2 gap-2"><span className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] font-bold ${gpsState === "active" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}><LocateFixed className="h-4 w-4" />{gpsState === "active" ? "GPS active" : gpsState === "waiting" ? "GPS starting" : gpsState === "blocked" ? "GPS blocked" : "GPS off"}</span><button onClick={signOut} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#eadbdd] text-[11px] font-bold text-[#783c2d]"><LogOut className="h-4 w-4" />Sign out</button></div><a href={STORE_MAP_URL} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#eadbdd] text-xs font-semibold text-[#783c2d]"><MapPin className="h-4 w-4" />Open store location</a></header>{error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}{activeOrders.length > 0 && <div className="rounded-2xl bg-[#492a25] px-4 py-3 text-xs leading-5 text-white"><p className="font-bold">Live route sharing is on</p><p className="mt-0.5 text-white/75">Your location is visible to Cake Roven and the customer until the delivery is completed.</p></div>}{orders.length === 0 ? <section className="rounded-[1.75rem] border border-[#f0e1e2] bg-white px-6 py-14 text-center shadow-sm"><Bike className="mx-auto h-11 w-11 text-[#c67a84]" /><h2 className="mt-4 font-serif text-2xl text-[#563a35]">No assigned deliveries</h2><p className="mt-2 text-sm leading-5 text-[#806c63]">Keep this page open. New assignments appear automatically.</p></section> : orders.map((order) => { const address = parseAddress(order.delivery_address); const action = transitions[order.status]; const currentStep = Math.max(0, riderSteps.indexOf(order.status)); return <article key={order.id} className="overflow-hidden rounded-[1.75rem] border border-[#f0e1e2] bg-white shadow-sm"><div className="border-b border-[#f3e6e5] p-5"><div className="flex items-start justify-between gap-3"><div><span className="text-[10px] font-bold uppercase tracking-[.16em] text-[#d54f62]">{labelStatus(order.status)}</span><h2 className="mt-1 font-serif text-2xl text-[#492a25]">#{order.order_number}</h2><p className="mt-1 text-xs text-[#846b65]">{order.payment_method.toUpperCase()} · {order.estimated_delivery_time || "Allow 25–30 minutes"}</p></div><strong className="text-lg text-[#783c2d]">{money(order.total_paise)}</strong></div><div className="mt-5 grid grid-cols-4 gap-1">{riderSteps.map((step, index) => <div key={step} className="space-y-1"><div className={`h-1.5 rounded-full ${index <= currentStep ? "bg-[#d54f62]" : "bg-[#eadbdd]"}`} /><p className={`text-[9px] ${index <= currentStep ? "font-bold text-[#783c2d]" : "text-[#a9948d]"}`}>{step === "out-for-delivery" ? "On route" : labelStatus(step)}</p></div>)}</div></div><div className="space-y-3 p-4"><div className="rounded-2xl bg-[#fffafb] p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wider text-[#9b827b]">Customer</p><p className="mt-1 text-sm font-bold text-[#563a35]">{order.customer_name}</p><a href={`tel:${order.customer_phone}`} className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#a24d59]"><Phone className="h-4 w-4" />{order.customer_phone}</a></div><a href={`https://www.google.com/maps/dir/?api=1&destination=${address.latitude && address.longitude ? `${address.latitude},${address.longitude}` : encodeURIComponent(addressText(address))}`} target="_blank" rel="noreferrer" className="grid min-h-11 min-w-11 place-items-center rounded-xl bg-[#d54f62] text-white" aria-label="Open navigation"><Navigation className="h-5 w-5" /></a></div><p className="mt-3 text-sm leading-5 text-[#806c63]">{addressText(address) || "Address details unavailable"}</p></div>{order.items && order.items.length > 0 && <div className="rounded-2xl border border-[#f0e1e2] p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-[#9b827b]">Order details</p><div className="mt-2 space-y-2">{order.items.map((item, index) => <div key={`${item.item_name}-${index}`} className="flex justify-between gap-3 text-sm text-[#563a35]"><span>{item.quantity} × {item.item_name}</span><span className="font-semibold">{money(item.item_total_paise)}</span></div>)}</div></div>}{order.special_instructions && <div className="rounded-2xl bg-amber-50 p-4 text-sm leading-5 text-amber-900"><p className="font-bold">Customer note</p><p className="mt-1">{order.special_instructions}</p></div>}{action && <button disabled={updatingId === order.id} onClick={() => action.status === "delivered" ? setConfirming(order) : void update(order, action.status)} className="min-h-12 w-full rounded-2xl bg-[#d54f62] px-4 text-sm font-bold text-white disabled:opacity-60">{updatingId === order.id ? "Updating…" : action.label}</button>}<p className="flex items-center justify-center gap-1.5 text-center text-[10px] text-[#9b827b]"><Clock3 className="h-3.5 w-3.5" />Keep GPS enabled while this order is active.</p></div></article>; })}</div>{confirming && <div className="fixed inset-0 z-50 grid place-items-end bg-[#211215]/55 p-3 sm:place-items-center"><div className="w-full max-w-md rounded-[1.75rem] bg-white p-5 shadow-2xl"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#d54f62]">Final confirmation</p><h2 className="mt-2 font-serif text-2xl text-[#492a25]">Mark order delivered?</h2><p className="mt-2 text-sm leading-5 text-[#806c63]">Confirm that you reached {confirming.customer_name} and handed over order #{confirming.order_number}.</p><div className="mt-4 rounded-2xl bg-[#fff8f9] p-4 text-sm text-[#563a35]"><p className="font-semibold">{addressText(parseAddress(confirming.delivery_address))}</p><p className="mt-1">Collect {money(confirming.total_paise)} · {confirming.payment_method.toUpperCase()}</p></div><div className="mt-4 grid grid-cols-2 gap-2"><button onClick={() => setConfirming(null)} className="min-h-12 rounded-2xl border border-[#eadbdd] text-sm font-bold text-[#783c2d]">Not yet</button><button disabled={updatingId === confirming.id} onClick={() => void update(confirming, "delivered")} className="min-h-12 rounded-2xl bg-[#d54f62] text-sm font-bold text-white">{updatingId === confirming.id ? "Saving…" : "Yes, delivered"}</button></div></div></div>}</main>;
}
