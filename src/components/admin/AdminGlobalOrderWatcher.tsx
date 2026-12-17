"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BellRing } from "lucide-react";

const DEFAULT_ALARM_AUDIO_URL = "/audio/admin-order-alarm.wav";
const ARMED_STORAGE_KEY = "cakeroven-admin-alarm-armed";
const CUSTOM_AUDIO_STORAGE_KEY = "cakeroven-admin-custom-alarm-audio";

/**
 * Lightweight watcher mounted only when an admin session token exists in localStorage
 * and the user is browsing non-/admin pages of the installed PWA (e.g. start_url "/").
 */
export function AdminGlobalOrderWatcher() {
  const [pendingCount, setPendingCount] = useState(0);
  const [isAdminRoute, setIsAdminRoute] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkRoute = () => {
      setIsAdminRoute(window.location.pathname === "/admin" || window.location.pathname.startsWith("/admin/"));
    };
    checkRoute();
    const routeTimer = window.setInterval(checkRoute, 1000);
    return () => window.clearInterval(routeTimer);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isAdminRoute) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }

    const token = window.localStorage.getItem("cr_adminToken") || "";
    if (!token) return;

    let cancelled = false;
    const poll = async () => {
      try {
        const res = await fetch("/api/admin/orders", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) {
          if (res.status === 401) {
            setPendingCount(0);
          }
          return;
        }
        const data = (await res.json()) as { orders?: Array<{ status?: string }> };
        if (cancelled) return;
        const count = (data.orders || []).filter((o) => String(o.status) === "placed").length;
        setPendingCount(count);
      } catch {
        // Ignore transient network failures.
      }
    };

    void poll();
    const timer = window.setInterval(() => void poll(), 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isAdminRoute]);

  useEffect(() => {
    if (typeof window === "undefined" || isAdminRoute) return;
    const armed = window.localStorage.getItem(ARMED_STORAGE_KEY) === "true";
    if (!armed || pendingCount === 0) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }

    const src = window.localStorage.getItem(CUSTOM_AUDIO_STORAGE_KEY) || DEFAULT_ALARM_AUDIO_URL;
    if (!audioRef.current) {
      audioRef.current = new Audio(src);
      audioRef.current.loop = true;
      audioRef.current.volume = 1;
    }
    void audioRef.current.play().catch(() => undefined);

    return () => {
      if (audioRef.current && pendingCount === 0) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [isAdminRoute, pendingCount]);

  if (isAdminRoute || pendingCount === 0) return null;

  return (
    <div
      role="alert"
      className="fixed left-3 right-3 top-3 z-[150] mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border-2 border-[#D54F62] bg-[#D54F62] px-4 py-3 text-white shadow-2xl"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <BellRing className="h-5 w-5 shrink-0 animate-bounce" />
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold uppercase tracking-wider">
            {pendingCount} Incoming {pendingCount === 1 ? "Order" : "Orders"} Waiting!
          </p>
          <p className="truncate text-[11px] text-white/90">
            Open Admin Console to accept or reject.
          </p>
        </div>
      </div>
      <Link
        href="/admin?tab=orders"
        className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white px-4 text-xs font-extrabold text-[#D54F62] shadow-sm"
      >
        Open Admin
      </Link>
    </div>
  );
}
