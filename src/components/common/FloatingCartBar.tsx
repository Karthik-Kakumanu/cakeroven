"use client";

import React, { useEffect, useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { formatINR } from "@/lib/utils";
import { ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";

export function FloatingCartBar() {
  const { getItemCount, getTotal, getDiscount, setCartDrawerOpen, items } =
    useCartStore();
  const [hasMounted, setHasMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const itemCount = getItemCount();
  const total = getTotal();
  const discount = getDiscount();
  const isCartPage = pathname === "/cart";
  const isCheckout = /\/(checkout|payment)(\/|$)/.test(pathname ?? "");

  // The basket summary belongs on the cart page only; menu cards already have their own add controls.
  if (!hasMounted || itemCount === 0 || isCheckout || !isCartPage) return null;

  return (
    <aside
      aria-label="Current order basket preview"
      className="fixed bottom-6 left-0 right-0 z-40 hidden px-3 sm:px-6 pointer-events-none md:block"
    >
        <div className="max-w-md md:max-w-xl mx-auto pointer-events-auto">
        <button
          onClick={() => setCartDrawerOpen(true)}
          aria-label={`Review basket: ${itemCount} ${itemCount === 1 ? "item" : "items"}, ${formatINR(total)} total`}
          className="group flex min-h-[72px] w-full items-center justify-between rounded-2xl border border-[#e8d7c5] bg-[#fffaf7] p-3.5 text-[#783C2D] shadow-[0_16px_38px_-24px_rgba(83,47,41,.38)] transition-colors hover:border-[#783C2D] sm:p-4"
        >
          {/* Left: Items Count & Total Price */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#783C2D] text-white">
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#783C2D] bg-white text-[10px] font-extrabold text-[#783C2D]">
                {itemCount}
              </span>
            </div>

            <div className="text-left">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#806c63]">Basket total</span>
                <span className="font-sans text-sm font-extrabold text-[#3d2823] sm:text-base">
                  {formatINR(total)}
                </span>
              </div>

              {discount > 0 ? (
                <span className="flex items-center gap-1 text-[10px] font-bold text-[#783C2D]">
                  <Sparkles className="w-2.5 h-2.5" />
                  Saving {formatINR(discount)} with promo
                </span>
              ) : (
                <span className="text-[10px] text-[#806c63]">
                  {items.length} {items.length === 1 ? "dish" : "dishes"} in basket
                </span>
              )}
            </div>
          </div>

          {/* Right: View Cart Button */}
          <div className="flex min-h-10 items-center gap-1.5 rounded-xl bg-[#783C2D] px-3 text-xs font-bold text-white transition-colors group-hover:bg-[#5d3027] sm:text-sm">
            <span>View Cart</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </div>
    </aside>
  );
}
