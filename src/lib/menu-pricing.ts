import type { CustomizationOption } from "@/types/cafe";

function toPaise(amountInRupees: number): number {
  if (!Number.isFinite(amountInRupees) || amountInRupees < 0) {
    throw new RangeError("Menu prices must be finite, nonnegative amounts.");
  }
  const paise = Math.round(amountInRupees * 100);
  if (!Number.isSafeInteger(paise)) throw new RangeError("Menu price exceeds the supported currency range.");
  return paise;
}

/** Resolve absolute variants and genuine per-item extras using integer paise. */
export function getMenuUnitPricePaise(
  basePrice: number,
  selectedVariant?: CustomizationOption,
  selectedExtras: CustomizationOption[] = [],
): number {
  const basePaise = toPaise(basePrice);
  const variantPaise = selectedVariant ? toPaise(selectedVariant.price) : basePaise;
  let unitPaise = selectedVariant?.priceIsAbsolute ? variantPaise : basePaise + (selectedVariant ? variantPaise : 0);
  for (const extra of selectedExtras) unitPaise += toPaise(extra.price);
  if (!Number.isSafeInteger(unitPaise)) throw new RangeError("Configured item price exceeds the supported currency range.");
  return unitPaise;
}

export function getMenuUnitPrice(basePrice: number, selectedVariant?: CustomizationOption, selectedExtras: CustomizationOption[] = []): number {
  return getMenuUnitPricePaise(basePrice, selectedVariant, selectedExtras) / 100;
}

export function getCartLineTotalPaise(unitPricePaise: number, quantity: number): number {
  if (!Number.isSafeInteger(unitPricePaise) || unitPricePaise < 0 || !Number.isSafeInteger(quantity) || quantity < 1) {
    throw new RangeError("Cart line prices and quantities must be valid nonnegative integers.");
  }
  const total = unitPricePaise * quantity;
  if (!Number.isSafeInteger(total)) throw new RangeError("Cart line total exceeds the supported currency range.");
  return total;
}
