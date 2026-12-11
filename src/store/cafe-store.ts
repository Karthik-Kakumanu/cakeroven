import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORE_CONFIG } from "@/store/store-config";

interface CafeSettings {
  name: string;
  tagline: string;
  address: string;
  area: string;
  city: string;
  pincode: string;
  phone: string;
  email: string;
  isOpen: boolean;
  averagePrepTimeMinutes: number;
  deliveryRadiusKm: number;
  minimumOrderValue: number;
  freeDeliveryThreshold: number;
  soundAlertsEnabled: boolean;
  outOfStockItemIds: string[];

  // Actions
  setIsOpen: (isOpen: boolean) => void;
  setPrepTime: (minutes: number) => void;
  setDeliveryRadius: (km: number) => void;
  setSoundAlerts: (enabled: boolean) => void;
  toggleItemStock: (itemId: string) => void;
  isItemInStock: (itemId: string) => boolean;
}

export const useCafeStore = create<CafeSettings>()(
  persist(
    (set, get) => ({
      name: "Cake Roven",
      tagline: "Bakery & Continental",
      address: STORE_CONFIG.address,
      area: "Brindavan Gardens",
      city: STORE_CONFIG.city,
      pincode: STORE_CONFIG.pinCode,
      phone: STORE_CONFIG.phone,
      email: STORE_CONFIG.email,
      isOpen: true,
      averagePrepTimeMinutes: 25,
      deliveryRadiusKm: STORE_CONFIG.deliveryRadiusKm,
      minimumOrderValue: 0,
      freeDeliveryThreshold: STORE_CONFIG.freeDeliveryThreshold,
      soundAlertsEnabled: true,
      outOfStockItemIds: [],

      setIsOpen: (isOpen) => set({ isOpen }),
      setPrepTime: (averagePrepTimeMinutes) => set({ averagePrepTimeMinutes }),
      setDeliveryRadius: () => set({ deliveryRadiusKm: STORE_CONFIG.deliveryRadiusKm }),
      setSoundAlerts: (soundAlertsEnabled) => set({ soundAlertsEnabled }),

      toggleItemStock: (itemId) => {
        const current = get().outOfStockItemIds;
        if (current.includes(itemId)) {
          set({ outOfStockItemIds: current.filter((id) => id !== itemId) });
        } else {
          set({ outOfStockItemIds: [...current, itemId] });
        }
      },

      isItemInStock: (itemId) => {
        return !get().outOfStockItemIds.includes(itemId);
      },
    }),
    {
      name: "cakeroven-cafe-settings",
      version: 2,
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as Partial<CafeSettings>),
        name: STORE_CONFIG.storeName,
        address: STORE_CONFIG.address,
        city: STORE_CONFIG.city,
        pincode: STORE_CONFIG.pinCode,
        phone: STORE_CONFIG.phone,
        email: STORE_CONFIG.email,
        deliveryRadiusKm: STORE_CONFIG.deliveryRadiusKm,
        freeDeliveryThreshold: STORE_CONFIG.freeDeliveryThreshold,
      }),
    }
  )
);
