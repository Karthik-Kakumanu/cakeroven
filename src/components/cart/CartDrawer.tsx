"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { useUserStore } from "@/store/user-store";
import { CartItemRow } from "./CartItemRow";
import { BillSummary } from "./BillSummary";
import { CouponSection } from "./CouponSection";
import { FoodDetailModal } from "@/components/modal/FoodDetailModal";
import { CartItem } from "@/types/cafe";
import { formatINR } from "@/lib/utils";
import { STORE_CONFIG } from "@/store/store-config";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import {
  X,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

export function CartDrawer() {
  const {
    items,
    isCartDrawerOpen,
    setCartDrawerOpen,
    clearCart,
    orderType,
    getSubtotal,
    getTotal,
    getItemCount,
  } = useCartStore();

  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);
  const router = useRouter();
  const { getSelectedAddress } = useUserStore();
  const selectedAddress = getSelectedAddress();
  const storeOpen = useDemoSettingsStore((state) => state.storeOpen);

  const subtotal = getSubtotal();
  const total = getTotal();
  const itemCount = getItemCount();

  const freeDeliveryThreshold = STORE_CONFIG.freeDeliveryThreshold;
  const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const deliveryProgress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartDrawerOpen, setCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        {/* Backdrop click to close */}
        <div
          className="fixed inset-0"
          onClick={() => setCartDrawerOpen(false)}
        />

        {/* Drawer Panel */}
        <div className="relative z-10 flex h-full max-h-[100dvh] w-full max-w-md flex-col border-l border-[#E8DCB8] bg-[#FAF7F2] shadow-floating animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E8DCB8] bg-white p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:p-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#FEEBC8] text-[#D54F62] flex items-center justify-center font-bold">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
                  Your Basket
                </h3>
                <span className="text-[11px] text-[#7A5E38]">
                  {itemCount} {itemCount === 1 ? "item" : "items"} from Cake Roven
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  onClick={() => { if (window.confirm("Clear every item from your cart?")) clearCart(); }}
                  className="text-xs text-[#9A7B4F] hover:text-rose-600 font-semibold px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="w-11 h-11 rounded-full bg-[#FAF7F2] hover:bg-[#E8DCB8] text-[#2B1D14] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Pickup is omitted until confirmed by the current store configuration. */}
          {items.length > 0 && (
            <p className="border-b border-[#E8DCB8] bg-[#F5EFE6] px-4 py-2.5 text-center text-[10px] font-semibold leading-4 text-[#5C4326]">Doorstep delivery · service-area eligibility is reviewed at checkout</p>
          )}

          {/* Free Shipping Milestone Banner */}
          {orderType === "delivery" && items.length > 0 && (
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200/80 text-xs text-amber-900">
              <div className="flex items-center justify-between mb-1 text-[11px] font-semibold">
                <span>
                  {amountToFreeDelivery === 0 ? (
                    <strong className="text-emerald-700 font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      ₹500 subtotal threshold reached
                    </strong>
                  ) : (
                    <span>Add {formatINR(amountToFreeDelivery)} more for Free Delivery</span>
                  )}
                </span>
                <span className="font-bold">{Math.round(deliveryProgress)}%</span>
              </div>
              <div className="w-full h-1.5 bg-amber-200/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D54F62] transition-all duration-500 rounded-full"
                  style={{ width: `${deliveryProgress}%` }}
                />
              </div>
              <p className="mt-1 text-[9px] leading-4 text-[#846b65]">Free delivery remains subject to confirmed service-area eligibility.</p>
            </div>
          )}

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
            {items.length === 0 ? (
              /* Empty State */
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-20 h-20 rounded-full bg-[#F5EFE6] border-2 border-dashed border-[#D4C29A] flex items-center justify-center text-[#9A7B4F]">
                  <ShoppingBag className="w-9 h-9" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-lg font-bold text-[#2B1D14]">
                    Your Basket is Empty
                  </h4>
                  <p className="text-xs text-[#7A5E38] max-w-xs">
                    Satisfy your cravings with our handcrafted coffees, artisan sourdough pizzas and bakery desserts.
                  </p>
                </div>
                <Link
                  href="/menu"
                  onClick={() => setCartDrawerOpen(false)}
                  className="inline-flex items-center gap-2 bg-[#D54F62] hover:bg-[#c74458] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-caramel transition-all active:scale-95"
                >
                  <span>Explore Menu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <>
                {/* Item List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#2B1D14]">
                    <span>Items in your order</span>
                    <Link
                      href="/menu"
                      onClick={() => setCartDrawerOpen(false)}
                      className="text-[#D54F62] hover:underline"
                    >
                      + Add more
                    </Link>
                  </div>
                  {items.map((cartItem) => (
                    <CartItemRow key={cartItem.cartItemId} item={cartItem} onEdit={setEditingCartItem} />
                  ))}
                </div>

                {/* Bill Breakdown */}
                <CouponSection />
                <BillSummary />
              </>
            )}
          </div>

          {/* Action Footer */}
          {items.length > 0 && (
            <div className="p-4 pb-[calc(1rem_+_env(safe-area-inset-bottom))] bg-white border-t border-[#E8DCB8] shadow-lg space-y-2">
              {!storeOpen && <p role="status" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-800">Cake Roven is currently paused. Ordering is temporarily unavailable until the store reopens.</p>}
              <div className="flex items-center justify-between text-xs text-[#7A5E38]">
                <span className="truncate max-w-[260px]">
                  Delivering to: <strong className="text-[#2B1D14]">{selectedAddress ? `${selectedAddress.tag} (${selectedAddress.street})` : "Brindavan Gardens, Guntur"}</strong>
                </span>
                <span className="font-semibold text-emerald-600">Standard</span>
              </div>

              <button
                onClick={() => {
                  if (!storeOpen) return;
                  setCartDrawerOpen(false);
                  router.push("/checkout");
                }}
                disabled={!storeOpen}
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

              <div className="flex items-center justify-center gap-1 text-[10px] text-[#9A7B4F] pt-1">
                <ShieldAlert className="w-3 h-3 text-emerald-700" />
                <span>Live website ordering • Pay via Cash on Delivery on arrival</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <FoodDetailModal
        item={editingCartItem?.menuItem ?? null}
        cartItem={editingCartItem ?? undefined}
        onClose={() => setEditingCartItem(null)}
      />
    </>
  );
}
