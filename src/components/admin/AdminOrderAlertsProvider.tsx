"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useOrderStore } from "@/store/order-store";
import { MENU_ITEMS } from "@/data/cake-roven-menu";
import type { Order } from "@/types/cafe";
import { formatINR } from "@/lib/utils";
import { BellRing, Check, Clock3, Info, ShieldAlert, Volume2, X } from "lucide-react";

type AlarmTone = "classic" | "digital" | "urgent";
type AlertContextValue = {
  alarmEnabled: boolean;
  pendingCount: number;
  tone: AlarmTone;
  frequencySeconds: number;
  setTone: (tone: AlarmTone) => void;
  setFrequencySeconds: (seconds: number) => void;
  enableAlarm: () => Promise<void>;
  disableAlarm: () => void;
  playTest: () => void;
  simulateNewOrder: () => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);
export function useAdminOrderAlerts() {
  const context = useContext(AlertContext);
  if (!context) throw new Error("useAdminOrderAlerts must be used within AdminOrderAlertsProvider");
  return context;
}

function OrderAlertPopup({ order, onClose }: { order: Order; onClose: () => void }) {
  const { updateOrderStatus } = useOrderStore();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [prepTime, setPrepTime] = useState("15");
  const [waitSeconds, setWaitSeconds] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setWaitSeconds(Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [order.createdAt]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleAccept = () => {
    updateOrderStatus(order.id, "accepted", undefined, `${prepTime} minutes (demo)`);
    onClose();
  };
  const handleReject = () => {
    if (!reason.trim()) return;
    updateOrderStatus(order.id, "rejected", reason.trim());
    onClose();
  };

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-[#2b1919]/55 p-3 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="incoming-order-title" className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[1.5rem] border border-[#f1dadd] bg-white shadow-[0_30px_90px_-35px_rgba(36,19,18,.55)]">
        <header className="flex items-start justify-between gap-3 border-b border-[#f3e7e8] px-5 py-4 sm:px-6"><div><span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3F5] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#b34b59]"><BellRing className="h-3 w-3" /> New demo website order</span><h2 id="incoming-order-title" className="mt-2 font-serif text-2xl font-semibold text-[#492a25]">Order #{order.orderNumber}</h2></div><button type="button" onClick={onClose} aria-label="Close order notice; alarm continues" className="grid h-9 w-9 place-items-center rounded-full text-[#795e58] hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button></header>
        <div className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-[#fffafb] p-3"><span className="text-[9px] uppercase tracking-wider text-[#947870]">Waiting</span><strong className="mt-1 block text-sm tabular-nums text-[#563a35]">{Math.floor(waitSeconds / 60)}:{String(waitSeconds % 60).padStart(2, "0")}</strong></div><div className="rounded-xl bg-[#fffafb] p-3"><span className="text-[9px] uppercase tracking-wider text-[#947870]">Type · payment</span><strong className="mt-1 block text-[11px] capitalize text-[#563a35]">{order.orderType} · {order.paymentMethod.replaceAll("_", " ")}</strong></div></div>
          <div className="rounded-xl border border-dashed border-[#e8cfd2] bg-[#FFF8F9] p-3 text-[10px] leading-5 text-[#815b5d]">Sample order only. No customer name, phone, address, payment verification, or real kitchen dispatch is connected in this preview.</div>
          <div><h3 className="text-[10px] font-bold uppercase tracking-wider text-[#927a73]">Items ({order.items.reduce((sum, item) => sum + item.quantity, 0)})</h3><ul className="mt-2 divide-y divide-[#f5ebec] rounded-xl border border-[#f1e4e6]">{order.items.map((item) => <li key={item.cartItemId} className="flex items-center justify-between gap-3 px-3 py-2.5 text-[11px]"><span className="min-w-0 truncate font-semibold text-[#60433d]">{item.quantity} × {item.menuItem.name}{item.selectedSize ? ` · ${item.selectedSize.name}` : ""}</span><span className="shrink-0 text-[#775b54]">{formatINR(item.itemTotal)}</span></li>)}</ul></div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#f2e6e8] pt-3 text-[10px]"><span className="text-[#927a73]">Subtotal</span><strong className="text-right text-[#563a35]">{formatINR(order.subtotal)}</strong><span className="text-[#927a73]">Discount</span><strong className="text-right text-[#563a35]">−{formatINR(order.discount)}</strong><span className="text-[#927a73]">Delivery &amp; packaging</span><strong className="text-right text-[#563a35]">{formatINR(order.deliveryFee + order.packagingFee)}</strong><span className="font-semibold text-[#563a35]">Demo total</span><strong className="text-right text-sm text-[#563a35]">{formatINR(order.total)}</strong></div>
          <div className="rounded-xl border border-[#f0e1e2] bg-white p-3"><label className="text-[10px] font-semibold text-[#6c504a]">Preparation estimate for the demo workflow<select value={prepTime} onChange={(event) => setPrepTime(event.target.value)} className="mt-1.5 h-9 w-full rounded-lg border border-[#eadbdd] px-3 text-[10px] outline-none focus:border-[#D54F62]"><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="custom">Custom (configure in settings)</option></select></label></div>
          {rejecting && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3"><label className="text-[10px] font-semibold text-rose-900">Rejection reason required<select value={reason} onChange={(event) => setReason(event.target.value)} className="mt-1.5 h-9 w-full rounded-lg border border-rose-200 bg-white px-3 text-[10px] text-[#563a35] outline-none"><option value="">Select a reason</option><option>Item unavailable</option><option>Outside service area</option><option>Unable to prepare in time</option><option>Other</option></select></label><p className="mt-2 text-[9px] text-rose-800">No refund is processed. Payment/refund backend is not connected.</p></div>}
          <div className="grid grid-cols-2 gap-2"><button type="button" onClick={handleAccept} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-xs font-bold text-white transition hover:bg-emerald-800"><Check className="h-4 w-4" />Accept sample</button>{rejecting ? <button type="button" onClick={handleReject} disabled={!reason.trim()} className="min-h-11 rounded-xl bg-rose-700 px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-45">Confirm rejection</button> : <button type="button" onClick={() => setRejecting(true)} className="min-h-11 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-800 hover:bg-rose-100">Reject sample</button>}</div>
          <p className="inline-flex items-start gap-1.5 text-[9px] leading-4 text-[#927a73]"><Info className="mt-0.5 h-3 w-3 shrink-0" />Closing this notice does not stop the alarm. The alarm stops when all sample orders are locally accepted or rejected.</p>
        </div>
      </section>
    </div>, document.body,
  );
}

export function AdminOrderAlertsProvider({ children }: { children: ReactNode }) {
  const { orders, placeOrder } = useOrderStore();
  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const [tone, setTone] = useState<AlarmTone>("classic");
  const [frequencySeconds, setFrequencySeconds] = useState(3);
  const [noticeOrderId, setNoticeOrderId] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const notificationRef = useRef<Notification | null>(null);
  const knownIdsRef = useRef<Set<string> | null>(null);
  const pendingOrders = orders.filter((order) => order.status === "placed");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("cakeroven-admin-alarm-settings");
      if (stored) {
        const settings = JSON.parse(stored) as { tone?: AlarmTone; frequencySeconds?: number };
        if (["classic", "digital", "urgent"].includes(settings.tone ?? "")) setTone(settings.tone!);
        if ([3, 5, 10].includes(settings.frequencySeconds ?? 3)) setFrequencySeconds(settings.frequencySeconds!);
      }
    } catch { /* Preferences are optional in this browser demo. */ }
  }, []);

  useEffect(() => {
    const currentIds = new Set(orders.map((order) => order.id));
    if (!knownIdsRef.current) { knownIdsRef.current = currentIds; return; }
    const incoming = orders.find((order) => order.status === "placed" && !knownIdsRef.current?.has(order.id));
    knownIdsRef.current = currentIds;
    if (incoming) {
      setNoticeOrderId(incoming.id);
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          notificationRef.current?.close();
          const notification = new Notification(`New Cake Roven order #${incoming.orderNumber}`, {
            body: `${incoming.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) · ${formatINR(incoming.total)} · Accept or reject in Admin`,
            tag: `cakeroven-order-${incoming.id}`,
            requireInteraction: true,
          });
          notification.onclick = () => {
            window.focus();
            notification.close();
          };
          notificationRef.current = notification;
        } catch {
          // Some browsers disable constructor-based notifications; the in-page alarm remains active.
        }
      }
    }
  }, [orders]);

  useEffect(() => {
    if (pendingOrders.length === 0) {
      notificationRef.current?.close();
      notificationRef.current = null;
    }
  }, [pendingOrders.length]);

  useEffect(() => () => notificationRef.current?.close(), []);

  const persistSettings = useCallback((next: { tone: AlarmTone; frequencySeconds: number }) => {
    try { window.localStorage.setItem("cakeroven-admin-alarm-settings", JSON.stringify(next)); } catch { /* Browser storage may be disabled. */ }
  }, []);
  const changeTone = useCallback((value: AlarmTone) => { setTone(value); persistSettings({ tone: value, frequencySeconds }); }, [frequencySeconds, persistSettings]);
  const changeFrequency = useCallback((value: number) => { setFrequencySeconds(value); persistSettings({ tone, frequencySeconds: value }); }, [persistSettings, tone]);

  const beep = useCallback(() => {
    const context = audioContextRef.current;
    if (!context || context.state !== "running") return;
    const pattern = tone === "digital" ? [880, 1175] : tone === "urgent" ? [440, 660, 440] : [660];
    const start = context.currentTime;
    pattern.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const time = start + index * 0.14;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.14, time + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.12);
    });
  }, [tone]);

  const enableAlarm = useCallback(async () => {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;
    try {
      audioContextRef.current ??= new AudioContextConstructor();
      await audioContextRef.current.resume();
      if ("Notification" in window && Notification.permission === "default") {
        await Notification.requestPermission();
      }
      setAlarmEnabled(true);
      beep();
    } catch { setAlarmEnabled(false); }
  }, [beep]);
  const disableAlarm = useCallback(() => { if (pendingOrders.length === 0) setAlarmEnabled(false); }, [pendingOrders.length]);
  const playTest = useCallback(() => { if (alarmEnabled) beep(); }, [alarmEnabled, beep]);

  useEffect(() => {
    if (!alarmEnabled || pendingOrders.length === 0) return;
    beep();
    const interval = window.setInterval(beep, frequencySeconds * 1000);
    return () => window.clearInterval(interval);
  }, [alarmEnabled, beep, frequencySeconds, pendingOrders.length]);

  const simulateNewOrder = useCallback(() => {
    const product = MENU_ITEMS[Math.floor(Math.random() * Math.min(MENU_ITEMS.length, 12))] ?? MENU_ITEMS[0];
    const now = new Date().toISOString();
    const order: Order = {
      id: `demo-${Date.now()}`,
      orderNumber: `DEMO-${String(Math.floor(1000 + Math.random() * 8999))}`,
      createdAt: now,
      status: "placed",
      orderType: "pickup",
      customer: { name: "Sample website customer", phone: "" },
      items: [{ cartItemId: `demo-${product.id}-${Date.now()}`, menuItem: product, quantity: 1, itemTotal: product.price, selectedCustomizations: [] }],
      subtotal: product.price,
      deliveryFee: 0,
      packagingFee: 0,
      tax: 0,
      discount: 0,
      total: product.price,
      paymentMethod: "upi",
      estimatedDeliveryTime: "15 minutes (demo)",
    };
    placeOrder(order);
    setNoticeOrderId(order.id);
  }, [placeOrder]);

  const value = useMemo<AlertContextValue>(() => ({ alarmEnabled, pendingCount: pendingOrders.length, tone, frequencySeconds, setTone: changeTone, setFrequencySeconds: changeFrequency, enableAlarm, disableAlarm, playTest, simulateNewOrder }), [alarmEnabled, changeFrequency, changeTone, disableAlarm, enableAlarm, frequencySeconds, pendingOrders.length, playTest, simulateNewOrder, tone]);
  const noticeOrder = noticeOrderId ? orders.find((order) => order.id === noticeOrderId && order.status === "placed") : undefined;

  return <AlertContext.Provider value={value}>{children}{noticeOrder && <OrderAlertPopup key={noticeOrder.id} order={noticeOrder} onClose={() => setNoticeOrderId(null)} />}</AlertContext.Provider>;
}

export function OrderAlertSettings() {
  const { alarmEnabled, pendingCount, tone, frequencySeconds, setTone, setFrequencySeconds, enableAlarm, disableAlarm, playTest } = useAdminOrderAlerts();
  return <section className="rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-[0_10px_25px_-22px_rgba(83,42,42,.45)]"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#D54F62]">Order alert settings</p><h3 className="mt-1 font-semibold text-[#563a35]">Admin order alarm</h3><p className="mt-1 text-[10px] leading-5 text-[#8c746d]">Enable once from this admin page. The alarm repeats until every pending order is accepted or rejected, including when another admin tab places the order.</p></div><BellRing className={`h-5 w-5 shrink-0 ${alarmEnabled && pendingCount ? "animate-pulse text-[#D54F62]" : "text-[#b8908d]"}`} /></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-semibold text-[#73564f]">Sound<select value={tone} onChange={(event) => setTone(event.target.value as AlarmTone)} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-xs outline-none focus:border-[#D54F62]"><option value="classic">Classic restaurant beep</option><option value="digital">Digital order bell</option><option value="urgent">Urgent kitchen alert</option></select></label><label className="text-[10px] font-semibold text-[#73564f]">Repeat frequency<select value={frequencySeconds} onChange={(event) => setFrequencySeconds(Number(event.target.value))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-xs outline-none focus:border-[#D54F62]"><option value={3}>Every 3 seconds</option><option value={5}>Every 5 seconds</option><option value={10}>Every 10 seconds</option></select></label></div><div className="mt-4 flex flex-wrap items-center gap-2"><button type="button" onClick={alarmEnabled ? disableAlarm : () => void enableAlarm()} disabled={alarmEnabled && pendingCount > 0} aria-describedby={alarmEnabled && pendingCount > 0 ? "alarm-pending-lock" : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${alarmEnabled ? "bg-[#783C2D] hover:bg-[#603126]" : "bg-[#D54F62] hover:bg-[#c74458]"}`}><Volume2 className="h-3.5 w-3.5" />{alarmEnabled ? pendingCount ? "Alert active until orders are handled" : "Disable alarm" : "Enable sound & notifications"}</button><button type="button" onClick={playTest} disabled={!alarmEnabled} className="min-h-10 rounded-full border border-[#ead3d6] px-4 text-[10px] font-semibold text-[#783C2D] disabled:opacity-40">Test alarm</button><span role="status" className="text-[10px] text-[#846b65]">{alarmEnabled ? pendingCount ? `${pendingCount} order${pendingCount === 1 ? "" : "s"} awaiting decision` : "Sound and notification permission enabled" : "Click enable once to allow sound and notifications"}</span>{alarmEnabled && pendingCount > 0 && <span id="alarm-pending-lock" className="basis-full text-[9px] text-[#846b65]">Active order alerts cannot be silenced until pending orders are accepted or rejected.</span>}</div><p className="mt-3 flex items-start gap-1.5 text-[9px] leading-4 text-[#947a73]"><ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" />Browser audio cannot play after the browser is fully closed. Notifications work while the admin page is in the background.</p></section>;
}
