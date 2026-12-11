"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/user-store";

const DEMO_STORAGE_KEYS = new Set([
  "cakeroven-cart-storage",
  "cakeroven-orders-storage",
  "cakeroven-user-storage",
  "cakeroven-demo-settings",
  "cakeroven-menu-demo-edits",
]);

/** Same-origin demo persistence sync. Lazy-loads target store modules only when another tab modifies them. */
export function DemoRuntime() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const syncCustomer = (state: ReturnType<typeof useUserStore.getState>) => {
      if (!state.isAuthenticated || !state.profile.name || !state.profile.phone) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void fetch("/api/customer/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: state.profile.name, phone: state.profile.phone, email: state.profile.email, addresses: state.savedAddresses }) });
      }, 500);
    };
    syncCustomer(useUserStore.getState());
    const unsubscribe = useUserStore.subscribe(syncCustomer);
    return () => { if (timer) clearTimeout(timer); unsubscribe(); };
  }, []);

  useEffect(() => {
    void import("@/store/demo-settings-store").then((m) => m.useDemoSettingsStore.getState().syncStoreSchedule());
    const scheduleTimer = window.setInterval(() => {
      void import("@/store/demo-settings-store").then((m) => m.useDemoSettingsStore.getState().syncStoreSchedule());
    }, 30_000);
    const onStorage = (event: StorageEvent) => {
      if (!event.key || !DEMO_STORAGE_KEYS.has(event.key)) return;
      if (event.key === "cakeroven-cart-storage") {
        void import("@/store/cart-store").then((m) => m.useCartStore.persist.rehydrate());
      } else if (event.key === "cakeroven-orders-storage") {
        void import("@/store/order-store").then((m) => m.useOrderStore.persist.rehydrate());
      } else if (event.key === "cakeroven-user-storage") {
        void import("@/store/user-store").then((m) => m.useUserStore.persist.rehydrate());
      } else if (event.key === "cakeroven-demo-settings") {
        void import("@/store/demo-settings-store").then((m) => m.useDemoSettingsStore.persist.rehydrate());
      } else if (event.key === "cakeroven-menu-demo-edits") {
        void import("@/store/menu-override-store").then((m) => m.useMenuOverrideStore.persist.rehydrate());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => { window.clearInterval(scheduleTimer); window.removeEventListener("storage", onStorage); };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") {
      // A worker from a previous production preview can still control
      // localhost. Remove it in development so it cannot serve stale chunks.
      void navigator.serviceWorker.getRegistrations().then((registrations) =>
        Promise.all(registrations.map((registration) => registration.unregister())),
      );
      void caches.keys().then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith("cakeroven-")).map((key) => caches.delete(key))),
      );
      return;
    }
    const registerWorker = () => {
      void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    };
    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(registerWorker, { timeout: 3000 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timer = globalThis.setTimeout(registerWorker, 1200);
    return () => globalThis.clearTimeout(timer);
  }, []);

  return null;
}
