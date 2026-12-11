"use client";

import { Sparkles } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { TAX_POLICY } from "@/store/store-config";

export function BillSummary() {
  const { getSubtotal, getDeliveryFee, getTax, getDiscount, getTotal, orderType, appliedCoupon, couponNotice } = useCartStore();
  const subtotal = getSubtotal();
  const deliveryFee = getDeliveryFee();
  const tax = getTax();
  const cgst = Math.round(subtotal * TAX_POLICY.cgstRateBasisPoints) / 10000;
  const sgst = Math.round(subtotal * TAX_POLICY.sgstRateBasisPoints) / 10000;
  const discount = getDiscount();
  const total = getTotal();

  if (!subtotal) return null;

  return <div className="space-y-3">
    <div className="space-y-3 rounded-2xl border border-[#E8DCB8]/80 bg-white p-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-[#2B1D14]">Bill summary</h4>
      <div className="space-y-2 text-xs text-[#5C4326]">
        <div className="flex justify-between"><span>Item subtotal</span><strong className="text-[#2B1D14]">{formatINR(subtotal)}</strong></div>
        <div className="flex justify-between"><span>{orderType === "pickup" ? "Pickup" : "Delivery"}</span><span>{deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}</span></div>
        <div className="flex justify-between"><span>CGST (2.5%)</span><span>{formatINR(cgst)}</span></div>
        <div className="flex justify-between"><span>SGST (2.5%)</span><span>{formatINR(sgst)}</span></div>
        {discount > 0 && <div className="flex justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 p-1.5 font-bold text-emerald-700"><span className="flex items-center gap-1"><Sparkles className="h-3.5 w-3.5" />Coupon ({appliedCoupon?.code})</span><span>-{formatINR(discount)}</span></div>}
      </div>
      <div className="flex items-baseline justify-between border-t border-[#E8DCB8] pt-3"><span className="text-sm font-extrabold text-[#2B1D14]">Total including GST</span><strong className="font-serif text-xl text-[#783C2D]">{formatINR(total)}</strong></div>
      <p className="text-[10px] leading-4 text-[#806c63]">GST 5% included: CGST 2.5% + SGST 2.5% ({formatINR(tax)}).</p>
    </div>
    {couponNotice && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">{couponNotice}</p>}
  </div>;
}
