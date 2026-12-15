"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/user-store";

export function CustomerSessionHydrator() {
  const signIn = useUserStore((state) => state.signIn);
  const signOut = useUserStore((state) => state.signOut);
  const setLoyaltyCard = useUserStore((state) => state.setLoyaltyCard);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/auth/session", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (!response.ok) { signOut(); return; }
      const body = await response.json() as { customer?: { name?: string; phone?: string; email?: string; dob?: string }; card?: { dob?: string } | null };
      if (!body.customer) return;
      const dob = String(body.customer.dob || body.card?.dob || "");
      signIn({ name: String(body.customer.name || "Cake Roven customer"), phone: String(body.customer.phone || ""), email: String(body.customer.email || ""), dob });
      if (dob) useUserStore.getState().updateProfile({ dob });
      if (body.card) setLoyaltyCard(body.card as Parameters<typeof setLoyaltyCard>[0]);
    }).catch((error: unknown) => { if ((error as { name?: string }).name !== "AbortError") console.warn("Customer session hydration failed", error); });
    return () => controller.abort();
  }, [setLoyaltyCard, signIn, signOut]);
  return null;
}
