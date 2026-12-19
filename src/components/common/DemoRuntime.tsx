"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const AdminGlobalOrderWatcher = dynamic(
  () => import("@/components/admin/AdminGlobalOrderWatcher").then((m) => m.AdminGlobalOrderWatcher),
  { ssr: false },
);

const DEMO_STORAGE_KEYS = new Set([
  "cakeroven-cart-storage",
  "cakeroven-user-storage",
  "cakeroven-demo-settings",
  "cakeroven-menu-demo-edits",
]);

/** Same-origin demo persistence sync. Lazy-loads target store modules only when another tab modifies them. */
export function DemoRuntime() {
  const [hasAdminToken, setHasAdminToken] = useState(false);

  useEffect(() => {
    try {
      setHasAdminToken(Boolean(window.localStorage.getItem("cr_adminToken")));
    } catch {
      setHasAdminToken(false);
    }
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
      } else if (event.key === "cakeroven-user-storage") {
        void import("@/store/user-store").then((m) => m.useUserStore.persist.rehydrate());
      } else if (event.key === "cakeroven-demo-settings") {
        void import("@/store/demo-settings-store").then((m) => m.useDemoSettingsStore.persist.rehydrate());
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
    // Push delivery must not wait for an idle callback. If the admin closes the
    // page before the callback runs, there is no worker available to receive a
    // background order push.
    void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
  }, []);

  return hasAdminToken ? <AdminGlobalOrderWatcher /> : null;
}
