"use client";

import { useState } from "react";
import { Bike, Check, Copy, Gift } from "lucide-react";
import { PROMO_COUPONS } from "@/data/coupons";
import { STORE_CONFIG } from "@/store/store-config";

const couponOffers = [
  { code: "ROVEN50", label: "₹50 OFF", detail: "Orders ₹399–₹999 inclusive" },
  { code: "ROVEN125", label: "₹125 OFF", detail: "Orders above ₹999" },
];

export function HomepagePromoStrip() {
  const [copied, setCopied] = useState<string | null>(null);
  const copyCode = async (code: string) => {
    if (!PROMO_COUPONS.some((coupon) => coupon.code === code)) return;
    try { await navigator.clipboard.writeText(code); }
    catch {
      const field = document.createElement("textarea");
      field.value = code;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copiedSuccessfully = document.execCommand("copy");
      field.remove();
      if (!copiedSuccessfully) { setCopied(null); return; }
    }
    setCopied(code);
    window.setTimeout(() => setCopied((current) => current === code ? null : current), 1800);
  };

  return <section aria-label="Current Cake Roven offers" className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#f0e2df] bg-[#FFF3F5] shadow-[0_10px_30px_-26px_rgba(86,51,44,.55)] sm:min-h-[104px]">
    <div className="no-scrollbar flex snap-x snap-mandatory divide-x divide-[#eadbd7] overflow-x-auto sm:grid sm:grid-cols-3 sm:overflow-visible">
      {couponOffers.map(({ code, label, detail }) => <div key={code} className="flex min-w-[min(245px,82vw)] snap-start items-center justify-between gap-3 px-4 py-3 sm:min-w-0 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#b45b65] ring-1 ring-[#f0e2df]"><Gift className="h-4 w-4" /></span><div className="min-w-0"><p className="text-xs font-semibold leading-4 text-[#783C2D]">{label}</p><p className="mt-0.5 text-[9px] leading-4 text-[#806e66]">{detail}</p></div></div>
        <button type="button" onClick={() => void copyCode(code)} aria-label={copied === code ? `${code} copied` : `Copy coupon ${code}`} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-[#ead3d3] bg-white px-2.5 text-[9px] font-semibold text-[#9b4d58] transition hover:border-[#D54F62] hover:bg-[#fff4f4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><span>{copied === code ? "Copied" : code}</span>{copied === code ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}</button>
      </div>)}
      <div className="flex min-w-[min(245px,82vw)] snap-start items-center gap-3 px-4 py-3 sm:min-w-0 sm:px-5 sm:py-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f5f5df] text-[#7b7047]"><Bike className="h-4 w-4" /></span><div><p className="text-xs font-semibold leading-4 text-[#783C2D]">FREE DELIVERY</p><p className="mt-0.5 text-[9px] leading-4 text-[#806e66]">₹{STORE_CONFIG.freeDeliveryThreshold}+ before discounts · no coupon</p></div></div>
    </div>
    <div className="flex items-center justify-between gap-3 px-4 py-1.5 text-[9px] text-[#806e66] sm:px-5"><span>One discount coupon per order.</span><span>₹{STORE_CONFIG.standardDeliveryCharge} delivery below ₹{STORE_CONFIG.freeDeliveryThreshold}.</span></div>
    <p className="sr-only" aria-live="polite">{copied ? `${copied} copied to clipboard` : ""}</p>
  </section>;
}
