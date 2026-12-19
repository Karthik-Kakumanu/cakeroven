"use client";

import React, { useState, memo, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { CartItem, MenuItem } from "@/types/cafe";
import { VegBadge } from "./VegBadge";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useCafeStore } from "@/store/cafe-store";
import { useUserStore } from "@/store/user-store";
import { useDemoSettingsStore } from "@/store/demo-settings-store";
import { Star, Plus, Minus, Clock, Sparkles, Heart, Check } from "lucide-react";
import { CartLineManager } from "@/components/cart/CartLineManager";
import { getMenuUnitPrice } from "@/lib/menu-pricing";
import { useShallow } from "zustand/react/shallow";

const MENU_CARD_IMAGE_SIZES = "(max-width: 639px) 46vw, (max-width: 1023px) 44vw, 280px";
const CARD_FALLBACK_IMAGE = "/images/products/temporary-placeholder.svg";

interface FoodCardProps {
  item: MenuItem;
  onOpenDetails: (item: MenuItem, cartItem?: CartItem) => void;
  layout?: "grid" | "list";
  menuExperience?: boolean;
  priority?: boolean;
}

function FoodCardComponent({
  item,
  onOpenDetails,
  layout = "grid",
  menuExperience = false,
  priority = false,
}: FoodCardProps) {
  // Fine-grained Zustand selector: only re-render if THIS item's cart quantity or id changes
  const cartItems = useCartStore(useShallow((s) => s.items.filter((ci) => ci.menuItem.id === item.id)));
  const cartItem = cartItems.length === 1 ? cartItems[0] : undefined;
  const totalQuantity = cartItems.reduce((sum, line) => sum + line.quantity, 0);
  const cartItemId = cartItem?.cartItemId;

  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const isItemInStock = useCafeStore((s) => s.isItemInStock);
  const storeOpen = useDemoSettingsStore((state) => state.storeOpen);
  const isFav = useUserStore((s) => s.favoriteItemIds.includes(item.id));
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);

  const [justAdded, setJustAdded] = useState(false);
  const [manageSelectionsOpen, setManageSelectionsOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setImageFailed(false);
  }, [item.image]);

  const cardImageSrc = imageFailed ? CARD_FALLBACK_IMAGE : item.image || CARD_FALLBACK_IMAGE;
  const isFallbackDisplay = imageFailed || Boolean(item.imageIsPlaceholder);

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);

  const previousQuantity = useRef(totalQuantity);
  useEffect(() => {
    if (totalQuantity > previousQuantity.current) {
      setJustAdded(true);
      if (addedTimer.current) clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setJustAdded(false), 800);
    }
    previousQuantity.current = totalQuantity;
  }, [totalQuantity]);

  const inStock = storeOpen && item.isAvailable !== false && isItemInStock(item.id);

  // Check if item has active customizations
  const hasCustomizations =
    Boolean(item.customizationGroups && item.customizationGroups.length > 0);
  const hasRequiredChoices = Boolean(item.customizationGroups?.some((group) => group.required));
  const hasCommittedChoices = cartItems.some((line) => Boolean(line.selectedSize) || line.selectedCustomizations.some((group) => group.selectedOptions.length > 0) || Boolean(line.specialInstructions?.trim()));
  const needsSelectionManager = cartItems.length > 1 || (hasRequiredChoices && cartItems.length > 0) || hasCommittedChoices;

  const handleAddClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!inStock) return;
      if (hasRequiredChoices) onOpenDetails(item);
      else addItem(item, 1);
    },
    [inStock, hasRequiredChoices, item, onOpenDetails, addItem]
  );

  const handleIncrement = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!inStock) return;
      if (needsSelectionManager) {
        setManageSelectionsOpen(true);
      } else if (cartItemId) {
        updateQuantity(cartItemId, 1);
      } else {
        addItem(item, 1);
      }
    },
    [inStock, needsSelectionManager, item, onOpenDetails, cartItemId, updateQuantity, addItem]
  );

  const handleDecrement = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (needsSelectionManager) {
        setManageSelectionsOpen(true);
        return;
      }
      if (cartItemId) {
        updateQuantity(cartItemId, -1);
      }
    },
    [needsSelectionManager, cartItemId, updateQuantity]
  );

  const selectionManager = manageSelectionsOpen && cartItems.length > 0 ? <CartLineManager
    product={item}
    lines={cartItems}
    currentUnitPrice={(line) => getMenuUnitPrice(item.price, line.selectedSize, line.selectedCustomizations.flatMap((group) => group.selectedOptions))}
    isAvailable={inStock}
    onQuantity={updateQuantity}
    onEdit={(product, line) => { setManageSelectionsOpen(false); onOpenDetails(product, line); }}
    onNewConfiguration={(product) => { setManageSelectionsOpen(false); onOpenDetails(product); }}
    onClose={() => setManageSelectionsOpen(false)}
  /> : null;

  const handleFavoriteClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleFavorite(item.id);
    },
    [item.id, toggleFavorite]
  );

  // Swiggy-style List Layout (used in Food Menu)
  if (layout === "list") {
    return (
      <>
      <div
        data-food-card="true"
        onClick={() => onOpenDetails(item)}
        className={`deferred-card group relative cursor-pointer border shadow-subtle ${menuExperience ? "flex flex-col items-stretch gap-3 rounded-[1.35rem] border-[#eadfce] bg-[#fffdf9] p-2.5 shadow-[0_8px_22px_-20px_rgba(68,45,33,.6)] transition-[border-color,box-shadow] duration-200 hover:border-[#e8bcc3] hover:shadow-[0_18px_38px_-28px_rgba(120,60,45,.48)] sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:rounded-3xl sm:p-5" : "flex items-start justify-between gap-4 rounded-3xl border-[#E8DCB8]/80 bg-white p-4 shadow-subtle transition-[border-color,box-shadow] duration-200 hover:border-[#B89B6C] hover:shadow-warm active:scale-[0.99] sm:p-5"}`}
      >
        {/* Left Side: Info */}
        <div className={`min-w-0 space-y-1.5 ${menuExperience ? "order-2 w-full sm:order-1 sm:flex-1" : "flex-1"}`}>
          <div className="flex items-center gap-2">
            <VegBadge type={item.dietary} isSpicy={item.isSpicy} />
            {item.isBestseller && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#2B1D14] text-amber-300">
                <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                Bestseller
              </span>
            )}
          </div>

          <h3 className={`font-serif font-bold leading-snug transition-colors ${menuExperience ? "text-sm text-[#3b271f] group-hover:text-[#9b3545] sm:text-lg" : "text-base text-[#2B1D14] group-hover:text-[#DD6B20] sm:text-lg"}`}>
            {item.name}
          </h3>

          <div className="flex items-baseline gap-2">
            <span className={`font-sans font-extrabold ${menuExperience ? "text-sm text-[#56382f] sm:text-base" : "text-sm text-[#2B1D14] sm:text-base"}`}>
              {item.customizationGroups?.some((group) => group.priceMode === "absolute") ? "From " : ""}{formatINR(item.price)}
            </span>
            {item.originalPrice && (
              <span className="text-xs text-[#9A7B4F] line-through">
                {formatINR(item.originalPrice)}
              </span>
            )}
          </div>

          {item.rating != null && <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{item.rating}</span>
            <span className="text-[#9A7B4F] text-[11px] font-normal">
              ({item.reviewCount})
            </span>
            <span className="text-stone-300 mx-1">•</span>
            <span className="text-[11px] text-[#7A5E38] font-normal flex items-center gap-0.5">
              <Clock className="w-3 h-3" />
              {item.prepTimeMinutes}m
            </span>
          </div>}

          {item.description && <p className="text-xs text-[#7A5E38] line-clamp-2 leading-relaxed pt-0.5">{item.description}</p>}
        </div>

        {/* Right Side: Swiggy-style Image with Overlapping ADD Button */}
        <div className={`relative shrink-0 flex flex-col items-center ${menuExperience ? "order-1 w-full sm:order-2 sm:w-auto" : ""}`}>
        <div {...(!menuExperience ? { "data-cursor": "VIEW" } : {})} className={`relative overflow-hidden rounded-2xl border border-[#E8DCB8]/60 bg-[#F5EFE6] ${menuExperience ? "aspect-square w-full sm:h-36 sm:w-36 sm:aspect-auto" : "h-28 w-28 sm:h-36 sm:w-36"}`}>
            <Image
              src={cardImageSrc}
              alt={item.name}
              fill
              priority={priority}
              sizes={menuExperience ? MENU_CARD_IMAGE_SIZES : "(max-width: 640px) 112px, 144px"}
              onError={() => setImageFailed(true)}
              className={`${isFallbackDisplay ? "object-contain p-2" : "object-cover object-center"} ${menuExperience ? "" : "group-hover:scale-105 transition-transform duration-200"} ${!inStock ? "grayscale opacity-50" : ""}`}
            />

            {/* Favorite Heart Button */}
            <button
              onClick={handleFavoriteClick}
              aria-label={isFav ? "Remove Favorite" : "Save to Favorites"}
              className={`absolute top-1.5 right-1.5 w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow-xs active:scale-90 ${
                isFav
                  ? "bg-rose-50 text-rose-600"
                  : "bg-black/55 text-white hover:text-rose-400"
              }`}
              title={isFav ? "Remove Favorite" : "Save to Favorites"}
            >
              <Heart
                className={`w-4 h-4 ${isFav ? "fill-rose-600" : ""}`}
              />
            </button>

            {!inStock && (
              <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
                <span className="bg-rose-950/95 text-rose-200 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {/* Overlapping ADD Button (Swiggy Signature Pattern) */}
          <div className={`relative z-10 -mt-4 ${menuExperience ? "w-full sm:w-auto" : ""}`}>
            {!inStock ? (
              <span className={`rounded-xl border border-stone-200 bg-stone-100 px-3 py-1 text-[11px] font-bold text-stone-400 ${menuExperience ? "block w-full text-center sm:w-auto" : ""}`}>
                {storeOpen ? "Unavailable" : "Ordering Paused"}
              </span>
            ) : totalQuantity > 0 ? (
              <div className={`flex items-center overflow-hidden rounded-xl border border-[#2B1D14] bg-[#2B1D14] text-white shadow-warm ${menuExperience ? "w-full sm:w-auto" : ""}`}>
                <button
                  onClick={handleDecrement}
                  className={`min-h-11 min-w-10 px-2.5 py-1.5 hover:bg-[#3D2A17] active:scale-95 transition-all ${menuExperience ? "flex-1 sm:flex-initial" : ""}`}
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span aria-live="polite" title={justAdded ? "Added to cart" : undefined} className={`px-2 text-xs font-bold text-center ${justAdded ? "min-w-[42px]" : "min-w-[20px]"}`}>{justAdded ? "Added" : totalQuantity}</span>
                <button
                  onClick={handleIncrement}
                  className={`min-h-11 min-w-10 px-2.5 py-1.5 hover:bg-[#3D2A17] active:scale-95 transition-all ${menuExperience ? "flex-1 sm:flex-initial" : ""}`}
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleAddClick}
                aria-label={`Add ${item.name} to cart`}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl py-1.5 font-extrabold text-xs uppercase tracking-wider transition-colors active:scale-[.98] ${menuExperience ? "w-full justify-center border border-[#A33F4D] bg-white px-3 text-[#8d3442] hover:bg-[#fff4f5] sm:w-auto sm:px-6" : "bg-white px-5 text-[#DD6B20] shadow-warm border border-[#E8DCB8] hover:bg-[#DD6B20] hover:border-[#DD6B20] hover:text-white sm:px-6"}`}
              >
                {justAdded ? <><Check className="h-3.5 w-3.5" /><span>Added</span></> : <><span>Add</span><Plus className="h-3.5 w-3.5" /></>}
              </button>
            )}
          </div>

          {hasCustomizations && inStock && (
            <span className="text-[10px] text-[#9A7B4F] mt-1 font-semibold">
              customisable
            </span>
          )}
        </div>
      </div>
      {selectionManager}
      </>
    );
  }

  // Standard Grid Layout (used on Homepage)
  return (
    <>
      <div
        data-food-card="true"
      onClick={() => onOpenDetails(item)}
      className={`deferred-card group relative flex flex-col justify-between cursor-pointer ${menuExperience ? "rounded-[1.35rem] border border-[#eadfce] bg-[#fffdf9] p-2.5 shadow-[0_8px_22px_-20px_rgba(68,45,33,.6)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#e8bcc3] hover:shadow-[0_18px_38px_-28px_rgba(120,60,45,.48)] motion-reduce:transform-none motion-reduce:transition-none sm:rounded-3xl sm:p-4" : "rounded-3xl border border-[#E8DCB8]/80 bg-white p-3.5 shadow-subtle transition-[border-color,box-shadow] duration-200 hover:border-[#B89B6C] hover:shadow-warm active:scale-[0.99] sm:p-4"}`}
    >
      <div>
        {/* Image Container with Badges */}
        <div {...(!menuExperience ? { "data-cursor": "VIEW" } : {})} className={`relative w-full ${menuExperience ? "aspect-square sm:aspect-[4/3]" : "aspect-[4/3]"} overflow-hidden rounded-2xl bg-[#F5EFE6] mb-3`}>
          <Image
            src={cardImageSrc}
            alt={item.name}
            fill
            priority={priority}
                quality={72}
                sizes={menuExperience ? MENU_CARD_IMAGE_SIZES : "(max-width: 639px) 46vw, (max-width: 1023px) 44vw, 280px"}
            onError={() => setImageFailed(true)}
            className={`${isFallbackDisplay ? "object-contain p-2" : "object-cover object-center"} ${menuExperience ? "" : "group-hover:scale-105 transition-transform duration-200"} ${!inStock ? "grayscale opacity-60" : ""}`}
          />

          {/* Top Overlays */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
            <VegBadge type={item.dietary} isSpicy={item.isSpicy} />

            {item.isBestseller && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#2B1D14]/95 text-amber-300 shadow-sm">
                <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                Bestseller
              </span>
            )}
          </div>

          {/* Favorite Heart Button */}
          <button
            onClick={handleFavoriteClick}
            className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center transition-colors shadow-xs z-10 active:scale-90 ${
              isFav
                ? "bg-rose-50 text-rose-600"
                : "bg-black/55 text-white hover:text-rose-400"
            }`}
            title={isFav ? "Remove Favorite" : "Save to Favorites"}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-rose-600" : ""}`} />
          </button>

          {/* Prep Time pill */}
          {item.prepTimeMinutes && <div className="absolute bottom-2.5 left-2.5 bg-black/70 text-white text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1">
            <Clock className="w-2.5 h-2.5 text-amber-300" />
            <span>{item.prepTimeMinutes}m</span>
          </div>}

          {!inStock && (
            <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
              <span className="bg-rose-950/95 text-rose-200 border border-rose-500/40 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Title, Rating & Description */}
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-1.5">
            <h3 className={`font-serif font-bold leading-snug transition-colors ${menuExperience ? "line-clamp-2 text-sm text-[#3b271f] group-hover:text-[#9b3545] sm:text-lg" : "line-clamp-1 text-base text-[#2B1D14] group-hover:text-[#DD6B20] sm:text-lg"}`}>
              {item.name}
            </h3>
            {item.rating != null && <div className="shrink-0 flex items-center gap-1 bg-[#FAF7F2] border border-[#E8DCB8] px-1.5 py-0.5 rounded-lg text-xs font-bold text-[#2B1D14]">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>{item.rating}</span>
            </div>}
          </div>

          {item.description && <p className="text-xs text-[#7A5E38] line-clamp-2 leading-relaxed">{item.description}</p>}
        </div>
      </div>

      {/* Bottom Pricing & Add Button */}
      <div className={`mt-2 border-t border-[#F5EFE6] pt-3 ${menuExperience ? "flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between" : "flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between"}`}>
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className={`font-sans font-extrabold ${menuExperience ? "text-sm text-[#56382f] sm:text-lg" : "text-base text-[#2B1D14] sm:text-lg"}`}>
              {formatINR(item.price)}
            </span>
            {item.originalPrice && (
              <span className="text-xs text-[#9A7B4F] line-through">
                {formatINR(item.originalPrice)}
              </span>
            )}
          </div>
          {hasCustomizations && (
            <span className="text-[10px] text-[#9A7B4F] block font-medium">
              Customizable
            </span>
          )}
        </div>

        {/* Action Button */}
        <div className={menuExperience ? "w-full sm:w-auto" : "w-full sm:w-auto"}>
          {!inStock ? (
            <button
              disabled
              className={`min-h-11 rounded-xl px-3 py-1.5 text-xs font-bold text-stone-400 cursor-not-allowed ${menuExperience ? "w-full bg-stone-100 sm:w-auto" : "bg-stone-100"}`}
            >
              {storeOpen ? "Unavailable" : "Ordering Paused"}
            </button>
          ) : totalQuantity > 0 ? (
                <div className={`flex w-full items-center overflow-hidden rounded-xl ${menuExperience ? "bg-[#A33F4D] text-white sm:w-auto" : "bg-[#A33F4D] text-white shadow-sm sm:w-auto"}`}>
              <button
                onClick={handleDecrement}
                className={`min-h-11 min-w-10 flex items-center justify-center hover:bg-[#bf4054] active:scale-95 transition-all ${menuExperience ? "flex-1 sm:flex-initial" : ""}`}
                aria-label="Decrease"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span aria-live="polite" title={justAdded ? "Added to cart" : undefined} className={`px-2 text-xs font-bold text-center ${justAdded ? "min-w-[42px]" : "min-w-[20px]"}`}>{justAdded ? "Added" : totalQuantity}</span>
              <button
                onClick={handleIncrement}
                className={`min-h-11 min-w-10 flex items-center justify-center hover:bg-[#bf4054] active:scale-95 transition-all ${menuExperience ? "flex-1 sm:flex-initial" : ""}`}
                aria-label="Increase"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAddClick}
              aria-label={`Add ${item.name} to cart`}
                className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-extrabold tracking-wider uppercase transition-colors active:scale-[.98] ${menuExperience ? "bg-[#A33F4D] px-3 text-white hover:bg-[#8d3442] sm:w-auto sm:px-6" : "border border-[#A33F4D] bg-[#A33F4D] px-5 text-white shadow-[0_8px_18px_-12px_rgba(163,63,77,.75)] hover:border-[#8d3442] hover:bg-[#8d3442] sm:w-auto sm:px-6"}`}
            >
              {justAdded ? <><Check className="h-3.5 w-3.5" /><span>Added</span></> : <><span>Add</span><Plus className="h-3.5 w-3.5" /></>}
            </button>
          )}
        </div>
      </div>
      </div>
      {selectionManager}
    </>
  );
}

export const FoodCard = memo(FoodCardComponent);
