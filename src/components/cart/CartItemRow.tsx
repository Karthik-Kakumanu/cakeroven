"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { CartItem } from "@/types/cafe";
import { VegBadge } from "@/components/common/VegBadge";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { Plus, Minus, Pencil, Trash2 } from "lucide-react";

interface CartItemRowProps {
  item: CartItem;
  onEdit?: (item: CartItem) => void;
}

export function CartItemRow({ item, onEdit }: CartItemRowProps) {
  const { updateQuantity, removeItem } = useCartStore();
  const primaryImage = item.selectedSize ? item.menuItem.variantImages?.[item.selectedSize.id] ?? item.menuItem.image : item.menuItem.image;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [primaryImage]);

  return (
    <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-[#E8DCB8]/80 shadow-xs hover:border-[#B89B6C] transition-all">
      {/* Item Thumbnail */}
      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#F5EFE6] shrink-0 border border-[#E8DCB8]/60">
        <Image
          src={imageFailed ? "/images/products/temporary-placeholder.svg" : primaryImage || "/images/products/temporary-placeholder.svg"}
          alt={`${item.menuItem.name}${item.selectedSize ? ` — ${item.selectedSize.name}` : ""}`}
          fill
          sizes="64px"
          onError={() => setImageFailed(true)}
          className={imageFailed ? "object-contain p-1.5" : "object-cover object-center"}
        />
      </div>

      {/* Item Info */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-1">
          <div className="flex items-center gap-1.5 truncate">
            <VegBadge type={item.selectedSize?.dietary ?? item.menuItem.dietary} isSpicy={item.menuItem.isSpicy} />
            <h4 className="font-serif text-xs sm:text-sm font-bold text-[#2B1D14] truncate">
              {item.menuItem.name}
            </h4>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {onEdit && <button type="button" onClick={() => onEdit(item)} className="rounded-md p-1 text-[#9a8179] transition-colors hover:bg-[#FFF3F5] hover:text-[#D54F62]" aria-label={`Edit ${item.menuItem.name}`} title="Edit customizations"><Pencil className="h-3.5 w-3.5" /></button>}
            <button
              onClick={() => removeItem(item.cartItemId)}
              className="text-stone-400 hover:text-rose-600 transition-colors p-1"
              title="Remove item"
              aria-label={`Remove ${item.menuItem.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Customization Details Chips */}
        <div className="flex flex-wrap gap-1 text-[10px] text-[#7A5E38]">
          {item.selectedSize && (
            <span className="bg-[#FAF7F2] px-1.5 py-0.5 rounded border border-[#E8DCB8]">
              {item.selectedSize.name}
            </span>
          )}
          {item.selectedCustomizations.map((group) =>
            group.selectedOptions.map((opt) => (
              <span
                key={opt.id}
                className="bg-[#FAF7F2] px-1.5 py-0.5 rounded border border-[#E8DCB8]"
              >
                {opt.name}
              </span>
            ))
          )}
        </div>

        {item.specialInstructions && (
          <p className="text-[10px] italic text-[#9A7B4F] line-clamp-1">
            &ldquo;{item.specialInstructions}&rdquo;
          </p>
        )}

        {/* Pricing & Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs sm:text-sm font-extrabold text-[#2B1D14]">
            {formatINR(item.itemTotal)}
          </span>

          <div className="flex items-center bg-[#F5EFE6] rounded-xl p-0.5 border border-[#E8DCB8]">
            <button
              type="button"
              onClick={() => updateQuantity(item.cartItemId, -1)}
              aria-label={`Decrease ${item.menuItem.name} quantity`}
              className="min-h-10 min-w-10 rounded-lg bg-white text-[#2B1D14] flex items-center justify-center font-bold shadow-xs hover:bg-[#FAF7F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="min-w-7 text-center text-xs font-bold text-[#2B1D14]" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.cartItemId, 1)}
              aria-label={`Increase ${item.menuItem.name} quantity`}
              className="min-h-10 min-w-10 rounded-lg bg-white text-[#2B1D14] flex items-center justify-center font-bold shadow-xs hover:bg-[#FAF7F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
