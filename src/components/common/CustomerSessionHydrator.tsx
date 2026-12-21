"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/user-store";
import { useOrderStore } from "@/store/order-store";

export function CustomerSessionHydrator() {
  const signOut = useUserStore((state) => state.signOut);
  const setLoyaltyCard = useUserStore((state) => state.setLoyaltyCard);
  const hydrateAccount = useUserStore((state) => state.hydrateAccount);
  const replaceOrders = useOrderStore((state) => state.replaceOrders);
  useEffect(() => {
    // Remove the legacy browser order cache once. Orders are now loaded from
    // MySQL through the authenticated customer API only.
    window.localStorage.removeItem("cakeroven-orders-storage");
    const controller = new AbortController();
    void fetch("/api/auth/session", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (!response.ok) { signOut(); return; }
      const body = await response.json() as { authenticated?: boolean; customer?: { name?: string; phone?: string; email?: string; dob?: string; avatar?: string }; card?: { dob?: string } | null; addresses?: import("@/types/cafe").SavedAddress[]; favoriteItemIds?: string[] };
      if (body.authenticated === false) {
        if (useUserStore.getState().isAuthenticated) signOut();
        return;
      }
      if (!body.customer) return;
      replaceOrders([]);
      const dob = String(body.customer.dob || body.card?.dob || "");
      hydrateAccount({ name: String(body.customer.name || "Cake Roven customer"), phone: String(body.customer.phone || ""), email: String(body.customer.email || ""), dob, avatar: body.customer.avatar, addresses: body.addresses, favoriteItemIds: body.favoriteItemIds });
      if (dob) useUserStore.getState().updateProfile({ dob });
      if (body.card) setLoyaltyCard(body.card as Parameters<typeof setLoyaltyCard>[0]);
    }).catch((error: unknown) => { if ((error as { name?: string }).name !== "AbortError") console.warn("Customer session hydration failed", error); });
    return () => controller.abort();
  }, [hydrateAccount, replaceOrders, setLoyaltyCard, signOut]);
  return null;
}
