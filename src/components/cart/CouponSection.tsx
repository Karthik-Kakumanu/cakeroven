"use client";

import React, { useEffect, useState } from "react";
import { PROMO_COUPONS } from "@/data/coupons";
import { Coupon } from "@/types/cafe";
import { useCartStore } from "@/store/cart-store";
import { Tag, Check, X, Sparkles } from "lucide-react";

export function CouponSection() {
  const { appliedCoupon, applyCoupon, removeCoupon, getSubtotal, couponNotice } = useCartStore();
  const [inputCode, setInputCode] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; isError: boolean } | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>(PROMO_COUPONS);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/coupons", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json() as { coupons?: Coupon[] };
        if (Array.isArray(data.coupons)) setAvailableCoupons(data.coupons);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const subtotal = getSubtotal();

  const handleApply = (coupon: Coupon) => {
    const result = applyCoupon(coupon);
    if (result.success) {
      setFeedback({ message: result.message, isError: false });
      setInputCode("");
    } else {
      setFeedback({ message: result.message, isError: true });
    }
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleManualApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const found = availableCoupons
      .filter((c) => c.code.toUpperCase() === inputCode.trim().toUpperCase() && subtotal >= c.minOrderValue && (c.maxOrderValue == null || subtotal <= c.maxOrderValue))
      .sort((a, b) => b.discountValue - a.discountValue)[0]
      || availableCoupons.find((c) => c.code.toUpperCase() === inputCode.trim().toUpperCase());

    if (found) {
      handleApply(found);
    } else {
      setFeedback({ message: "Invalid promo code", isError: true });
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-white border border-[#E8DCB8]/80 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B1D14]">
          <Tag className="w-3.5 h-3.5 text-[#D54F62]" />
          <span>Apply Offers &amp; Coupons</span>
        </div>
        {appliedCoupon && (
          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
            1 Offer Applied
          </span>
        )}
      </div>

      {/* Applied Coupon Display */}
      {appliedCoupon ? (
        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/80 border border-emerald-300">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <span className="font-mono text-xs font-bold text-emerald-900 block">
                {appliedCoupon.code}
              </span>
              <span className="text-[11px] text-emerald-700">
                {appliedCoupon.title}
              </span>
            </div>
          </div>
          <button
            onClick={removeCoupon}
            className="text-xs font-bold text-rose-600 hover:text-rose-800 p-1 rounded-lg hover:bg-rose-50 transition-colors"
            title="Remove Coupon"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Coupon Input Form */
        <form onSubmit={handleManualApply} className="flex gap-2">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value.toUpperCase())}
            placeholder="Enter ROVEN50 or ROVEN125"
            className="min-h-11 flex-1 px-3 py-2 rounded-xl border border-[#E8DCB8] focus:border-[#D54F62] focus:ring-1 focus:ring-[#D54F62] uppercase font-mono text-base sm:text-xs tracking-wider outline-none bg-[#FAF7F2]"
          />
          <button
            type="submit"
            className="min-h-11 px-4 py-2 bg-[#2B1D14] hover:bg-[#3D2A17] text-white text-xs font-bold rounded-xl transition-all active:scale-95"
          >
            Apply
          </button>
        </form>
      )}

      {/* Feedback Message */}
      {feedback && (
        <p
          className={`text-[11px] font-semibold ${
            feedback.isError ? "text-rose-600" : "text-emerald-700"
          }`}
        >
          {feedback.message}
        </p>
      )}
      {couponNotice && <p role="status" className="text-[11px] font-semibold text-amber-800">{couponNotice}</p>}

      {/* Available Coupons Pills */}
      {!appliedCoupon && (
        <div className="space-y-2 pt-1">
          <span className="text-[10px] font-bold text-[#9A7B4F] uppercase tracking-wider block">
            Available Offers
          </span>
          <div className="grid grid-cols-1 gap-2">
            {availableCoupons.map((coupon) => {
              const isEligible = subtotal >= coupon.minOrderValue && (coupon.maxOrderValue == null || subtotal <= coupon.maxOrderValue);
              return (
                <div
                  key={`${coupon.code}-${coupon.minOrderValue}`}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    isEligible
                      ? "bg-[#FAF7F2] border-[#E8DCB8] hover:border-[#B89B6C]"
                      : "bg-stone-50 border-stone-200 opacity-60"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#2B1D14] bg-white px-1.5 py-0.5 rounded border border-[#E8DCB8]">
                        {coupon.code}
                      </span>
                      <span className="text-xs font-bold text-[#D54F62]">
                        {coupon.title}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7A5E38]">
                      {coupon.description}
                    </p>
                  </div>

                  <button
                    onClick={() => handleApply(coupon)}
                    disabled={!isEligible}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide transition-all ${
                      isEligible
                        ? "bg-[#D54F62] text-white hover:bg-[#c74458] active:scale-95"
                        : "bg-stone-200 text-stone-500 cursor-not-allowed"
                    }`}
                  >
                    {isEligible ? "Apply" : subtotal > (coupon.maxOrderValue ?? Infinity) ? `Up to ₹${coupon.maxOrderValue}` : `Min ₹${coupon.minOrderValue}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
