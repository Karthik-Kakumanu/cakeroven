import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SavedAddress, SupportMessage } from "@/types/cafe";
import { STORE_CONFIG } from "@/store/store-config";
import { isSameCustomerAddress } from "@/lib/customer-address";

interface UserProfile {
  name: string;
  phone: string;
  email: string;
  dob: string;
  avatar: string;
  isVipMember: boolean;
  vipExpiryDate: string;
  walletBalance: number;
}

export interface LoyaltyCard {
  memberCode: string;
  name: string;
  phone: string;
  currentStamps: number;
  totalRewards: number;
  history?: Array<{ stamp_index?: number; stampIndex?: number; amount?: number; created_at?: string; createdAt?: string }>;
}

/** Keep coordinates usable after MySQL JSON serialization and old local storage data. */
export function normalizeSavedAddress(address: SavedAddress): SavedAddress {
  const latitudeValue = address.latitude as unknown;
  const longitudeValue = address.longitude as unknown;
  const accuracyValue = address.accuracyMeters as unknown;
  const latitude = latitudeValue == null || latitudeValue === "" ? NaN : Number(latitudeValue);
  const longitude = longitudeValue == null || longitudeValue === "" ? NaN : Number(longitudeValue);
  const accuracyMeters = accuracyValue == null || accuracyValue === "" ? NaN : Number(accuracyValue);
  return {
    ...address,
    latitude: Number.isFinite(latitude) && Math.abs(latitude) <= 90 ? latitude : undefined,
    longitude: Number.isFinite(longitude) && Math.abs(longitude) <= 180 ? longitude : undefined,
    accuracyMeters: Number.isFinite(accuracyMeters) ? accuracyMeters : undefined,
  };
}

interface UserState {
  isAuthenticated: boolean;
  profile: UserProfile;
  loyaltyCard: LoyaltyCard | null;
  savedAddresses: SavedAddress[];
  selectedAddressId: string;
  favoriteItemIds: string[];
  isPureVegOnly: boolean;
  supportChat: SupportMessage[];

  // Actions
  updateProfile: (data: Partial<UserProfile>) => void;
  signIn: (data: { name: string; phone: string; email: string; dob?: string }) => void;
  signOut: () => void;
  setLoyaltyCard: (card: LoyaltyCard | null) => void;
  addAddress: (address: Omit<SavedAddress, "id">) => void;
  updateAddress: (id: string, address: Partial<SavedAddress>) => void;
  deleteAddress: (id: string) => void;
  setSelectedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  getSelectedAddress: () => SavedAddress | undefined;
  toggleFavorite: (itemId: string) => void;
  isFavorite: (itemId: string) => boolean;
  setPureVegOnly: (vegOnly: boolean) => void;
  addSupportMessage: (text: string, sender?: "user" | "support") => void;
  clearSupportChat: () => void;
  hydrateAccount: (data: { name: string; phone: string; email?: string | null; dob?: string | null; avatar?: string | null; addresses?: SavedAddress[]; favoriteItemIds?: string[] }) => void;
}

const DEFAULT_ADDRESSES: SavedAddress[] = [];
const INITIAL_SUPPORT_MESSAGES: SupportMessage[] = [];
export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      loyaltyCard: null,
      profile: {
        name: "",
        phone: "",
        email: "",
        dob: "",
        avatar: "",
        isVipMember: false,
        vipExpiryDate: "",
        walletBalance: 0,
      },
      savedAddresses: DEFAULT_ADDRESSES,
      selectedAddressId: "addr-1",
      favoriteItemIds: [],
      isPureVegOnly: false,
      supportChat: INITIAL_SUPPORT_MESSAGES,

      updateProfile: (data) => {
        set({ profile: { ...get().profile, ...data } });
        if (get().isAuthenticated) void syncAccount(get());
      },

      signIn: (data) => {
        const oldPhone = get().profile.phone.replace(/\D/g, "").slice(-10);
        const newPhone = data.phone.replace(/\D/g, "").slice(-10);
        set({
          isAuthenticated: true,
          profile: { ...get().profile, ...data },
          ...(oldPhone && newPhone && oldPhone !== newPhone ? { savedAddresses: [], selectedAddressId: "", favoriteItemIds: [], loyaltyCard: null, supportChat: [] } : {}),
        });
      },

      signOut: () => {
        void fetch("/api/auth/session", { method: "DELETE", keepalive: true }).catch(() => undefined);
        set({
          isAuthenticated: false,
          loyaltyCard: null,
          savedAddresses: [],
          selectedAddressId: "",
          favoriteItemIds: [],
          supportChat: [],
          profile: { name: "", phone: "", email: "", dob: "", avatar: "", isVipMember: false, vipExpiryDate: "", walletBalance: 0 },
        });
      },

      setLoyaltyCard: (loyaltyCard) => set({ loyaltyCard }),

      addAddress: (newAddr) => {
        const addresses = get().savedAddresses;
        const existing = addresses.find((address) => isSameCustomerAddress(address, newAddr));
        if (existing) {
          set({
            savedAddresses: addresses.map((address) => {
              if (address.id === existing.id) {
                return {
                  ...address,
                  ...newAddr,
                  id: existing.id,
                  isDefault: newAddr.isDefault ?? address.isDefault,
                };
              }
              return newAddr.isDefault ? { ...address, isDefault: false } : address;
            }),
            selectedAddressId: existing.id,
          });
          void syncAccount(get());
          return;
        }
        const id = globalThis.crypto?.randomUUID?.() || `addr-${Date.now()}`;
        const address: SavedAddress = { ...newAddr, id };
        const updated = [
          ...addresses.map((savedAddress) =>
            newAddr.isDefault ? { ...savedAddress, isDefault: false } : savedAddress
          ),
          address,
        ];
        set({ savedAddresses: updated, selectedAddressId: id });
        void syncAccount(get());
      },

      updateAddress: (id, partial) => {
        if (!get().savedAddresses.some((address) => address.id === id)) return;
        set({
          savedAddresses: get().savedAddresses.map((address) => {
            if (address.id === id) return { ...address, ...partial };
            return partial.isDefault ? { ...address, isDefault: false } : address;
          }),
        });
        void syncAccount(get());
      },

      deleteAddress: (id) => {
        const remaining = get().savedAddresses.filter((a) => a.id !== id);
        set({
          savedAddresses: remaining,
          selectedAddressId:
            get().selectedAddressId === id
              ? remaining[0]?.id || ""
              : get().selectedAddressId,
        });
        void syncAccount(get());
      },

      setSelectedAddress: (id) => {
        set({ selectedAddressId: id });
      },

      setDefaultAddress: (id) => {
        const addresses = get().savedAddresses;
        if (!addresses.some((address) => address.id === id)) return;
        set({ savedAddresses: addresses.map((address) => ({ ...address, isDefault: address.id === id })), selectedAddressId: id });
        void syncAccount(get());
      },

      getSelectedAddress: () => {
        return (
          get().savedAddresses.find((a) => a.id === get().selectedAddressId) ||
          get().savedAddresses[0]
        );
      },

      toggleFavorite: (itemId) => {
        const current = get().favoriteItemIds;
        if (current.includes(itemId)) {
          set({ favoriteItemIds: current.filter((id) => id !== itemId) });
        } else {
          set({ favoriteItemIds: [...current, itemId] });
        }
        if (get().isAuthenticated) {
          void fetch(`/api/customer/favorites${current.includes(itemId) ? `?menuItemId=${encodeURIComponent(itemId)}` : ""}`, {
            method: current.includes(itemId) ? "DELETE" : "POST",
            headers: { "Content-Type": "application/json" },
            body: current.includes(itemId) ? undefined : JSON.stringify({ menuItemId: itemId }),
          }).catch(() => undefined);
        }
      },

      isFavorite: (itemId) => {
        return get().favoriteItemIds.includes(itemId);
      },

      setPureVegOnly: (isPureVegOnly) => {
        set({ isPureVegOnly });
      },

      addSupportMessage: (text, sender = "user") => {
        const newMsg: SupportMessage = {
          id: `msg-${Date.now()}`,
          sender,
          text,
          timestamp: new Date().toISOString(),
        };

        set({ supportChat: [...get().supportChat, newMsg] });

        // Automated bot response simulation
        if (sender === "user") {
          setTimeout(() => {
            let botReply = "Thank you for reaching out. This support reply is automated for the website preview.";
            const lower = text.toLowerCase();
            if (lower.includes("where") || lower.includes("track") || lower.includes("late")) {
              botReply = "Open Orders to see the latest status saved in this browser demo. Live staff updates and driver location are not connected.";
            } else if (lower.includes("cancel") || lower.includes("refund")) {
              botReply = `For help with an order, contact Cake Roven at ${STORE_CONFIG.phone}. This preview cannot process cancellations or refunds.`;
            } else if (lower.includes("custom") || lower.includes("milk") || lower.includes("sugar")) {
              botReply =
                "You can specify detailed instructions like Oat Milk, less sweet, or extra hot in the dish customization screen or drop-off note.";
            }

            get().addSupportMessage(botReply, "support");
          }, 900);
        }
      },

      clearSupportChat: () => {
        set({ supportChat: INITIAL_SUPPORT_MESSAGES });
      },

      hydrateAccount: (data) => {
        const localAddresses = get().savedAddresses.map(normalizeSavedAddress);
        const previousSelectedAddressId = get().selectedAddressId;
        const serverAddresses = Array.isArray(data.addresses) ? data.addresses.map(normalizeSavedAddress) : [];
        const addresses = serverAddresses.length ? serverAddresses : localAddresses;
        const selectedAddressId = addresses.some((address) => address.id === previousSelectedAddressId)
          ? previousSelectedAddressId
          : addresses.find((address) => address.isDefault)?.id || addresses[0]?.id || "";
        set({
          isAuthenticated: true,
          profile: { ...get().profile, name: data.name, phone: data.phone, email: data.email || "", dob: data.dob || "", avatar: data.avatar || get().profile.avatar },
          savedAddresses: addresses,
          selectedAddressId,
          favoriteItemIds: data.favoriteItemIds || [],
        });
      },
    }),
    {
      name: "cakeroven-user-storage",
      version: 7,
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        profile: state.profile,
        savedAddresses: state.savedAddresses,
        selectedAddressId: state.selectedAddressId,
        favoriteItemIds: state.favoriteItemIds,
        isPureVegOnly: state.isPureVegOnly,
      }),
      migrate: (persisted) => {
        return persisted as UserState;
      },
      merge: (persisted, current) => {
        const saved = persisted as Partial<UserState>;
        return {
          ...current,
          ...saved,
          savedAddresses: Array.isArray(saved.savedAddresses)
            ? saved.savedAddresses.map(normalizeSavedAddress)
            : current.savedAddresses,
        };
      },
    }
  )
);

function syncAccount(state: UserState) {
  if (!state.isAuthenticated || !state.profile.phone) return;
  void fetch("/api/customer/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: state.profile.name, phone: state.profile.phone, email: state.profile.email, dob: state.profile.dob, avatar: state.profile.avatar, addresses: state.savedAddresses }),
  }).catch(() => undefined);
}
