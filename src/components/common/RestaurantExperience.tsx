"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bike, Check, Clock3, Copy, Gift, MapPin, Sparkles, UtensilsCrossed } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useCafeStore } from "@/store/cafe-store";
import { PROMO_COUPONS } from "@/data/coupons";
import { Coupon } from "@/types/cafe";
import { STORE_CONFIG } from "@/store/store-config";

const offers = [
  { id: "treat", title: "A Little Treat", amount: "\u20B950 OFF", detail: "On food subtotals from \u20B9399 to \u20B9999.", min: 399, icon: Gift, tone: "from-white to-[#fff5f6]" },
  { id: "celebration", title: "A Bigger Celebration", amount: "\u20B9125 OFF", detail: "On food subtotals above \u20B9999.", min: 999.01, icon: Sparkles, tone: "from-[#fff8f0] to-[#fff1e8]" },
  { id: "delivery", title: "Delivered With Love", amount: "FREE DELIVERY", detail: `Free delivery from ₹${STORE_CONFIG.freeDeliveryThreshold}. ₹${STORE_CONFIG.standardDeliveryCharge} below that.`, min: STORE_CONFIG.freeDeliveryThreshold, icon: Bike, tone: "from-[#f8f8e9] to-[#f4f4d8]" },
];
const couponCodes = ["ROVEN50", "ROVEN125"] as const;

interface RestaurantExperienceProps {
  hideSummaryOnMobile?: boolean;
  hideOffers?: boolean;
  hideOrderOnline?: boolean;
}

export function RestaurantExperience({ hideSummaryOnMobile = false, hideOffers = false, hideOrderOnline = false }: RestaurantExperienceProps) {
  const cafeName = useCafeStore((state) => state.name);
  const cafeArea = useCafeStore((state) => state.area);
  const cafeCity = useCafeStore((state) => state.city);
  const cafeIsOpen = useCafeStore((state) => state.isOpen);
  const prepTime = useCafeStore((state) => state.averagePrepTimeMinutes);
  const cartItems = useCartStore((state) => state.items);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const setCartDrawerOpen = useCartStore((state) => state.setCartDrawerOpen);
  const [copied, setCopied] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);
  const subtotal = useMemo(() => cartItems.reduce((total, item) => total + item.itemTotal, 0), [cartItems]);
  const bestOffer = offers.find((offer) => offer.id === "celebration" && subtotal >= offer.min)
    ?? offers.find((offer) => offer.id === "treat" && subtotal >= offer.min);

  const copyCode = async (code: string) => {
    try { await navigator.clipboard.writeText(code); } catch { /* Clipboard may be unavailable; keep the code visible. */ }
    setCopied(code);
    window.setTimeout(() => setCopied(null), 1800);
  };

  const applyBestOffer = () => {
    if (!bestOffer) return;
    const coupon = PROMO_COUPONS.find((item) => item.minOrderValue === bestOffer.min) as Coupon | undefined;
    if (coupon) applyCoupon(coupon);
    setCartDrawerOpen(true);
  };

  return (
    <section className={`${hideSummaryOnMobile && hideOffers ? "hidden sm:block " : ""}relative isolate overflow-hidden rounded-[1.5rem] border border-[#f4d5da] bg-white p-2.5 shadow-[0_20px_55px_-35px_rgba(120,60,45,.38)] sm:rounded-[2rem] sm:p-7 lg:p-8`}>
      <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-72 w-72 rounded-full bg-[#fff3f5]" />
      <div className={`${hideSummaryOnMobile ? "hidden sm:grid" : "grid"} gap-2.5 sm:gap-5 md:grid-cols-[1fr_auto] md:items-center`}>
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-5">
          <div className="relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-xl border border-[#f3dce0] bg-white p-1 shadow-[0_12px_25px_-16px_rgba(120,60,45,.55)] sm:h-24 sm:w-24 sm:rounded-2xl sm:p-1.5">
            <Image src="/cake-roven-logo.jpeg" alt="Cake Roven original logo" fill sizes="(max-width: 640px) 60px, 96px" priority className="object-contain" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="font-serif text-lg font-semibold tracking-tight text-[#783C2D] sm:text-3xl">{cafeName}</h1>
              <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[.08em] sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[.13em] ${cafeIsOpen ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
                <span className={`relative h-1.5 w-1.5 rounded-full ${!hasMounted || cafeIsOpen ? "bg-emerald-500" : "bg-rose-500"}`} />{!hasMounted || cafeIsOpen ? "Accepting orders" : "Kitchen closed"}
              </span>
            </div>
            <p className="mt-0.5 max-w-2xl text-[11px] leading-relaxed text-[#785d55] sm:mt-1 sm:text-sm">Bakery &amp; Continental <span className="text-[#d7a4aa]">·</span> Indo-Chinese <span className="text-[#d7a4aa]">·</span> Sourdough pizzas</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-medium text-[#785d55] sm:mt-3 sm:gap-x-4 sm:gap-y-2 sm:text-xs">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-[#D54F62] sm:h-3.5 sm:w-3.5" />{cafeArea}, {cafeCity}</span>
              <span className="inline-flex items-center gap-1"><UtensilsCrossed className="h-3 w-3 text-[#D54F62] sm:h-3.5 sm:w-3.5" />Freshly baked, made to order</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 md:flex-col md:items-end">
          <div className="flex items-center gap-1 text-[10px] text-[#856c64] sm:gap-2 sm:text-xs"><Clock3 className="h-3 w-3 text-[#D54F62] sm:h-4 sm:w-4" />Approx. {hasMounted ? prepTime : 25} min preparation</div>
          {!hideOrderOnline && <Link href="/menu" className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-[#D54F62] px-3 text-[10px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(213,79,98,.8)] transition hover:bg-[#bf4054] active:scale-[.98] sm:min-h-11 sm:rounded-xl sm:px-6 sm:text-sm md:flex-none">Order online <span className="ml-2" aria-hidden="true">↗</span></Link>}
        </div>
      </div>

      {!hideOffers && <div className={`${hideSummaryOnMobile ? "mt-0 pt-0 sm:mt-6 sm:border-t sm:pt-5" : "mt-3 border-t pt-3 sm:mt-6 sm:pt-5"} border-[#f4e4e6]`}>
        <div className="min-w-0">
          <div className="mb-2 hidden items-end justify-between gap-3 sm:mb-3 sm:flex">
            <div><p className="text-[8px] font-bold uppercase tracking-[.18em] text-[#c57680] sm:text-[10px]">Made sweeter</p><h2 className="mt-1 font-serif text-base font-semibold text-[#783C2D] sm:text-xl">A little something for you</h2></div>
            <span className="hidden text-xs text-[#9b8079] sm:block">Use <b className="font-mono text-[#D54F62]">ROVEN50</b> or <b className="font-mono text-[#D54F62]">ROVEN125</b></span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:hidden">
            {couponCodes.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => void copyCode(code)}
                aria-label={copied === code ? `${code} copied` : `Copy coupon ${code}`}
                className="inline-flex min-h-9 min-w-0 items-center justify-between gap-1.5 rounded-xl border border-[#f0d9dc] bg-white px-2.5 py-2 text-[10px] font-bold text-[#783C2D] shadow-[0_8px_18px_-16px_rgba(120,60,45,.55)] transition hover:border-[#D54F62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
              >
                <span className="truncate font-mono">{code}</span>
                {copied === code ? <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" /> : <Copy className="h-3.5 w-3.5 shrink-0 text-[#a64252]" />}
              </button>
            ))}
          </div>
          <div className="hidden sm:grid sm:grid-cols-3 sm:gap-3 sm:pb-2">
            {offers.map((offer) => {
              const Icon = offer.icon;
              const eligible = subtotal >= offer.min;
              const code = offer.id === "celebration" ? "ROVEN125" : "ROVEN50";
              return <article key={offer.id} className={`relative min-w-[200px] snap-start overflow-hidden rounded-xl border border-[#f0d9dc] bg-gradient-to-br ${offer.tone} p-2.5 shadow-[0_12px_24px_-22px_rgba(120,60,45,.65)] transition-transform duration-200 hover:-translate-y-0.5 sm:min-w-0 sm:rounded-2xl sm:p-4`}>
                <div className="relative flex items-center justify-between"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-white/80 text-[#D54F62] sm:h-8 sm:w-8"><Icon className="h-5 w-5" /></span><span className={`text-[9px] font-bold uppercase tracking-wider ${eligible ? "text-emerald-700" : "text-[#ab8b83]"}`}>{eligible ? "Ready to use" : `From ₹${offer.min}`}</span></div>
                <h3 className="relative mt-2 text-[9px] font-semibold text-[#80635b] sm:mt-3 sm:text-[11px]">{offer.title}</h3><p className="relative mt-0.5 font-serif text-base font-bold text-[#783C2D] sm:text-xl">{offer.amount}</p><p className="relative mt-1 min-h-6 text-[8px] leading-relaxed text-[#886f67] sm:min-h-8 sm:text-[10px]">{offer.detail}</p>
                <button onClick={() => offer.id === "delivery" ? undefined : (eligible ? applyBestOffer() : copyCode(code))} className="relative mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#eccbd0] bg-white/85 px-3 py-1.5 text-[8px] font-bold text-[#a64252] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:mt-3 sm:py-2 sm:text-[10px]" aria-label={`${eligible ? "Apply" : "Copy"} ${code} offer: ${offer.title}`}>
                  {offer.id === "delivery" ? "No coupon needed" : copied === code ? <><Check className="h-3.5 w-3.5" /> Code copied</> : eligible ? "Apply offer" : <><Copy className="h-3 w-3" /> Copy coupon</>}
                </button>
              </article>;
            })}
          </div>
        </div>
      </div>}
    </section>
  );
}
