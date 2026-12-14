import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DemoSettingsState {
  storeOpen: boolean;
  manualOverride: "open" | "closed" | null;
  closedMessage: string;
  setStoreOpen: (open: boolean) => void;
  clearStoreOverride: () => void;
  syncStoreSchedule: () => Promise<void>;
}

export const isWithinStoreHours = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
  const minutes = Number(parts.find((part) => part.type === "hour")?.value || 0) * 60 + Number(parts.find((part) => part.type === "minute")?.value || 0);
  return minutes >= 10 * 60 && minutes < 23 * 60;
};

export const useDemoSettingsStore = create<DemoSettingsState>()(persist(
  (set) => ({
    storeOpen: true,
    manualOverride: null,
    closedMessage: "We are currently closed. Please visit again during store hours.",
    setStoreOpen: (storeOpen) => {
      set({ storeOpen, manualOverride: storeOpen ? "open" : "closed" });
      if (typeof window !== "undefined") void fetch("/api/admin/store-settings", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${window.localStorage.getItem("cr_adminToken") || ""}` }, body: JSON.stringify({ manualOverride: storeOpen ? "open" : "closed" }) }).then(() => useDemoSettingsStore.getState().syncStoreSchedule()).catch(() => undefined);
    },
    clearStoreOverride: () => {
      set({ manualOverride: null, storeOpen: isWithinStoreHours() });
      if (typeof window !== "undefined") void fetch("/api/admin/store-settings", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${window.localStorage.getItem("cr_adminToken") || ""}` }, body: JSON.stringify({ manualOverride: "automatic" }) }).then(() => useDemoSettingsStore.getState().syncStoreSchedule()).catch(() => undefined);
    },
    syncStoreSchedule: async () => {
      try {
        const response = await fetch("/api/store-settings", { cache: "no-store" });
        if (!response.ok) throw new Error("settings unavailable");
        const data = await response.json() as { open?: boolean; manualOverride?: "automatic" | "open" | "closed"; closedMessage?: string };
        set({ storeOpen: Boolean(data.open), manualOverride: data.manualOverride === "automatic" ? null : data.manualOverride || null, closedMessage: data.closedMessage || "We are currently closed. Please visit again during store hours." });
      } catch { set((state) => state.manualOverride ? state : { storeOpen: isWithinStoreHours() }); }
    },
  }),
  { name: "cakeroven-store-settings", partialize: (state) => ({ storeOpen: state.storeOpen, manualOverride: state.manualOverride, closedMessage: state.closedMessage }) },
));
