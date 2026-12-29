"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { getMenuUnitPrice } from "@/lib/menu-pricing";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import { STORE_CONFIG } from "@/store/store-config";
import {
  buildCakeAddOnCustomizations,
  buildCakeMenuItem,
  buildCakeWeightOption,
  buildWhatsAppCustomCakeUrl,
  getCakeWeightOptions,
  type BoutiqueCakeProduct,
  type CakeWeightValue,
} from "./cake-boutique-data";

interface CakeQuickViewModalProps {
  cake: BoutiqueCakeProduct | null;
  initialWeight?: CakeWeightValue;
  onClose: () => void;
}

export function CakeQuickViewModal({
  cake,
  initialWeight = 1,
  onClose,
}: CakeQuickViewModalProps) {
  const [selectedWeight, setSelectedWeight] = useState<CakeWeightValue | "custom">(initialWeight);
  const [isEggless, setIsEggless] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [justAddedWeight, setJustAddedWeight] = useState<string | null>(null);

  const addItem = useCartStore((state) => state.addItem);
  const storeOpen = useDemoSettingsStore((state) => state.storeOpen);
  const setCartDrawerOpen = useCartStore((state) => state.setCartDrawerOpen);
  const existingLinesForCake = useCartStore(
    useShallow((state) => (cake ? state.items.filter((item) => item.menuItem.id === cake.id) : []))
  );

  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!cake) return;
    const defaultWeight: CakeWeightValue =
      initialWeight === 0.5 && cake.halfPrice == null ? 1 : initialWeight;
    setSelectedWeight(defaultWeight);
    setIsEggless(false);
    setQuantity(1);
    setJustAddedWeight(null);
  }, [cake, initialWeight]);

  useEffect(() => {
    if (!cake) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length < 2) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [cake, onClose]);

  if (!cake) return null;

  const weightOptions = getCakeWeightOptions(cake);
  const isCustomInquiry = selectedWeight === "custom";
  const resolvedWeight: CakeWeightValue =
    isCustomInquiry
      ? 1
      : weightOptions.find((w) => w.weightKg === selectedWeight)?.weightKg ??
        weightOptions[0].weightKg;

  const activeWeightMeta =
    weightOptions.find((w) => w.weightKg === resolvedWeight) ?? weightOptions[0];
  const egglessSurcharge = Math.round(resolvedWeight * 200);

  const menuItem = buildCakeMenuItem(cake);
  const weightOption = buildCakeWeightOption(cake, resolvedWeight);
  const customizations = buildCakeAddOnCustomizations({
    eggless: isEggless,
    weightKg: resolvedWeight,
  });

  const flatExtras = customizations.flatMap((group) => group.selectedOptions);
  const unitPrice = getMenuUnitPrice(menuItem.price, weightOption, flatExtras);
  const grandTotal = unitPrice * quantity;

  const handleAddToBag = () => {
    if (!storeOpen || cake.isAvailable === false || isCustomInquiry || resolvedWeight > 1) return;
    addItem(menuItem, quantity, weightOption, customizations, "");
    setJustAddedWeight(activeWeightMeta.label);
  };

  const whatsappUrl = buildWhatsAppCustomCakeUrl({
    cakeName: cake.name,
    tierLabel: "Custom Sculpted / Multi-Tier Cake",
    flavourName: cake.name,
    eggless: isEggless,
  });

  return (
    <div
      className="fixed inset-0 z-[130] flex items-end justify-center bg-[#1e0f0b]/60 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cake-quick-view-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[1.75rem] border border-[#e7d6ca] bg-[#FFFDF9] text-[#23130E] shadow-[0_32px_90px_-30px_rgba(20,9,6,0.55)] sm:grid sm:max-h-[88vh] sm:grid-cols-[0.84fr_1.16fr] sm:rounded-[1.75rem]"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close cake quick view"
          className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#e6d5ca] bg-white/95 text-[#23130E] shadow-sm transition-colors hover:bg-[#FFF2F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left / Top Visual Preview */}
        <div className="relative flex shrink-0 items-center justify-center bg-[#FBF4EB] p-4 sm:border-r sm:border-[#ede0d6] sm:p-6">
          <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-[#FFFDF9] sm:h-full sm:min-h-[360px]">
            <Image
              src={cake.image}
              alt={cake.imageAlt}
              fill
              priority
              sizes="(max-width: 639px) 92vw, 340px"
              className="object-contain p-3"
            />
          </div>
          <span className="absolute bottom-5 left-5 rounded-full border border-[#e4d3c5] bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#783C2D]">
            {cake.tier === "signature" ? "Signature Edition" : "Classic Fresh Cream"}
          </span>
        </div>

        {/* Right / Scrollable Weight & Dietary Selection */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 pr-4 sm:p-6 sm:pr-12">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B5D27]">
                Cake Roven · ½ kg to 5 kg
              </p>
              <h2
                id="cake-quick-view-title"
                className="mt-1 font-serif text-2xl font-semibold text-[#23130E]"
              >
                {cake.name} Cake
              </h2>
              <p className="mt-1.5 text-xs leading-5 text-[#6D5146]">{cake.summary}</p>
            </div>

            {/* Live Bag Summary for This Cake (Allows multiple weights like 1 kg + 2 kg side by side) */}
            {existingLinesForCake.length > 0 && (
              <div
                aria-live="polite"
                className="rounded-xl border border-[#e2cbb7] bg-[#FAF4ED] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#23130E]">
                    Selected in your basket:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      setCartDrawerOpen(true);
                    }}
                    className="font-bold text-[#C84359] underline underline-offset-2"
                  >
                    Open Bag
                  </button>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {existingLinesForCake.map((line) => (
                    <span
                      key={line.cartItemId}
                      className="inline-flex items-center gap-1 rounded-full border border-[#d9c4b4] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#23130E]"
                    >
                      {line.quantity} × {line.selectedSize?.name || "1 kg"}
                      {line.selectedCustomizations.some((c) => c.selectedOptions.length > 0)
                        ? " (Eggless)"
                        : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 1. Choose Weight (up to 5 kg + Custom Design) */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7B5F54]">
                  1. Choose Cake Weight
                </span>
                <span className="text-[10px] font-semibold text-[#8B5D27]">
                  Add multiple weights anytime
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {weightOptions.map((option) => {
                  const active = !isCustomInquiry && option.weightKg === resolvedWeight;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedWeight(option.weightKg)}
                      aria-pressed={active}
                      className={`min-h-11 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                        active
                          ? "border-[#23130E] bg-[#23130E] text-white shadow-sm"
                          : "border-[#e6d6ca] bg-white text-[#4E332A] hover:border-[#C69852]"
                      }`}
                    >
                      <span className="block text-xs font-bold">{option.label}</span>
                      <span
                        className={`block text-[11px] ${
                          active ? "text-[#E4C387]" : "text-[#7A5D52]"
                        }`}
                      >
                        {option.weightKg > 1 ? "Quote required" : formatINR(option.price)}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setSelectedWeight("custom")}
                  aria-pressed={isCustomInquiry}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                    isCustomInquiry
                      ? "border-[#C84359] bg-[#FFF2F4] text-[#9E2D40]"
                      : "border-dashed border-[#d9c4b5] bg-white text-[#4E332A] hover:border-[#C84359]"
                  }`}
                >
                  <span className="block text-xs font-bold">Custom Theme</span>
                  <span className="block text-[10px] text-[#8B685C]">Tiered / Quote</span>
                </button>
              </div>
            </div>

            {/* 2. Dietary Option Only (Regular vs Eggless +₹200/kg) */}
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7B5F54]">
                2. Dietary Preference
              </span>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setIsEggless(false)}
                  aria-pressed={!isEggless}
                  className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                    !isEggless
                      ? "border-[#23130E] bg-[#FAF4ED] text-[#23130E] ring-1 ring-[#23130E]/15"
                      : "border-[#e6d6ca] bg-white text-[#4E332A] hover:border-[#C69852]"
                  }`}
                >
                  <span className="font-semibold">Standard Sponge</span>
                  <span className="shrink-0 text-[11px] font-medium text-[#7A5D52]">Included</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEggless(true)}
                  aria-pressed={isEggless}
                  className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] ${
                    isEggless
                      ? "border-[#2B7A4B] bg-[#EEF9F1] text-[#1D5B37] ring-1 ring-[#2B7A4B]/20"
                      : "border-[#e6d6ca] bg-white text-[#4E332A] hover:border-[#C69852]"
                  }`}
                >
                  <span className="font-semibold">Eggless Cake</span>
                  <span className="shrink-0 text-[11px] font-bold">
                    {isCustomInquiry ? "+₹200/kg" : `+${formatINR(egglessSurcharge)}`}
                  </span>
                </button>
              </div>
            </div>

            {justAddedWeight && (
              <div
                role="status"
                className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900"
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Added {justAddedWeight} to bag! Select another weight above or open bag.
                </span>
              </div>
            )}

            {/* Delivery & Custom Cake Contact Note */}
            <div className="flex flex-col gap-2 rounded-xl border border-[#eee0d6] bg-[#FAF4ED] px-3.5 py-2.5 text-[11px] leading-4 text-[#6A4E43]">
              <p>
                Hand-delivered across Guntur ({STORE_CONFIG.deliveryRadiusKm} km radius · free
                delivery above {formatINR(STORE_CONFIG.freeDeliveryThreshold)}).
              </p>
              <p className="font-medium text-[#783C2D]">
                Need a custom theme or tiered design?{" "}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#C84359] underline underline-offset-2"
                >
                  Contact us on WhatsApp
                </a>{" "}
                or call{" "}
                <a href={`tel:${STORE_CONFIG.phone}`} className="font-bold underline underline-offset-2">
                  {STORE_CONFIG.phone}
                </a>
                .
              </p>
            </div>
          </div>

          {/* Sticky Bottom Checkout Action Bar */}
          <footer className="shrink-0 border-t border-[#ebd9ce] bg-[#FFFDF9] px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-4">
            {isCustomInquiry ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#23130E] px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#3A2118] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
              >
                <Sparkles className="h-4 w-4 text-[#E4C387]" />
                Request Custom Theme Quote on WhatsApp
                <ArrowRight className="h-4 w-4" />
              </a>
            ) : resolvedWeight > 1 ? (
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#23130E] px-5 text-xs font-bold uppercase tracking-wider text-white">
                <Sparkles className="h-4 w-4 text-[#E4C387]" /> Request 2 kg+ Cake Quote on WhatsApp <ArrowRight className="h-4 w-4" />
              </a>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-11 shrink-0 items-center rounded-xl border border-[#e3d2c5] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease cake quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#783C2D] hover:bg-[#FFF2F4] disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span
                      className="min-w-7 text-center text-sm font-bold text-[#23130E]"
                      aria-live="polite"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase cake quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#783C2D] hover:bg-[#FFF2F4]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToBag}
                    disabled={!storeOpen || cake.isAvailable === false}
                    className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl bg-[#C84359] px-4 text-xs font-bold text-white transition-colors hover:bg-[#AD3448] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] disabled:cursor-not-allowed disabled:bg-stone-300 sm:text-sm"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ShoppingBag className="h-4 w-4 shrink-0" />
                      <span>{!storeOpen ? "Ordering Paused" : cake.isAvailable === false ? "Sold Out" : `Add ${activeWeightMeta.label}`}</span>
                    </span>
                    <span className="shrink-0 font-bold">{formatINR(grandTotal)}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  disabled={!storeOpen || cake.isAvailable === false}
                  className="flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-[#decbbd] bg-[#FAF4ED] text-[11px] font-semibold text-[#5C3D34] transition-colors hover:border-[#C69852] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#8B5D27]" />
                  Add {activeWeightMeta.label} &amp; Add Another Cake
                </button>
              </div>
            )}
          </footer>
        </div>
      </section>
    </div>
  );
}
