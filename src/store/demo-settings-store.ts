import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DemoSettingsState {
  storeOpen: boolean;
  manualOverride: "open" | "closed" | null;
  setStoreOpen: (open: boolean) => void;
  clearStoreOverride: () => void;
  syncStoreSchedule: () => void;
}

export const isWithinStoreHours = (date = new Date()) => {
  const minutes = date.getHours() * 60 + date.getMinutes();
  return minutes >= 10 * 60 && minutes < 23 * 60;
};

export const useDemoSettingsStore = create<DemoSettingsState>()(persist(
  (set) => ({
    storeOpen: true,
    manualOverride: null,
    setStoreOpen: (storeOpen) => set({ storeOpen, manualOverride: storeOpen ? "open" : "closed" }),
    clearStoreOverride: () => set({ manualOverride: null, storeOpen: isWithinStoreHours() }),
    syncStoreSchedule: () => set((state) => state.manualOverride ? state : { storeOpen: isWithinStoreHours() }),
  }),
  { name: "cakeroven-demo-settings", partialize: (state) => ({ storeOpen: state.storeOpen, manualOverride: state.manualOverride }) },
));
