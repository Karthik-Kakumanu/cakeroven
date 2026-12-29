"use client";

import { memo, useState } from "react";
import Image from "next/image";
import { Check, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import {
  buildCakeMenuItem,
  buildCakeWeightOption,
  type BoutiqueCakeProduct,
} from "./cake-boutique-data";

interface CakeBoutiqueCardProps {
  cake: BoutiqueCakeProduct;
  onQuickView: (cake: BoutiqueCakeProduct, initialWeight?: "half" | "full") => void;
  eager?: boolean;
}

function CakeBoutiqueCardComponent({ cake, onQuickView, eager = false }: CakeBoutiqueCardProps) {
  const [selectedWeight, setSelectedWeight] = useState<"half" | "full">(
    cake.halfPrice != null ? "half" : "full"
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const storeOpen = useDemoSettingsStore((state) => state.storeOpen);
  const inStock = storeOpen && cake.isAvailable !== false;

  const activeWeight = cake.halfPrice == null ? "full" : selectedWeight;
  const activePrice = activeWeight === "half" && cake.halfPrice != null ? cake.halfPrice : cake.fullPrice;

  const handleQuickAdd = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (addedFeedback) return;
    const menuItem = buildCakeMenuItem(cake);
    const weightOption = buildCakeWeightOption(cake, activeWeight === "half" ? 0.5 : 1);
    if (!inStock) return;
    addItem(menuItem, 1, weightOption, [], "");
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <article
      data-cake-card={cake.slug}
      className="deferred-card group flex flex-col overflow-hidden rounded-2xl border border-[#eadcd2] bg-[#FFFDF9] transition-[border-color,box-shadow] duration-300 hover:border-[#C69852]/70 hover:shadow-[0_22px_48px_-28px_rgba(35,19,14,0.34)]"
    >
      {/* Clean Museum-Framed Photography Stage */}
      <button
        type="button"
        onClick={() => onQuickView(cake, activeWeight)}
        aria-label={`Quick view ${cake.name} cake`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#FBF4EB] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] focus-visible:ring-inset"
      >
        <Image
          src={cake.image}
          alt={cake.imageAlt}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 24vw"
          className={`object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none ${!inStock ? "grayscale opacity-50" : ""}`}
        />

        {!inStock && <span className="absolute inset-0 flex items-center justify-center bg-black/60"><span className="rounded-full bg-rose-950/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-200">Sold Out</span></span>}

        {/* Minimal Editorial Tag */}
        <span className="absolute left-2.5 top-2.5 rounded-full border border-[#e6d6c9] bg-[#FFFDF9]/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#783C2D]">
          {!inStock ? "Sold out" : cake.halfPrice != null ? "½ kg – 5 kg" : "1 kg – 5 kg"}
        </span>

        {/* Quick View Hover Prompt */}
        <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 hidden items-center justify-center gap-1.5 rounded-full border border-white/60 bg-[#23130E]/85 px-3 py-1.5 text-[10px] font-semibold text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 sm:flex">
          <SlidersHorizontal className="h-3 w-3 text-[#E4C387]" />
          Choose Weight (Up to 5 kg)
        </span>
      </button>

      {/* Editorial Product Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-base font-semibold leading-snug text-[#23130E] sm:text-lg">
            <button
              type="button"
              onClick={() => onQuickView(cake, activeWeight)}
              className="text-left transition-colors hover:text-[#B53D52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
            >
              {cake.name}
            </button>
          </h3>
          <span className="shrink-0 font-sans text-sm font-bold text-[#783C2D] sm:text-base">
            {formatINR(activePrice)}
          </span>
        </div>

        <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#735A50]">
          {cake.tastingNotes}
        </p>

        {/* Inline Weight Selector + Up to 5 kg Access + Direct Actions */}
        <div className="mt-auto pt-3.5">
          {cake.halfPrice != null ? (
            <div
              role="group"
              aria-label={`Select weight for ${cake.name}`}
              className="mb-2.5 grid grid-cols-3 gap-1"
            >
              <button
                type="button"
                onClick={() => setSelectedWeight("half")}
                aria-pressed={activeWeight === "half"}
                className={`min-h-8 rounded-lg border px-1.5 text-[10px] font-semibold transition-colors sm:text-[11px] ${
                  activeWeight === "half"
                    ? "border-[#23130E] bg-[#23130E] text-white"
                    : "border-[#e6d7cc] bg-[#FAF4ED] text-[#5C3D34] hover:border-[#C69852]"
                }`}
              >
                ½ kg · {formatINR(cake.halfPrice)}
              </button>
              <button
                type="button"
                onClick={() => setSelectedWeight("full")}
                aria-pressed={activeWeight === "full"}
                className={`min-h-8 rounded-lg border px-1.5 text-[10px] font-semibold transition-colors sm:text-[11px] ${
                  activeWeight === "full"
                    ? "border-[#23130E] bg-[#23130E] text-white"
                    : "border-[#e6d7cc] bg-[#FAF4ED] text-[#5C3D34] hover:border-[#C69852]"
                }`}
              >
                1 kg · {formatINR(cake.fullPrice)}
              </button>
              <button
                type="button"
                onClick={() => onQuickView(cake, "full")}
                className="min-h-8 rounded-lg border border-dashed border-[#c69852]/70 bg-[#FFFDF9] px-1 text-[10px] font-bold text-[#8B5D27] transition-colors hover:border-[#C84359] hover:text-[#C84359]"
              >
                2–5 kg →
              </button>
            </div>
          ) : (
            <div className="mb-2.5 flex min-h-8 items-center justify-between gap-1.5 rounded-lg border border-[#ebe0d6] bg-[#FAF4ED] px-2.5 text-[10px] font-semibold text-[#6D483C] sm:text-[11px]">
              <span className="truncate">1 kg · {formatINR(cake.fullPrice)}</span>
              <button
                type="button"
                onClick={() => onQuickView(cake, "full")}
                className="shrink-0 font-bold text-[#8B5D27] hover:text-[#C84359]"
              >
                Up to 5 kg →
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
              <button
              type="button"
              onClick={handleQuickAdd}
                disabled={addedFeedback || !inStock}
              aria-label={`Add ${cake.name} ${activeWeight === "half" ? "half kg" : "1 kg"} to bag`}
              className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359] disabled:opacity-90 ${
                addedFeedback ? "bg-[#23130E]" : "bg-[#C84359] hover:bg-[#AD3448]"
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{!inStock ? (storeOpen ? "Unavailable" : "Ordering Paused") : `Add ${activeWeight === "half" ? "½ kg" : "1 kg"}`}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onQuickView(cake, activeWeight)}
              aria-label={`Customize ${cake.name}`}
              title="Choose weight up to 5 kg & eggless option"
              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[#dfd0c4] bg-white px-2.5 text-[11px] font-semibold text-[#5E3E33] transition-colors hover:border-[#C84359] hover:text-[#B53D52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84359]"
            >
              <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Sizes</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export const CakeBoutiqueCard = memo(CakeBoutiqueCardComponent);
