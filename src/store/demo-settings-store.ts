import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DemoSettingsState {
  storeOpen: boolean;
  setStoreOpen: (open: boolean) => void;
}

export const useDemoSettingsStore = create<DemoSettingsState>()(persist(
  (set) => ({ storeOpen: true, setStoreOpen: (storeOpen) => set({ storeOpen }) }),
  { name: "cakeroven-demo-settings", partialize: (state) => ({ storeOpen: state.storeOpen }) as DemoSettingsState },
));
