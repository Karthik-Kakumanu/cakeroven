import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SavedAddress, SupportMessage } from "@/types/cafe";
import { STORE_CONFIG } from "@/store/store-config";

interface UserProfile {
  name: string;
  phone: string;
  email: string;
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
  signIn: (data: { name: string; phone: string; email: string }) => void;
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
      },

      signIn: (data) => {
        set({
          isAuthenticated: true,
          profile: { ...get().profile, ...data },
        });
      },

      signOut: () => {
        set({
          isAuthenticated: false,
          loyaltyCard: null,
          profile: { name: "", phone: "", email: "", avatar: "", isVipMember: false, vipExpiryDate: "", walletBalance: 0 },
        });
      },

      setLoyaltyCard: (loyaltyCard) => set({ loyaltyCard }),

      addAddress: (newAddr) => {
        const id = `addr-${Date.now()}`;
        const address: SavedAddress = { ...newAddr, id };
        const updated = [...get().savedAddresses, address];
        set({ savedAddresses: updated, selectedAddressId: id });
      },

      updateAddress: (id, partial) => {
        set({
          savedAddresses: get().savedAddresses.map((a) =>
            a.id === id ? { ...a, ...partial } : a
          ),
        });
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
      },

      setSelectedAddress: (id) => {
        set({ selectedAddressId: id });
      },

      setDefaultAddress: (id) => {
        const addresses = get().savedAddresses;
        if (!addresses.some((address) => address.id === id)) return;
        set({ savedAddresses: addresses.map((address) => ({ ...address, isDefault: address.id === id })), selectedAddressId: id });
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
    }),
    {
      name: "cakeroven-user-storage",
      version: 5,
      migrate: (persisted) => {
        if (persisted && typeof persisted === "object" && "profile" in persisted) {
          const state = persisted as UserState & { profile: UserProfile & { stampsCollected?: number } };
          return { ...state, isAuthenticated: false, loyaltyCard: null, profile: { name: "", phone: "", email: "", avatar: "", isVipMember: false, vipExpiryDate: "", walletBalance: 0 }, savedAddresses: [], selectedAddressId: "", favoriteItemIds: [], supportChat: [] };
        }
        return persisted as UserState;
      },
    }
  )
);
