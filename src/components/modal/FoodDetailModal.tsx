"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { VegBadge } from "@/components/common/VegBadge";
import { ConfiguredAddOnGroup, getPendingAddOnGroups } from "@/data/menu-customization-config";
import { formatINR } from "@/lib/utils";
import { getMenuUnitPrice } from "@/lib/menu-pricing";
import { useCartStore } from "@/store/cart-store";
import { CartItem, CustomizationGroup, CustomizationOption, MenuItem, SelectedCustomization } from "@/types/cafe";

const FALLBACK_IMAGE = "/images/products/temporary-placeholder.svg";

interface FoodDetailModalProps {
  item: MenuItem | null;
  cartItem?: CartItem;
  onClose: () => void;
}

function isCompatibleWithDiet(
  option: { dietary?: CustomizationOption["dietary"] },
  selectedDietary: CustomizationOption["dietary"],
) {
  return !option.dietary || !selectedDietary || option.dietary === selectedDietary;
}

function optionPriceLabel(group: CustomizationGroup, option: CustomizationOption) {
  if (group.priceMode === "absolute" || option.priceIsAbsolute) return formatINR(option.price);
  return option.price > 0 ? `+${formatINR(option.price)}` : "Included";
}

function PendingAddOnSection({ group }: { group: ConfiguredAddOnGroup }) {
  return (
    <section className="rounded-2xl border border-[#eee4da] bg-[#fffdfa] p-3.5 sm:p-4" aria-label={`${group.name}, unavailable pending approval`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#783C2D]">{group.name}</h3>
        <span className="rounded-full bg-[#f7f1e9] px-2.5 py-1 text-[10px] font-semibold text-[#957b70]">Pending price &amp; availability</span>
      </div>
      <div className="space-y-2">
        {group.options.map((option) => (
          <div key={option.id} aria-disabled="true" className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-[#f0eae1] bg-white px-3 py-2.5 text-xs text-[#9a8b81] opacity-75">
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="h-4 w-4 shrink-0 rounded border border-[#d8ccc0] bg-[#faf8f5]" aria-hidden="true" />
              <span className="font-medium">{option.name}</span>
            </span>
            <span className="shrink-0 text-[10px] font-semibold">Price to be confirmed</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FoodDetailModal({ item, cartItem, onClose }: FoodDetailModalProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const addItem = useCartStore((state) => state.addItem);
  const updateItem = useCartStore((state) => state.updateItem);
  const setCartDrawerOpen = useCartStore((state) => state.setCartDrawerOpen);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<CustomizationOption>();
  const [selectedOptionsMap, setSelectedOptionsMap] = useState<Record<string, CustomizationOption[]>>({});
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [selectionError, setSelectionError] = useState("");
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [imageCandidateIndex, setImageCandidateIndex] = useState(0);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const displayImage = item
    ? (selectedSize ? item.variantImages?.[selectedSize.id] : undefined) ?? item.image
    : FALLBACK_IMAGE;
  const imageCandidates = useMemo(
    () => Array.from(new Set([displayImage, item?.image, FALLBACK_IMAGE].filter((src): src is string => Boolean(src)))),
    [displayImage, item],
  );
  const imageSrc = imageCandidates[imageCandidateIndex] ?? null;
  const pendingAddOnGroups = item ? getPendingAddOnGroups(item) : [];
  const selectedDietary = selectedSize?.dietary ?? item?.dietary ?? null;

  useEffect(() => {
    if (!item) return;

    const groups = item.customizationGroups ?? [];
    const nextOptions: Record<string, CustomizationOption[]> = {};
    const variantGroups = groups.filter((group) => group.priceMode === "absolute" || group.id === "size" || group.id === "pizza_size");
    let nextSize = cartItem?.selectedSize;

    for (const group of groups) {
      const saved = cartItem?.selectedCustomizations.find((customization) => customization.groupId === group.id);
      const savedOptions = saved
        ? group.options.filter((option) => saved.selectedOptions.some((savedOption) => savedOption.id === option.id))
        : [];

      if (group.priceMode === "absolute" || group.id === "size" || group.id === "pizza_size") {
        nextSize = group.options.find((option) => option.id === nextSize?.id)
          ?? (variantGroups.length === 1 && group.options.length === 1 ? group.options[0] : undefined);
      } else if (saved) {
        nextOptions[group.id] = savedOptions;
      } else {
        nextOptions[group.id] = [];
      }
    }

    setQuantity(cartItem?.quantity ?? 1);
    setSelectedSize(nextSize);
    setSelectedOptionsMap(nextOptions);
    setSpecialInstructions(cartItem?.specialInstructions ?? "");
    setAddedSuccess(false);
    setSelectionError("");
    setImageCandidateIndex(0);
  }, [item, cartItem?.cartItemId]);

  useEffect(() => {
    if (!item) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), textarea:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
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
      previousFocus?.focus();
    };
  }, [item, onClose]);

  const selectedOptions = useMemo(
    () => Object.values(selectedOptionsMap).flat(),
    [selectedOptionsMap],
  );
  const requiredMissing = useMemo(() => (item?.customizationGroups ?? []).find((group) => {
    if (!group.required) return false;
    const isVariant = group.priceMode === "absolute" || group.id === "size" || group.id === "pizza_size";
    if (isVariant) return !selectedSize || !group.options.some((option) => option.id === selectedSize.id);
    return (selectedOptionsMap[group.id]?.length ?? 0) < Math.max(1, group.minSelections ?? 1);
  }), [item, selectedSize, selectedOptionsMap]);
  const variantGroup = item?.customizationGroups?.find((group) => group.priceMode === "absolute" || group.id === "size" || group.id === "pizza_size");
  const variantNeedsSelection = Boolean(variantGroup && variantGroup.required && !selectedSize);
  const fromPrice = variantGroup?.options.length ? Math.min(...variantGroup.options.map((option) => option.price)) : item?.price ?? 0;
  const unitTotal = useMemo(
    () => item ? getMenuUnitPrice(item.price, selectedSize, selectedOptions) : 0,
    [item, selectedSize, selectedOptions],
  );
  const grandTotal = unitTotal * quantity;

  const changeVariant = (option: CustomizationOption) => {
    setSelectedSize(option);
    setImageCandidateIndex(0);
    const nextDietary = option.dietary ?? item?.dietary ?? null;
    setSelectedOptionsMap((current) => {
      const next = { ...current };
      for (const group of item?.customizationGroups ?? []) {
        if (group.priceMode === "absolute") continue;
        next[group.id] = (current[group.id] ?? []).filter((selected) =>
          isCompatibleWithDiet(selected, nextDietary)
        );
      }
      return next;
    });
  };

  const toggleOption = (group: CustomizationGroup, option: CustomizationOption) => {
    if (!isCompatibleWithDiet(option, selectedDietary)) return;
    setSelectedOptionsMap((previous) => {
      const current = previous[group.id] ?? [];
      const alreadySelected = current.some((selected) => selected.id === option.id);
      if (group.required) return { ...previous, [group.id]: [option] };
      if (alreadySelected) return { ...previous, [group.id]: current.filter((selected) => selected.id !== option.id) };
      if (group.maxSelections && current.length >= group.maxSelections) return previous;
      if (group.maxSelections === 1) return { ...previous, [group.id]: [option] };
      return { ...previous, [group.id]: [...current, option] };
    });
  };

  const buildCartCustomizations = (): SelectedCustomization[] => (item?.customizationGroups ?? [])
    .map((group) => ({
      groupId: group.id,
      groupName: group.name,
      selectedOptions: selectedOptionsMap[group.id] ?? [],
    }))
    .filter((group) => group.selectedOptions.length > 0);

  const handleAddToCart = () => {
    if (!item || item.isAvailable === false || !quantity) return;
    if (requiredMissing) {
      setSelectionError(`Please choose ${requiredMissing.name.toLowerCase()}.`);
      document.getElementById(`option-group-${requiredMissing.id}`)?.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    setSelectionError("");
    const customizations = buildCartCustomizations();
    const notes = specialInstructions.trim();

    if (cartItem) {
      updateItem(cartItem.cartItemId, item, quantity, selectedSize, customizations, notes);
    } else {
      addItem(item, quantity, selectedSize, customizations, notes);
    }

    setAddedSuccess(true);
    onClose();
    setCartDrawerOpen(true);
  };

  const handleImageError = () => setImageCandidateIndex((index) => Math.min(index + 1, imageCandidates.length));

  return (
    <AnimatePresence>
      {item && <motion.div
        key={`food-detail-${item.id}-${cartItem?.cartItemId ?? "new"}`}
        className="fixed inset-0 z-[80] flex items-end justify-center bg-[#301d22]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.18 }}
        onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
      >
        <motion.section
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="food-detail-title"
          onMouseDown={(event) => event.stopPropagation()}
          initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.99 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.6rem] border border-[#f0e1e2] bg-white shadow-[0_26px_80px_-34px_rgba(36,19,22,.48)] sm:max-h-[88vh] sm:rounded-[1.6rem]"
        >
          <header className="relative flex shrink-0 items-center gap-3 border-b border-[#f1e6e7] bg-white p-3.5 pr-14 sm:gap-4 sm:p-4 sm:pr-16">
            <div data-cursor="VIEW" className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-2xl border border-[#f0e6e5] bg-[#FFF3F5] sm:h-[88px] sm:w-[88px]">
              {imageSrc ? <Image
                key={imageSrc}
                src={imageSrc}
                alt={`${item.name}${selectedSize ? ` — ${selectedSize.name}` : ""}`}
                fill
                sizes="88px"
                priority
                onError={handleImageError}
                className={item.imageIsPlaceholder && imageSrc === item.image ? "object-contain p-2" : "object-cover"}
              /> : <span aria-hidden="true" className="flex h-full items-center justify-center text-2xl">🍽️</span>}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                <VegBadge type={selectedSize?.dietary ?? item.dietary} isSpicy={item.isSpicy} />
                {selectedSize?.name && <span className="rounded-full bg-[#FFF3F5] px-2 py-0.5 text-[10px] font-semibold text-[#975663]">{selectedSize.name}</span>}
              </div>
              <h2 id="food-detail-title" className="truncate font-serif text-lg font-semibold leading-tight text-[#783C2D] sm:text-xl">{item.name}</h2>
              {item.description && <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#846f68]">{item.description}</p>}
              <motion.p key={variantNeedsSelection ? `from-${fromPrice}` : unitTotal} initial={reducedMotion ? false : { opacity: 0.45, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} className="mt-1 font-sans text-sm font-bold text-[#783C2D] sm:text-base">{variantNeedsSelection ? `From ${formatINR(fromPrice)}` : formatINR(unitTotal)}</motion.p>
            </div>

            <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Close product customizer" className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#f0e1e2] bg-white text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:right-4 sm:top-4"><X className="h-4 w-4" /></button>
          </header>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3.5 pb-5 sm:space-y-5 sm:p-5">
            {(item.customizationGroups?.length ?? 0) > 0 && item.customizationGroups?.map((group) => {
              const isVariantGroup = group.priceMode === "absolute" || group.id === "size" || group.id === "pizza_size";
              const choices = isVariantGroup ? selectedSize ? [selectedSize] : [] : selectedOptionsMap[group.id] ?? [];
              const visibleOptions = group.options.filter((option) => isCompatibleWithDiet(option, selectedDietary));
              const selectionHint = group.required ? "Required - choose one" : isVariantGroup || group.maxSelections === 1 ? "Optional - choose one" : "Optional - choose any";

              return <section id={`option-group-${group.id}`} key={group.id} className="scroll-mt-4 rounded-2xl border border-[#f0e5e3] bg-white p-3.5 sm:p-4">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#783C2D]">{group.name}</h3>
                  <span className="text-[10px] font-medium text-[#a08b82]">{selectionHint}</span>
                </div>
                <div className="space-y-2">
                  {visibleOptions.map((option) => {
                    const selected = isVariantGroup
                      ? selectedSize?.id === option.id
                      : choices.some((choice) => choice.id === option.id);
                    return <motion.button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => isVariantGroup ? changeVariant(option) : toggleOption(group, option)}
                      whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${selected ? "border-[#D54F62] bg-[#FFF3F5]" : "border-[#eee5e1] bg-white hover:border-[#e9c8ce] hover:bg-[#fffdfd]"}`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors ${selected ? "border-[#D54F62] bg-[#D54F62] text-white" : "border-[#d8c9c4] bg-white text-transparent"}`}>
                          <AnimatePresence initial={false}>{selected && <motion.span initial={reducedMotion ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={reducedMotion ? undefined : { scale: 0.4, opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.14 }}><Check className="h-3 w-3 stroke-[3]" /></motion.span>}</AnimatePresence>
                        </span>
                        <span className={`truncate text-xs font-medium ${selected ? "text-[#783C2D]" : "text-[#6f5b55]"}`}>{option.name}</span>
                      </span>
                      <span className={`shrink-0 text-xs font-semibold ${selected ? "text-[#D54F62]" : "text-[#783C2D]"}`}>{optionPriceLabel(group, option)}</span>
                    </motion.button>;
                  })}
                  {visibleOptions.length === 0 && <p className="text-xs text-[#8d7971]">No options are available for this dietary selection.</p>}
                </div>
              </section>;
            })}

            {pendingAddOnGroups.filter((group) => group.options.some((option) => isCompatibleWithDiet(option, selectedDietary))).map((group) => (
              <PendingAddOnSection key={group.id} group={{ ...group, options: group.options.filter((option) => isCompatibleWithDiet(option, selectedDietary)) }} />
            ))}

            <details className="rounded-2xl border border-[#f0e5e3] bg-white p-3.5 sm:p-4" open={Boolean(cartItem?.specialInstructions)}>
              <summary className="cursor-pointer list-none text-sm font-semibold text-[#783C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Made Your Way <span className="ml-1 text-[10px] font-medium text-[#a08b82]">Optional · no charge</span></summary>
              <p className="mt-2 mb-2 text-[10px] leading-4 text-[#907b73]">Cooking requests are subject to kitchen feasibility.</p>
              <textarea
                id="food-special-instructions"
                value={specialInstructions}
                onChange={(event) => setSpecialInstructions(event.target.value.slice(0, 150))}
                placeholder="Any special cooking instructions?"
                maxLength={150}
                rows={2}
                className="w-full resize-none rounded-xl border border-[#eee5e1] bg-white p-3 text-xs leading-5 text-[#4e3934] outline-none transition focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 placeholder:text-[#ad9b95]"
              />
              <p className="mt-1 text-right text-[10px] text-[#a08b82]" aria-live="polite">{specialInstructions.length}/150</p>
            </details>
          </div>

          <footer className="shrink-0 border-t border-[#f0e5e3] bg-white px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3.5 sm:px-5 sm:pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 shrink-0 items-center rounded-xl border border-[#eadfda] bg-[#fffdfc] p-1">
                <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#783C2D] transition hover:bg-[#FFF3F5] disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><Minus className="h-4 w-4" /></button>
                <span className="min-w-7 text-center text-sm font-semibold text-[#783C2D]" aria-live="polite">{quantity}</span>
                <button type="button" onClick={() => setQuantity((current) => current + 1)} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><Plus className="h-4 w-4" /></button>
              </div>
              <motion.button
                type="button"
                onClick={handleAddToCart}
                disabled={item.isAvailable === false || addedSuccess || Boolean(requiredMissing)}
                whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                className={`flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-75 ${addedSuccess ? "bg-[#783C2D]" : "bg-[#D54F62] hover:bg-[#c74458]"}`}
              >
                <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5"><span className="flex min-w-0 items-center gap-2"><AnimatePresence mode="wait" initial={false}>{addedSuccess ? <motion.span key="added" initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2"><Check className="h-4 w-4" /><span className="truncate">{cartItem ? "Changes saved" : "Added to cart"}</span></motion.span> : <motion.span key="add" initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2"><ShoppingBag className="h-4 w-4 shrink-0" /><span className="truncate">{requiredMissing ? `Choose ${requiredMissing.name}` : cartItem ? "Save changes" : "Add to cart"}</span></motion.span>}</AnimatePresence></span><span className="text-[10px] font-medium text-white/80">{requiredMissing ? `From ${formatINR(fromPrice)} each` : `${formatINR(unitTotal)} each × ${quantity}`}</span></span>
                {!requiredMissing && <motion.span key={grandTotal} initial={reducedMotion ? false : { opacity: 0.5, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.16 }} className="shrink-0 font-bold">{formatINR(grandTotal)}</motion.span>}
              </motion.button>
            </div>
            {selectionError && <p role="alert" className="mt-2 text-[10px] font-semibold text-[#a43649]">{selectionError}</p>}
          </footer>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  );
}
