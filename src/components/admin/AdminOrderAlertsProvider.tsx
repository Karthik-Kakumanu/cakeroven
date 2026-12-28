"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useOrderStore } from "@/store/order-store";
import { MENU_ITEMS } from "@/data/cake-roven-menu";
import { mapAdminDatabaseOrder } from "@/lib/admin-orders-client";
import type { Order, OrderStatus } from "@/types/cafe";
import { formatINR } from "@/lib/utils";
import {
  BellRing,
  Check,
  Info,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Upload,
  Volume2,
  X,
} from "lucide-react";

const DEFAULT_ALARM_AUDIO_URL = "/audio/admin-order-alarm.wav";
const ARMED_STORAGE_KEY = "cakeroven-admin-alarm-armed";
const CUSTOM_AUDIO_STORAGE_KEY = "cakeroven-admin-custom-alarm-audio";
const CUSTOM_AUDIO_NAME_KEY = "cakeroven-admin-custom-alarm-name";
const VAPID_KEY_STORAGE_KEY = "cakeroven-admin-vapid-key";
const MAX_CUSTOM_AUDIO_BYTES = 1.5 * 1024 * 1024;

type PushStatus = "unknown" | "subscribed" | "not-configured" | "permission-denied" | "unsupported" | "idle";

type AlertContextValue = {
  alarmEnabled: boolean;
  audioUnlocked: boolean;
  ringing: boolean;
  pendingCount: number;
  pendingOrders: Order[];
  serverOrders: Order[] | null;
  serverError: string;
  notificationPermission: NotificationPermission | "unsupported";
  pushStatus: PushStatus;
  pushSubscriptionCount: number;
  missingVapidVars: string[];
  iosNeedsHomeScreenInstall: boolean;
  customAudioName: string | null;
  enableAlarm: () => Promise<void>;
  disableAlarm: () => Promise<void>;
  playTest: () => Promise<void>;
  sendTestPush: () => Promise<{ ok: boolean; message: string }>;
  uploadCustomAudio: (file: File) => Promise<void>;
  resetCustomAudio: () => void;
  refreshOrders: () => Promise<void>;
  updateLiveOrderStatus: (orderId: string, status: OrderStatus, reason?: string, estimatedDeliveryTime?: string) => Promise<boolean>;
  openPendingPopup: () => void;
  simulateNewOrder: () => void;
  unsubscribeOnSignOut: () => Promise<void>;
};

const AlertContext = createContext<AlertContextValue | null>(null);

export function useAdminOrderAlerts() {
  const context = useContext(AlertContext);
  if (!context) throw new Error("useAdminOrderAlerts must be used within AdminOrderAlertsProvider");
  return context;
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replaceAll("-", "+").replaceAll("_", "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function OrderAlertPopup({
  order,
  pendingCount,
  isLiveServerOrder,
  onAccept,
  onReject,
  onClose,
}: {
  order: Order;
  pendingCount: number;
  isLiveServerOrder: boolean;
  onAccept: (orderId: string, prepMinutes: string) => Promise<void>;
  onReject: (orderId: string, reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [prepTime, setPrepTime] = useState("25");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [waitSeconds, setWaitSeconds] = useState(0);

  useEffect(() => {
    const updateWait = () => {
      const createdMs = new Date(order.createdAt).getTime();
      setWaitSeconds(Number.isFinite(createdMs) ? Math.max(0, Math.floor((Date.now() - createdMs) / 1000)) : 0);
    };
    updateWait();
    const timer = window.setInterval(updateWait, 1000);
    return () => window.clearInterval(timer);
  }, [order.createdAt]);

  const handleAccept = async () => {
    setSubmitting(true);
    setActionError("");
    try {
      await onAccept(order.id, prepTime);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not accept order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) return;
    setSubmitting(true);
    setActionError("");
    try {
      await onReject(order.id, reason.trim());
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not reject order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-[#2b1919]/75 p-3 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="incoming-order-title"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-[1.5rem] border-2 border-[#D54F62] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_30px_90px_-30px_rgba(213,79,98,0.65)]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#f3e7e8] bg-[#FFF3F5] px-5 py-4 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D54F62] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white animate-pulse">
              <BellRing className="h-3.5 w-3.5" />
              {isLiveServerOrder ? "Live Incoming Order" : "Demo Incoming Order"}
              {pendingCount > 1 ? ` · ${pendingCount} Waiting` : ""}
            </span>
            <h2 id="incoming-order-title" className="mt-2 font-serif text-2xl font-semibold text-[#492a25]">
              Order #{order.orderNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize popup (alarm keeps ringing until accepted or rejected)"
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#795e58] hover:bg-[#ffe4e8]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[#fffafb] p-3 border border-[#f5e5e7]">
              <span className="text-[9px] uppercase tracking-wider text-[#947870]">Waiting</span>
              <strong className="mt-1 block text-base tabular-nums text-[#D54F62]">
                {Math.floor(waitSeconds / 60)}:{String(waitSeconds % 60).padStart(2, "0")}
              </strong>
            </div>
            <div className="rounded-xl bg-[#fffafb] p-3 border border-[#f5e5e7]">
              <span className="text-[9px] uppercase tracking-wider text-[#947870]">Type · payment</span>
              <strong className="mt-1 block text-xs capitalize text-[#563a35]">
                {order.orderType} · {order.paymentMethod.replaceAll("_", " ").toUpperCase()}
              </strong>
            </div>
          </div>

          {isLiveServerOrder && (
            <div className="rounded-xl border border-[#f0dfe1] bg-[#fffafb] p-3 text-xs text-[#563a35]">
              <p className="font-bold text-[#492a25]">
                {order.customer.name}
                {order.customer.phone ? ` · ${order.customer.phone}` : ""}
              </p>
              {order.orderType === "delivery" && order.customer.deliveryAddress && (
                <p className="mt-1 text-[11px] leading-4 text-[#7c615a]">
                  {order.customer.deliveryAddress.flat}, {order.customer.deliveryAddress.street}
                  {order.customer.deliveryAddress.landmark ? `, ${order.customer.deliveryAddress.landmark}` : ""},{" "}
                  {order.customer.deliveryAddress.city} - {order.customer.deliveryAddress.pincode}
                </p>
              )}
            </div>
          )}

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#927a73]">
              Items ({order.items.reduce((sum, item) => sum + item.quantity, 0)})
            </h3>
            <ul className="mt-2 divide-y divide-[#f5ebec] rounded-xl border border-[#f1e4e6]">
              {order.items.map((item) => {
                const customizationLabels = item.selectedCustomizations
                  .flatMap((group) => group.selectedOptions.map((option) => option.name))
                  .filter(Boolean);
                return (
                  <li key={item.cartItemId} className="px-3 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 font-semibold text-[#492a25]">
                        {item.quantity} × {item.menuItem.name}
                        {item.selectedSize ? ` · ${item.selectedSize.name}` : ""}
                      </span>
                      <span className="shrink-0 font-bold text-[#775b54]">{formatINR(item.itemTotal)}</span>
                    </div>
                    {customizationLabels.length > 0 && (
                      <p className="mt-1 text-[10px] text-[#7c5f56]">{customizationLabels.join(" · ")}</p>
                    )}
                    {item.specialInstructions && (
                      <p className="mt-1 text-[10px] italic text-[#b34b59]">Note: “{item.specialInstructions}”</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {order.specialInstructions && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <strong>Customer note:</strong> {order.specialInstructions}
            </div>
          )}

          <div className="space-y-1 border-t border-[#f2e6e8] pt-3 text-[11px] text-[#7c5f56]">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
            {order.deliveryFee > 0 && <div className="flex justify-between"><span>Delivery fee</span><span>{formatINR(order.deliveryFee)}</span></div>}
            {order.tax > 0 && <div className="flex justify-between"><span>GST</span><span>{formatINR(order.tax)}</span></div>}
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−{formatINR(order.discount)}</span></div>}
            <div className="flex items-baseline justify-between pt-1.5 text-xs font-semibold text-[#563a35]">
              <span>Order Total</span>
              <strong className="font-serif text-xl text-[#492a25]">{formatINR(order.total)}</strong>
            </div>
          </div>

          <div className="rounded-xl border border-[#f0e1e2] bg-white p-3">
            <label className="text-[10px] font-semibold text-[#6c504a]">
              Preparation estimate
              <select
                value={prepTime}
                onChange={(event) => setPrepTime(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs outline-none focus:border-[#D54F62]"
              >
                <option value="15">15 minutes</option>
                <option value="20">20 minutes</option>
                <option value="25">25 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
              </select>
            </label>
          </div>

          {rejecting && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
              <label className="text-[10px] font-semibold text-rose-900">
                Rejection reason required
                <select
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-rose-200 bg-white px-3 text-xs text-[#563a35] outline-none"
                >
                  <option value="">Select a reason</option>
                  <option>Item unavailable</option>
                  <option>Outside service area</option>
                  <option>Unable to prepare in time</option>
                  <option>Other</option>
                </select>
              </label>
            </div>
          )}

          {actionError && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
              {actionError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleAccept()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {submitting && !rejecting ? "Accepting…" : "Accept Order"}
            </button>
            {rejecting ? (
              <button
                type="button"
                disabled={submitting || !reason.trim()}
                onClick={() => void handleReject()}
                className="min-h-12 rounded-xl bg-rose-700 px-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                {submitting ? "Rejecting…" : "Confirm Reject"}
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => setRejecting(true)}
                className="min-h-12 rounded-xl border border-rose-300 bg-rose-50 px-3 text-sm font-bold text-rose-800 hover:bg-rose-100"
              >
                Reject Order
              </button>
            )}
          </div>

          <p className="inline-flex items-start gap-1.5 text-[10px] leading-4 text-[#927a73]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Alarm audio plays continuously with zero pause across all logged-in admin devices until every pending order is accepted or rejected.
          </p>
        </div>
      </section>
    </div>,
    document.body,
  );
}

export function AdminOrderAlertsProvider({ children }: { children: ReactNode }) {
  const { orders: localOrders, placeOrder, updateOrderStatus: updateLocalOrderStatus } = useOrderStore();
  const [serverOrders, setServerOrders] = useState<Order[] | null>(null);
  const [serverError, setServerError] = useState("");
  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [pushStatus, setPushStatus] = useState<PushStatus>("unknown");
  const [pushSubscriptionCount, setPushSubscriptionCount] = useState(0);
  const [missingVapidVars, setMissingVapidVars] = useState<string[]>([]);
  const [iosNeedsHomeScreenInstall, setIosNeedsHomeScreenInstall] = useState(false);
  const [customAudioSrc, setCustomAudioSrc] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [noticeOrderId, setNoticeOrderId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const decodedBufferRef = useRef<{ url: string; buffer: AudioBuffer } | null>(null);
  const bufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const keepaliveSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const fallbackOscillatorTimerRef = useRef<number | null>(null);
  const vibrateTimerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const notificationRef = useRef<Notification | null>(null);
  const knownIdsRef = useRef<Set<string> | null>(null);

  const livePlacedOrders = useMemo(
    () => (serverOrders ?? []).filter((order) => order.status === "placed"),
    [serverOrders],
  );
  const localPlacedOrders = useMemo(
    () => localOrders.filter((order) => order.status === "placed"),
    [localOrders],
  );
  const pendingOrders = useMemo(() => {
    const merged = new Map<string, Order>();
    for (const order of livePlacedOrders) merged.set(order.id, order);
    for (const order of localPlacedOrders) {
      if (!merged.has(order.id)) merged.set(order.id, order);
    }
    return Array.from(merged.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [livePlacedOrders, localPlacedOrders]);

  const activeAudioUrl = customAudioSrc || DEFAULT_ALARM_AUDIO_URL;

  const ensureAudioElement = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const audio = new Audio(activeAudioUrl);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 1;
      audio.setAttribute("playsinline", "true");
      audio.setAttribute("webkit-playsinline", "true");
      audioRef.current = audio;
    } else if (!audioRef.current.src.endsWith(activeAudioUrl) && audioRef.current.src !== activeAudioUrl) {
      const wasPlaying = !audioRef.current.paused;
      audioRef.current.src = activeAudioUrl;
      audioRef.current.load();
      if (wasPlaying) void audioRef.current.play().catch(() => undefined);
    }
    return audioRef.current;
  }, [activeAudioUrl]);

  const stopWebAudioFallback = useCallback(() => {
    if (bufferSourceRef.current) {
      try {
        bufferSourceRef.current.stop();
        bufferSourceRef.current.disconnect();
      } catch {
        // Ignore if already stopped.
      }
      bufferSourceRef.current = null;
    }
    if (fallbackOscillatorTimerRef.current !== null) {
      window.clearInterval(fallbackOscillatorTimerRef.current);
      fallbackOscillatorTimerRef.current = null;
    }
  }, []);

  const loadDecodedBuffer = useCallback(async (url: string) => {
    const ctx = audioContextRef.current;
    if (!ctx) return null;
    if (decodedBufferRef.current?.url === url) return decodedBufferRef.current.buffer;
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      decodedBufferRef.current = { url, buffer: decoded };
      return decoded;
    } catch {
      return null;
    }
  }, []);

  // Keeps the Web Audio engine alive silently while armed so incoming orders ring immediately
  // even when the admin tab is minimized or the phone screen is locked.
  const ensureAudioKeepalive = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx || ctx.state !== "running" || keepaliveSourceRef.current) return;
    try {
      const silentBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0.00001;
      source.buffer = silentBuffer;
      source.loop = true;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      keepaliveSourceRef.current = source;
    } catch {
      // Optional keepalive.
    }
  }, []);

  const stopAudioKeepalive = useCallback(() => {
    if (keepaliveSourceRef.current) {
      try {
        keepaliveSourceRef.current.stop();
        keepaliveSourceRef.current.disconnect();
      } catch {
        // Ignore.
      }
      keepaliveSourceRef.current = null;
    }
  }, []);

  const playWebAudioPulse = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const freqs = [1174.66, 1567.98, 1318.51, 2093.0];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.2;
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.45, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }, []);

  const startContinuousAlarm = useCallback(async () => {
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext;
    let startedBufferLoop = false;

    if (AudioCtx) {
      audioContextRef.current ??= new AudioCtx();
      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume().catch(() => undefined);
      }
      if (audioContextRef.current.state === "running") {
        setAudioUnlocked(true);
        ensureAudioKeepalive();
        const buffer = await loadDecodedBuffer(activeAudioUrl);
        if (buffer && !bufferSourceRef.current) {
          try {
            const source = audioContextRef.current.createBufferSource();
            const gain = audioContextRef.current.createGain();
            gain.gain.value = 1;
            source.buffer = buffer;
            source.loop = true;
            source.connect(gain);
            gain.connect(audioContextRef.current.destination);
            source.start(0);
            bufferSourceRef.current = source;
            startedBufferLoop = true;
          } catch {
            startedBufferLoop = false;
          }
        } else if (bufferSourceRef.current) {
          startedBufferLoop = true;
        }
      }
    }

    const audio = ensureAudioElement();
    let startedElement = false;
    if (audio && !startedBufferLoop) {
      audio.loop = true;
      audio.volume = 1;
      try {
        await audio.play();
        startedElement = true;
        setAudioUnlocked(true);
      } catch {
        startedElement = false;
      }
    }

    if (!startedBufferLoop && !startedElement) {
      if (audioContextRef.current?.state === "running") {
        setAudioUnlocked(true);
        stopWebAudioFallback();
        playWebAudioPulse();
        fallbackOscillatorTimerRef.current = window.setInterval(playWebAudioPulse, 850);
      }
    }

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: "New Cake Roven Order!",
          artist: "Tap Admin to Accept or Reject",
          album: "Cake Roven Business Studio",
          artwork: [{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }],
        });
        navigator.mediaSession.playbackState = "playing";
      } catch {
        // MediaSession is optional.
      }
    }

    if ("wakeLock" in navigator && !wakeLockRef.current) {
      void navigator.wakeLock.request("screen").then((sentinel) => {
        wakeLockRef.current = sentinel;
      }).catch(() => undefined);
    }

    // Chrome blocks vibration until the frame has had a user activation. The
    // alarm audio/push path must still work, so vibration is optional.
    if ("vibrate" in navigator && navigator.userActivation?.hasBeenActive && vibrateTimerRef.current === null) {
      navigator.vibrate([500, 150, 500, 150, 800]);
      vibrateTimerRef.current = window.setInterval(() => {
        navigator.vibrate([500, 150, 500, 150, 800]);
      }, 1700);
    }
  }, [activeAudioUrl, ensureAudioElement, ensureAudioKeepalive, loadDecodedBuffer, playWebAudioPulse, stopWebAudioFallback]);

  const stopContinuousAlarm = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopWebAudioFallback();
    if (vibrateTimerRef.current !== null) {
      window.clearInterval(vibrateTimerRef.current);
      vibrateTimerRef.current = null;
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator && navigator.userActivation?.hasBeenActive) {
      navigator.vibrate(0);
    }
    if (wakeLockRef.current) {
      void wakeLockRef.current.release().catch(() => undefined);
      wakeLockRef.current = null;
    }
    if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
      try {
        navigator.mediaSession.playbackState = "none";
      } catch {
        // Optional.
      }
    }
  }, [stopWebAudioFallback]);

  const clearSystemNotifications = useCallback(async () => {
    notificationRef.current?.close();
    notificationRef.current = null;
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration("/");
        const notes = await reg?.getNotifications({ tag: "cakeroven-pending-order" });
        notes?.forEach((note) => note.close());
      } catch {
        // Ignore if SW unavailable.
      }
    }
  }, []);

  const showSystemNotification = useCallback(async (order: Order) => {
    if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") return;
    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const title = `New Cake Roven Order #${order.orderNumber} · ${formatINR(order.total)}`;
    const body = `${itemCount} item(s): ${order.items.slice(0, 2).map((i) => `${i.quantity}× ${i.menuItem.name}`).join(", ")} · Accept or reject in Admin`;

    if ("serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration("/");
        if (reg) {
          await reg.showNotification(title, {
            body,
            icon: "/icons/icon-192.png",
            badge: "/icons/icon-192.png",
            tag: "cakeroven-pending-order",
            silent: false,
            renotify: true,
            requireInteraction: true,
            vibrate: [600, 200, 600, 200, 600, 200, 900],
          } as NotificationOptions);
          return;
        }
      } catch {
        // Fall through to window Notification constructor.
      }
    }

    try {
      notificationRef.current?.close();
      const notification = new Notification(title, {
        body,
        icon: "/icons/icon-192.png",
        tag: `cakeroven-order-${order.id}`,
        requireInteraction: true,
      });
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
      notificationRef.current = notification;
    } catch {
      // Constructor notifications disabled on some mobile browsers.
    }
  }, []);

  const syncPushSubscription = useCallback(async () => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      setPushStatus("unsupported");
      return;
    }
    if (Notification.permission === "denied") {
      setPushStatus("permission-denied");
      return;
    }

    const token = window.localStorage.getItem("cr_adminToken") || "";
    if (!token) return;

    try {
      const vapidResponse = await fetch("/api/admin/push/subscribe", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!vapidResponse.ok) return;
      const vapidData = (await vapidResponse.json()) as {
        configured?: boolean;
        publicKey?: string | null;
        missingVars?: string[];
        subscriptionCount?: number;
      };
      setMissingVapidVars(Array.isArray(vapidData.missingVars) ? vapidData.missingVars : []);
      setPushSubscriptionCount(Number(vapidData.subscriptionCount || 0));
      if (!vapidData.configured || !vapidData.publicKey) {
        setPushStatus("not-configured");
        return;
      }

      // Always ensure the worker exists before asking PushManager for a
      // subscription. This also recovers from users who previously cleared
      // site data or from a worker that was unregistered during an update.
      let registration = await navigator.serviceWorker.getRegistration("/");
      if (!registration) {
        registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      }
      if (!registration) {
        setPushStatus("idle");
        return;
      }

      await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      const previousKey = window.localStorage.getItem(VAPID_KEY_STORAGE_KEY);
      if (subscription && previousKey !== vapidData.publicKey) {
        await subscription.unsubscribe().catch(() => undefined);
        subscription = null;
      }
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidData.publicKey),
        });
      }

      const subJson = subscription.toJSON();
      const saveResponse = await fetch("/api/admin/push/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          endpoint: subscription.endpoint,
          keys: subJson.keys,
        }),
      });
      if (saveResponse.ok) {
        window.localStorage.setItem(VAPID_KEY_STORAGE_KEY, vapidData.publicKey);
        setPushStatus("subscribed");
        setPushSubscriptionCount((c) => Math.max(1, c));
      } else {
        setPushStatus("idle");
      }
    } catch {
      setPushStatus("idle");
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem("cr_adminToken") || "";
    if (!token) return;
    try {
      const response = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) {
        setServerError(`Unable to load live orders (${response.status}).`);
        return;
      }
      const data = (await response.json()) as { orders?: Array<Record<string, unknown>> };
      setServerOrders((data.orders || []).map(mapAdminDatabaseOrder));
      setServerError("");
    } catch {
      setServerError("Network error while refreshing live orders.");
    }
  }, []);

  // Load saved preferences and auto-arm if previously enabled on this admin device.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const ua = navigator.userAgent || "";
    const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIosNeedsHomeScreenInstall(isIos && !isStandalone);
    setNotificationPermission("Notification" in window ? Notification.permission : "unsupported");
    try {
      const requestedOrderId = new URLSearchParams(window.location.search).get("orderId");
      if (requestedOrderId) setNoticeOrderId(requestedOrderId);
      const savedAudio = window.localStorage.getItem(CUSTOM_AUDIO_STORAGE_KEY);
      const savedName = window.localStorage.getItem(CUSTOM_AUDIO_NAME_KEY);
      if (savedAudio) setCustomAudioSrc(savedAudio);
      if (savedName) setCustomAudioName(savedName);
      if (window.localStorage.getItem(ARMED_STORAGE_KEY) === "true") {
        setAlarmEnabled(true);
        if ("Notification" in window && Notification.permission === "granted") {
          void syncPushSubscription();
        }
      } else {
        setPushStatus("idle");
      }
    } catch {
      setPushStatus("idle");
    }
  }, [syncPushSubscription]);

  // Unlock audio automatically on first interaction if previously armed.
  useEffect(() => {
    if (!alarmEnabled || audioUnlocked || typeof window === "undefined") return;
    const unlock = async () => {
      try {
        const AudioCtx = window.AudioContext;
        if (AudioCtx) {
          audioContextRef.current ??= new AudioCtx();
          if (audioContextRef.current.state === "suspended") {
            await audioContextRef.current.resume();
          }
          ensureAudioKeepalive();
          void loadDecodedBuffer(activeAudioUrl);
        }
        const audio = ensureAudioElement();
        if (audio && pendingOrders.length === 0) {
          audio.muted = true;
          await audio.play();
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        }
        setAudioUnlocked(true);
        if (pendingOrders.length > 0) {
          void startContinuousAlarm();
        }
      } catch {
        // Wait for the next direct tap.
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("touchend", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchend", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [activeAudioUrl, alarmEnabled, audioUnlocked, ensureAudioElement, ensureAudioKeepalive, loadDecodedBuffer, pendingOrders.length, startContinuousAlarm]);

  // Continuous live order polling (3s) + SW message bridge so backgrounded/locked PWAs react immediately.
  useEffect(() => {
    void refreshOrders();
    const timer = window.setInterval(() => {
      void refreshOrders();
    }, 3000);
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshOrders();
      }
    };
    document.addEventListener("visibilitychange", onFocusOrVisible);
    window.addEventListener("focus", onFocusOrVisible);

    const onServiceWorkerMessage = (event: MessageEvent) => {
      const msg = event.data as { type?: string; orderId?: string | null } | null;
      if (!msg?.type) return;
      if (msg.type === "ADMIN_NEW_ORDER_PUSH" || msg.type === "ADMIN_ORDERS_CLEARED" || msg.type === "ADMIN_OPEN_ORDERS") {
        void refreshOrders();
        if (msg.orderId) setNoticeOrderId(msg.orderId);
      }
    };
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", onServiceWorkerMessage);
    }

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.removeEventListener("focus", onFocusOrVisible);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", onServiceWorkerMessage);
      }
    };
  }, [refreshOrders]);

  // Detect newly arrived placed orders & surface popup + system notification.
  useEffect(() => {
    const allOrders = [...(serverOrders ?? []), ...localOrders];
    const currentIds = new Set(allOrders.map((order) => order.id));

    if (!knownIdsRef.current) {
      knownIdsRef.current = currentIds;
      const firstPlaced = pendingOrders[0];
      if (firstPlaced) {
        setNoticeOrderId(firstPlaced.id);
      }
      return;
    }

    const incoming = pendingOrders.find((order) => !knownIdsRef.current?.has(order.id));
    knownIdsRef.current = currentIds;
    if (incoming) {
      setNoticeOrderId(incoming.id);
      if (alarmEnabled) {
        void showSystemNotification(incoming);
      }
    } else if (pendingOrders.length > 0 && !noticeOrderId) {
      setNoticeOrderId(pendingOrders[0].id);
    }
  }, [alarmEnabled, localOrders, noticeOrderId, pendingOrders, serverOrders, showSystemNotification]);

  const pendingOrderIdsKey = useMemo(
    () => pendingOrders.map((order) => order.id).join(","),
    [pendingOrders],
  );
  const pendingOrdersRef = useRef<Order[]>(pendingOrders);
  pendingOrdersRef.current = pendingOrders;

  // Start or stop continuous loud alarm strictly based on pendingOrders.length > 0.
  useEffect(() => {
    if (alarmEnabled && pendingOrderIdsKey) {
      void startContinuousAlarm();
      const notifyInterval = window.setInterval(() => {
        const firstOrder = pendingOrdersRef.current[0];
        if (firstOrder && (document.visibilityState !== "visible" || !audioUnlocked)) {
          void showSystemNotification(firstOrder);
        }
      }, 6000);
      return () => window.clearInterval(notifyInterval);
    }
    stopContinuousAlarm();
    if (!pendingOrderIdsKey) {
      void clearSystemNotifications();
    }
  }, [alarmEnabled, audioUnlocked, clearSystemNotifications, pendingOrderIdsKey, showSystemNotification, startContinuousAlarm, stopContinuousAlarm]);

  useEffect(() => () => {
    stopContinuousAlarm();
    stopAudioKeepalive();
  }, [stopAudioKeepalive, stopContinuousAlarm]);

  const enableAlarm = useCallback(async () => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext;
      if (AudioCtx) {
        audioContextRef.current ??= new AudioCtx();
        if (audioContextRef.current.state === "suspended") {
          await audioContextRef.current.resume();
        }
        ensureAudioKeepalive();
        void loadDecodedBuffer(activeAudioUrl);
      }
      const audio = ensureAudioElement();
      if (audio) {
        audio.muted = false;
        audio.currentTime = 0;
        await audio.play();
        if (pendingOrders.length === 0) {
          window.setTimeout(() => {
            if (audioRef.current && pendingOrders.length === 0) {
              audioRef.current.pause();
              audioRef.current.currentTime = 0;
            }
          }, 900);
        }
      }
      setAudioUnlocked(true);
    } catch {
      // Even if audio element threw, continue enabling notifications & push.
    }

    if ("Notification" in window) {
      try {
        const perm = Notification.permission === "default"
          ? await Notification.requestPermission()
          : Notification.permission;
        setNotificationPermission(perm);
      } catch {
        // Keep current permission state.
      }
    }

    setAlarmEnabled(true);
    try {
      window.localStorage.setItem(ARMED_STORAGE_KEY, "true");
    } catch {
      // Ignore storage error.
    }
    await syncPushSubscription();
  }, [activeAudioUrl, ensureAudioElement, ensureAudioKeepalive, loadDecodedBuffer, pendingOrders.length, syncPushSubscription]);

  const unsubscribeOnSignOut = useCallback(async () => {
    stopContinuousAlarm();
    stopAudioKeepalive();
    await clearSystemNotifications();
    setAlarmEnabled(false);
    try {
      window.localStorage.removeItem(ARMED_STORAGE_KEY);
      window.localStorage.removeItem(VAPID_KEY_STORAGE_KEY);
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration("/");
        const sub = await reg?.pushManager.getSubscription();
        if (sub) {
          const token = window.localStorage.getItem("cr_adminToken") || "";
          if (token) {
            await fetch("/api/admin/push/subscribe", {
              method: "DELETE",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ endpoint: sub.endpoint }),
            }).catch(() => undefined);
          }
          await sub.unsubscribe().catch(() => undefined);
        }
      }
    } catch {
      // Ignore cleanup failures during sign-out.
    }
  }, [clearSystemNotifications, stopAudioKeepalive, stopContinuousAlarm]);

  const sendTestPush = useCallback(async () => {
    const token = window.localStorage.getItem("cr_adminToken") || "";
    if (!token) return { ok: false, message: "Please sign in as admin first." };
    await syncPushSubscription();
    const res = await fetch("/api/admin/push/test", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; sent?: number; totalSubscriptions?: number; message?: string };
    if (!res.ok) return { ok: false, message: data.message || "Test push failed." };
    if (!data.totalSubscriptions) {
      return { ok: false, message: "No subscribed admin devices yet. Tap Enable Loud Alarm & Push on each phone/laptop first." };
    }
    return {
      ok: Boolean(data.ok),
      message: data.ok
        ? `Sent test push to ${data.sent}/${data.totalSubscriptions} admin device(s).`
        : `Push returned errors for ${data.totalSubscriptions} subscription(s). Check VAPID keys & re-enable.`,
    };
  }, [syncPushSubscription]);

  const disableAlarm = useCallback(async () => {
    if (pendingOrders.length > 0) return;
    await unsubscribeOnSignOut();
    setPushStatus("idle");
  }, [pendingOrders.length, unsubscribeOnSignOut]);

  const playTest = useCallback(async () => {
    const audio = ensureAudioElement();
    if (audio) {
      try {
        audio.muted = false;
        audio.currentTime = 0;
        await audio.play();
        setAudioUnlocked(true);
        window.setTimeout(() => {
          if (audioRef.current && pendingOrders.length === 0) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
          }
        }, 2000);
        return;
      } catch {
        // Fall back to Web Audio pulse.
      }
    }
    const AudioCtx = window.AudioContext;
    if (AudioCtx) {
      audioContextRef.current ??= new AudioCtx();
      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume().catch(() => undefined);
      }
      playWebAudioPulse();
    }
  }, [ensureAudioElement, pendingOrders.length, playWebAudioPulse]);

  const uploadCustomAudio = useCallback(async (file: File) => {
    if (!file.type.startsWith("audio/")) {
      throw new Error("Please select an MP3, WAV, OGG, or M4A audio file.");
    }
    if (file.size > MAX_CUSTOM_AUDIO_BYTES) {
      throw new Error("Audio file must be 1.5 MB or smaller (keep ringtones 2–8 seconds long).");
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Could not read audio file."));
      reader.readAsDataURL(file);
    });
    window.localStorage.setItem(CUSTOM_AUDIO_STORAGE_KEY, dataUrl);
    window.localStorage.setItem(CUSTOM_AUDIO_NAME_KEY, file.name);
    setCustomAudioSrc(dataUrl);
    setCustomAudioName(file.name);
  }, []);

  const resetCustomAudio = useCallback(() => {
    window.localStorage.removeItem(CUSTOM_AUDIO_STORAGE_KEY);
    window.localStorage.removeItem(CUSTOM_AUDIO_NAME_KEY);
    setCustomAudioSrc(null);
    setCustomAudioName(null);
  }, []);

  const updateLiveOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, reason?: string, estimatedDeliveryTime?: string) => {
      const isLive = Boolean(serverOrders?.some((order) => order.id === orderId));
      if (isLive) {
        const token = window.localStorage.getItem("cr_adminToken") || "";
        const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            rejectionReason: reason,
            estimatedDeliveryTime,
          }),
        });
        if (!response.ok) return false;
        setServerOrders((current) =>
          current?.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  status,
                  rejectionReason: reason,
                  estimatedDeliveryTime: estimatedDeliveryTime || order.estimatedDeliveryTime,
                }
              : order,
          ) || null,
        );
        void refreshOrders();
        return true;
      }

      updateLocalOrderStatus(orderId, status, reason, estimatedDeliveryTime);
      return true;
    },
    [refreshOrders, serverOrders, updateLocalOrderStatus],
  );

  const simulateNewOrder = useCallback(() => {
    const product = MENU_ITEMS[Math.floor(Math.random() * Math.min(MENU_ITEMS.length, 12))] ?? MENU_ITEMS[0];
    const now = new Date().toISOString();
    const order: Order = {
      id: `demo-${Date.now()}`,
      orderNumber: `DEMO-${String(Math.floor(1000 + Math.random() * 8999))}`,
      createdAt: now,
      status: "placed",
      orderType: "delivery",
      customer: { name: "Sample website customer", phone: "+91 98765 43210" },
      items: [{ cartItemId: `demo-${product.id}-${Date.now()}`, menuItem: product, quantity: 1, itemTotal: product.price, selectedCustomizations: [] }],
      subtotal: product.price,
      deliveryFee: 0,
      packagingFee: 0,
      tax: 0,
      discount: 0,
      total: product.price,
      paymentMethod: "upi",
      estimatedDeliveryTime: "25 minutes (demo)",
    };
    placeOrder(order);
    setNoticeOrderId(order.id);
  }, [placeOrder]);

  const openPendingPopup = useCallback(() => {
    if (pendingOrders.length > 0) {
      setNoticeOrderId(pendingOrders[0].id);
    }
  }, [pendingOrders]);

  const noticeOrder = noticeOrderId
    ? pendingOrders.find((order) => order.id === noticeOrderId) ?? pendingOrders[0]
    : undefined;
  const noticeIsLive = Boolean(noticeOrder && serverOrders?.some((order) => order.id === noticeOrder.id));

  const value = useMemo<AlertContextValue>(
    () => ({
      alarmEnabled,
      audioUnlocked,
      ringing: alarmEnabled && pendingOrders.length > 0,
      pendingCount: pendingOrders.length,
      pendingOrders,
      serverOrders,
      serverError,
      notificationPermission,
      pushStatus,
      pushSubscriptionCount,
      missingVapidVars,
      iosNeedsHomeScreenInstall,
      customAudioName,
      enableAlarm,
      disableAlarm,
      playTest,
      sendTestPush,
      uploadCustomAudio,
      resetCustomAudio,
      refreshOrders,
      updateLiveOrderStatus,
      openPendingPopup,
      simulateNewOrder,
      unsubscribeOnSignOut,
    }),
    [
      alarmEnabled,
      audioUnlocked,
      customAudioName,
      disableAlarm,
      enableAlarm,
      missingVapidVars,
      notificationPermission,
      openPendingPopup,
      pendingOrders,
      playTest,
      pushStatus,
      pushSubscriptionCount,
      refreshOrders,
      iosNeedsHomeScreenInstall,
      resetCustomAudio,
      sendTestPush,
      serverError,
      serverOrders,
      simulateNewOrder,
      unsubscribeOnSignOut,
      updateLiveOrderStatus,
      uploadCustomAudio,
    ],
  );

  return (
    <AlertContext.Provider value={value}>
      {children}
      {noticeOrder && (
        <OrderAlertPopup
          key={noticeOrder.id}
          order={noticeOrder}
          pendingCount={pendingOrders.length}
          isLiveServerOrder={noticeIsLive}
          onAccept={async (orderId, prepMinutes) => {
            const ok = await updateLiveOrderStatus(orderId, "accepted", undefined, `${prepMinutes} minutes`);
            if (!ok) throw new Error("Failed to accept order. Please retry.");
            setNoticeOrderId(null);
          }}
          onReject={async (orderId, reason) => {
            const ok = await updateLiveOrderStatus(orderId, "rejected", reason);
            if (!ok) throw new Error("Failed to reject order. Please retry.");
            setNoticeOrderId(null);
          }}
          onClose={() => setNoticeOrderId(null)}
        />
      )}
    </AlertContext.Provider>
  );
}

export function OrderAlertBanner() {
  const { alarmEnabled, audioUnlocked, ringing, pendingCount, iosNeedsHomeScreenInstall, enableAlarm, openPendingPopup } = useAdminOrderAlerts();

  if (ringing) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D54F62] bg-[#D54F62] px-4 py-3 text-white shadow-lg"
      >
        <div className="flex items-center gap-3">
          <BellRing className="h-5 w-5 shrink-0 animate-bounce" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider">
              {pendingCount} Incoming {pendingCount === 1 ? "Order" : "Orders"} Waiting!
            </p>
            <p className="text-[11px] text-white/90">
              {audioUnlocked
                ? "Loud alarm is ringing continuously until accepted or rejected."
                : "Tap button to unlock loud sound on this browser and handle the order."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!audioUnlocked) void enableAlarm();
            openPendingPopup();
          }}
          className="min-h-10 rounded-full bg-white px-4 text-xs font-extrabold text-[#D54F62] shadow-sm hover:bg-[#FFF3F5]"
        >
          Accept / Reject Order
        </button>
      </div>
    );
  }

  if (!alarmEnabled || !audioUnlocked) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7c2c8] bg-[#FFF3F5] px-4 py-3 text-[#492a25]">
        <div className="flex items-center gap-3">
          <Volume2 className="h-5 w-5 shrink-0 text-[#D54F62]" />
          <div>
            <p className="text-xs font-bold">
              {alarmEnabled
                ? "Tap once to unlock loud order alarm sound on this device"
                : "Enable loud incoming order alarm & push alerts on this admin device"}
            </p>
            <p className="text-[11px] text-[#7c5d56]">
              Only logged-in admin devices ring continuously when a customer places an order. Customers never receive admin alerts.
            </p>
            {iosNeedsHomeScreenInstall && (
              <p className="mt-1 text-[11px] font-semibold text-amber-800">
                iPhone/iPad: Tap Share → Add to Home Screen, then open Cake Roven from your Home Screen icon to unlock iOS background Push alerts.
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void enableAlarm()}
          className="min-h-10 rounded-full bg-[#D54F62] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#bd3f52]"
        >
          {alarmEnabled ? "Tap to Arm Sound" : "Enable Loud Alarm & Permissions"}
        </button>
      </div>
    );
  }

  return null;
}

export function OrderAlertSettings() {
  const {
    alarmEnabled,
    audioUnlocked,
    ringing,
    pendingCount,
    notificationPermission,
    pushStatus,
    pushSubscriptionCount,
    missingVapidVars,
    iosNeedsHomeScreenInstall,
    customAudioName,
    enableAlarm,
    disableAlarm,
    playTest,
    sendTestPush,
    uploadCustomAudio,
    resetCustomAudio,
  } = useAdminOrderAlerts();
  const [uploadError, setUploadError] = useState("");
  const [testPushMsg, setTestPushMsg] = useState("");
  const [sendingTestPush, setSendingTestPush] = useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setUploadError("");
    try {
      await uploadCustomAudio(file);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Could not load custom audio.");
    }
  };

  return (
    <section className="rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-[0_10px_25px_-22px_rgba(83,42,42,.45)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#D54F62]">
            Admin-Only Order Alarm
          </p>
          <h3 className="mt-1 font-serif text-lg font-semibold text-[#563a35]">
            Continuous Loud Incoming Order Ring
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#8c746d]">
            Plays continuously with zero pause on every logged-in admin mobile &amp; desktop device until the order is accepted or rejected.
          </p>
        </div>
        <BellRing className={`h-5 w-5 shrink-0 ${ringing ? "animate-bounce text-[#D54F62]" : "text-[#b8908d]"}`} />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3 text-[11px]">
        <div className="rounded-xl border border-[#f2e4e6] bg-[#fffafb] px-3 py-2">
          <span className="text-[#947870] block">Audio status</span>
          <strong className={alarmEnabled && audioUnlocked ? "text-emerald-700" : "text-amber-800"}>
            {alarmEnabled && audioUnlocked ? "Loud alarm armed" : "Needs 1-tap enable"}
          </strong>
        </div>
        <div className="rounded-xl border border-[#f2e4e6] bg-[#fffafb] px-3 py-2">
          <span className="text-[#947870] block">System notifications</span>
          <strong className={notificationPermission === "granted" ? "text-emerald-700" : "text-amber-800"}>
            {notificationPermission === "granted" ? "Allowed" : notificationPermission === "denied" ? "Blocked in browser" : "Not granted yet"}
          </strong>
        </div>
        <div className="rounded-xl border border-[#f2e4e6] bg-[#fffafb] px-3 py-2">
          <span className="text-[#947870] block">Background Web Push</span>
          <strong className={pushStatus === "subscribed" ? "text-emerald-700" : "text-[#783C2D]"}>
            {pushStatus === "subscribed"
              ? `Active (${pushSubscriptionCount} device${pushSubscriptionCount === 1 ? "" : "s"})`
              : iosNeedsHomeScreenInstall
              ? "Add to iPhone Home Screen first"
              : pushStatus === "not-configured"
              ? `Missing: ${missingVapidVars.join(", ") || "VAPID keys"}`
              : pushStatus === "permission-denied"
              ? "Permission denied"
              : pushStatus === "unsupported"
              ? "Not supported in this browser"
              : "Tap Enable to register"}
          </strong>
        </div>
      </div>
      {notificationPermission === "denied" && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-950">
          <p className="font-bold">Notifications are blocked for this site by your browser.</p>
          <p className="mt-1">To allow them on Android:</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            <li>Tap the site controls icon beside the address, then choose Permissions → Notifications → Allow.</li>
            <li>If that option is missing, open ⋮ → Settings → Site settings → Notifications → cakeroven.com → Allow.</li>
            <li>Return here, reload the page, then tap Enable Loud Alarm &amp; Push.</li>
          </ol>
          <p className="mt-1">If you installed Cake Roven as an app, also allow notifications in Android Settings → Apps → Cake Roven → Notifications.</p>
        </div>
      )}

      {iosNeedsHomeScreenInstall && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-950">
          <strong>iPhone / iPad setup:</strong> Safari browser tabs do not support Web Push on iOS. Tap <strong>Share → Add to Home Screen</strong>, then open Cake Roven from your Home Screen icon and tap <strong>Enable Loud Alarm &amp; Push</strong>.
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={alarmEnabled ? () => void disableAlarm() : () => void enableAlarm()}
          disabled={alarmEnabled && pendingCount > 0}
          className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
            alarmEnabled ? "bg-[#783C2D] hover:bg-[#603126]" : "bg-[#D54F62] hover:bg-[#c74458]"
          }`}
        >
          <Volume2 className="h-4 w-4" />
          {alarmEnabled
            ? pendingCount > 0
              ? `Ringing (${pendingCount} pending)`
              : "Disable on this device"
            : "Enable Loud Alarm & Push"}
        </button>

        <button
          type="button"
          onClick={() => void playTest()}
          className="min-h-10 rounded-full border border-[#ead3d6] px-4 text-xs font-semibold text-[#783C2D] hover:bg-[#FFF3F5]"
        >
          Test Loud Ring
        </button>

        <button
          type="button"
          disabled={sendingTestPush}
          onClick={async () => {
            setSendingTestPush(true);
            setTestPushMsg("");
            try {
              const res = await sendTestPush();
              setTestPushMsg(res.message);
            } finally {
              setSendingTestPush(false);
            }
          }}
          className="min-h-10 rounded-full border border-[#ead3d6] px-4 text-xs font-semibold text-[#783C2D] hover:bg-[#FFF3F5] disabled:opacity-50"
        >
          {sendingTestPush ? "Sending Push…" : "Test Push (All Devices)"}
        </button>
      </div>
      {testPushMsg && (
        <p className="mt-2 text-[11px] font-semibold text-[#783C2D]">{testPushMsg}</p>
      )}

      <div className="mt-4 rounded-xl border border-dashed border-[#e4ccd0] bg-[#fffafb] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#563a35]">
              Ringtone Audio: <span className="font-mono text-[#D54F62]">{customAudioName || "admin-order-alarm.wav (Built-in Loud Ring)"}</span>
            </p>
            <p className="mt-0.5 text-[10px] text-[#8c746d]">
              To change the global ringtone for all devices, replace <code className="font-mono">public/audio/admin-order-alarm.wav</code> in the repo, or upload a custom sound for this device below.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#783C2D] px-3 text-[11px] font-bold text-white hover:bg-[#5f2f23]">
              <Upload className="h-3.5 w-3.5" />
              Upload Custom Audio
              <input type="file" accept="audio/*" className="sr-only" onChange={(e) => void handleFileChange(e)} />
            </label>
            {customAudioName && (
              <button
                type="button"
                onClick={resetCustomAudio}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#ead3d6] px-3 text-[11px] font-semibold text-[#783C2D]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
        {uploadError && <p className="mt-2 text-[11px] font-semibold text-rose-700">{uploadError}</p>}
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-4 text-[#8c746d]">
        <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D54F62]" />
        <span>
          <strong>Mobile &amp; Lock-Screen Tip:</strong> Keep the Admin PWA open or minimized (do not swipe-kill it) with sound enabled so the continuous ring plays even when the screen is locked or while using other apps. Background Web Push wakes the device notification tray when VAPID keys are configured.
        </span>
      </p>
      <p className="mt-1.5 flex items-start gap-1.5 text-[10px] leading-4 text-[#947a73]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Active incoming-order alerts cannot be muted until accepted or rejected.
      </p>
    </section>
  );
}
