"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { BillSummary } from "@/components/cart/BillSummary";
import { CouponSection } from "@/components/cart/CouponSection";
import { formatINR } from "@/lib/utils";
import { STORE_CONFIG } from "@/store/store-config";
import {
  ShoppingBag,
  ArrowRight,
  Bike,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";

export default function CartPage() {
  const [hasMounted, setHasMounted] = useState(false);
  const {
    items,
    clearCart,
    orderType,
    setOrderType,
    getTotal,
    getItemCount,
    getSubtotal,
  } = useCartStore();

  const router = useRouter();
  useEffect(() => setHasMounted(true), []);

  // Zustand restores the persisted basket only in the browser. Keep the first
  // render identical on server and client to avoid a hydration mismatch.
  const cartItems = hasMounted ? items : [];
  const total = hasMounted ? getTotal() : 0;
  const itemCount = hasMounted ? getItemCount() : 0;
  const subtotal = hasMounted ? getSubtotal() : 0;
  const amountToFreeDelivery = Math.max(0, STORE_CONFIG.freeDeliveryThreshold - subtotal);
  const deliveryProgress = Math.min(100, (subtotal / STORE_CONFIG.freeDeliveryThreshold) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 rounded-[1.35rem] border border-[#eadbd0] bg-gradient-to-br from-white to-[#fffaf5] px-3.5 py-3.5 shadow-[0_12px_28px_-26px_rgba(62,35,28,.45)] sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/menu"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e8d7c5] bg-white text-[#783C2D] shadow-[0_5px_12px_-9px_rgba(62,35,28,.65)] transition-all hover:-translate-x-0.5 hover:bg-[#f8f1e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#783C2D]"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[.22em] text-[#a07870]">Cake Roven · basket</p>
            <h1 className="font-serif text-[clamp(1.45rem,7vw,2rem)] font-semibold leading-[.95] tracking-[-.02em] text-[#3a241d]">
              Your Order Basket
            </h1>
            <span className="mt-1 inline-flex items-center rounded-full bg-[#f8f1e8] px-2 py-1 text-[9px] font-semibold text-[#7A5E38]">{itemCount} {itemCount === 1 ? "item" : "items"} · from Cake Roven</span>
          </div>
        </div>

        {cartItems.length > 0 && (
          <button
            onClick={() => { if (window.confirm("Clear every item from your cart?")) clearCart(); }}
            className="shrink-0 rounded-xl border border-[#eadbd0] bg-white px-2.5 py-2 text-[10px] font-semibold leading-3 text-[#8c7068] transition-colors hover:border-[#783C2D] hover:bg-[#f8f1e8] hover:text-[#783C2D]"
          >
            Clear All
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E8DCB8] shadow-subtle space-y-4">
          <div className="w-20 h-20 rounded-full bg-[#F5EFE6] border-2 border-dashed border-[#D4C29A] flex items-center justify-center text-[#9A7B4F] mx-auto">
            <ShoppingBag className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold text-[#2B1D14]">
              Your Basket is Empty
            </h3>
            <p className="text-xs sm:text-sm text-[#7A5E38] max-w-sm mx-auto">
              You haven&apos;t added any handcrafted coffee or dishes yet. Explore our freshly prepared artisan menu!
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-[#D54F62] hover:bg-[#c74458] text-white px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-caramel transition-all active:scale-95"
          >
            <span>Explore Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-3 rounded-2xl border border-[#e8d7c5] bg-[#f8f1e8] px-4 py-3" aria-label="Free delivery progress">
            <div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-[#783C2D]"><span>{amountToFreeDelivery > 0 ? `Add ${formatINR(amountToFreeDelivery)} more to reach free delivery eligibility.` : "Free delivery threshold reached."}</span><span className="shrink-0">{formatINR(subtotal)} / {formatINR(STORE_CONFIG.freeDeliveryThreshold)}</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-[#783C2D] transition-[width] duration-300" style={{ width: `${deliveryProgress}%` }} /></div>
            <p className="mt-1 text-[9px] leading-4 text-[#806c63]">Delivery eligibility depends on the verified service area.</p>
          </div>
          {/* Items Column */}
          <div className="md:col-span-2 space-y-4">
            {/* Fulfillment selector */}
            <div className="rounded-2xl border border-[#e8d7c5] bg-[#f8f1e8] p-2.5 sm:p-3">
              <button
                onClick={() => setOrderType("delivery")}
                className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-[11px] font-bold leading-4 transition-all sm:text-xs ${
                  orderType === "delivery"
                    ? "bg-[#783C2D] text-white shadow-[0_8px_18px_-14px_rgba(62,35,28,.8)]"
                    : "text-[#5C4326] hover:bg-white/60"
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Doorstep Delivery · verify service area at checkout</span>
              </button>
            </div>

            {/* Item Rows */}
            <div className="space-y-2.5">
              {cartItems.map((cartItem) => (
                <CartItemRow key={cartItem.cartItemId} item={cartItem} />
              ))}
            </div>

          </div>

          {/* Bill Summary & Checkout */}
          <div className="space-y-4">
            <CouponSection />
            <BillSummary />

            <button
              onClick={() => router.push("/checkout")}
              className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[#D54F62] hover:bg-[#c74458] text-white font-bold text-sm shadow-caramel transition-all hover:scale-[1.01] active:scale-[0.98]"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>Proceed to Checkout</span>
              </div>
              <span className="font-extrabold text-base tracking-wide">
                {formatINR(total)}
              </span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
