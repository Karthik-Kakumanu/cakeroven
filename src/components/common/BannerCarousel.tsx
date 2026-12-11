"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Sparkles, ChevronLeft, ChevronRight, Copy, Check } from "lucide-react";
import { OFFICIAL_MENU_METADATA } from "@/data/cake-roven-menu";

interface Banner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  code?: string;
  discount: string;
  bgGradient: string;
  image: string;
}

const [firstTier, secondTier] = OFFICIAL_MENU_METADATA.offers.tiers;
const BANNERS: Banner[] = [
  {
    id: "b1", badge: "A Little Treat", title: `₹${firstTier.discount} OFF your order`,
    subtitle: `On orders from ₹399 to ₹999`, code: "ROVEN50",
    discount: `SAVE ₹${firstTier.discount}`, bgGradient: "from-[#783c2d] via-[#b84c5d] to-[#e4878d]",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
  },
  {
    id: "b2", badge: "Digital Stamp Card", title: `Earn ₹${OFFICIAL_MENU_METADATA.loyalty.rewardValue} in free food`,
    subtitle: `Spend ₹${OFFICIAL_MENU_METADATA.loyalty.minimumSingleBill} in one bill for 1 stamp. Collect ${OFFICIAL_MENU_METADATA.loyalty.stampsForReward} stamps.`,
    discount: "LOYALTY REWARD", bgGradient: "from-[#2B1D14] via-[#5C3D28] to-[#8C5E3C]",
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&auto=format&fit=crop&q=80",
  },
  {
    id: "b3", badge: "Free Delivery", title: `Free Delivery Above ₹${OFFICIAL_MENU_METADATA.offers.freeDeliveryMinimumSubtotal}`,
    subtitle: `₹${OFFICIAL_MENU_METADATA.offers.deliveryBelowThreshold} delivery below ₹${OFFICIAL_MENU_METADATA.offers.freeDeliveryMinimumSubtotal}. No coupon required.`,
    discount: "FREE DELIVERY", bgGradient: "from-[#e2864c] via-[#d84b63] to-[#8d2945]",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
  },
  {
    id: "b4", badge: "A Bigger Celebration", title: `₹${secondTier.discount} OFF your order`,
    subtitle: `On orders above ₹999`, code: "ROVEN125",
    discount: `SAVE ₹${secondTier.discount}`, bgGradient: "from-[#c54a54] via-[#df6a6b] to-[#f5ac8e]",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&auto=format&fit=crop&q=80",
  },
];

export function BannerCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const current = BANNERS[currentIndex];

  return (
    <div className="relative w-full overflow-hidden rounded-3xl shadow-warm">
      <div
        className={`relative w-full min-h-[200px] sm:min-h-[240px] md:min-h-[280px] bg-gradient-to-r ${current.bgGradient} text-white flex flex-col justify-between p-6 sm:p-8 md:p-10 transition-all duration-700`}
      >
        {/* Ambient Food Image Backdrop */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 sm:w-2/5 overflow-hidden opacity-35 sm:opacity-50 pointer-events-none">
          <Image
            src={current.image}
            alt={current.title}
            fill
            sizes="(max-width: 768px) 50vw, 40vw"
            priority={currentIndex === 0}
            className="object-cover object-center mix-blend-luminosity mask-gradient"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2B1D14] via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-md sm:max-w-lg space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-amber-300 text-xs font-bold tracking-wide uppercase border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{current.badge}</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#FAF7F2] leading-tight">
            {current.title}
          </h2>

          <p className="text-xs sm:text-sm text-[#E8DCB8] line-clamp-2">
            {current.subtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <span className="text-sm sm:text-base font-extrabold text-amber-300 bg-amber-400/20 px-3 py-1 rounded-xl border border-amber-400/30">
              {current.discount}
            </span>

            {current.code ? <button
              onClick={() => current.code && handleCopy(current.code)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-semibold tracking-wider text-white border border-white/20 transition-all active:scale-95"
            >
              <span>Use Code:</span>
              <span className="font-mono font-bold text-amber-200">{current.code}</span>
              {copiedCode === current.code ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-white/70" />
              )}
            </button> : <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/20 text-xs font-semibold text-white border border-white/20">No coupon required</span>}
          </div>
        </div>

        {/* Navigation & Dots */}
        <div className="relative z-10 flex items-center justify-between pt-4">
          <div className="flex items-center gap-1.5">
            {BANNERS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx
                    ? "w-7 bg-amber-400"
                    : "w-2 bg-white/40 hover:bg-white/70"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                setCurrentIndex(
                  (prev) => (prev - 1 + BANNERS.length) % BANNERS.length
                )
              }
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() =>
                setCurrentIndex((prev) => (prev + 1) % BANNERS.length)
              }
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
