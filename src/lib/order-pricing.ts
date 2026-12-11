import type { Coupon, OrderType } from "@/types/cafe";

export function subtotalToPaise(amountInRupees: number): number {
  return Math.round(amountInRupees * 100);
}

export function isCouponEligible(subtotalPaise: number, coupon: Coupon): boolean {
  return subtotalPaise >= subtotalToPaise(coupon.minOrderValue)
    && (coupon.maxOrderValue == null || subtotalPaise <= subtotalToPaise(coupon.maxOrderValue));
}

export function couponDiscountPaise(subtotalPaise: number, coupon: Coupon): number {
  if (!isCouponEligible(subtotalPaise, coupon)) return 0;
  const requested = coupon.discountType === "flat"
    ? subtotalToPaise(coupon.discountValue)
    : Math.round(subtotalPaise * coupon.discountValue / 100);
  const capped = coupon.maxDiscount == null ? requested : Math.min(requested, subtotalToPaise(coupon.maxDiscount));
  return Math.min(subtotalPaise, capped);
}

export function deliveryChargePaise(subtotalPaise: number, orderType: OrderType, freeThresholdRupees = 500, standardChargeRupees = 100): number {
  if (orderType === "pickup" || subtotalPaise <= 0 || subtotalPaise >= subtotalToPaise(freeThresholdRupees)) return 0;
  return subtotalToPaise(standardChargeRupees);
}

export function totalBeforeUnconfirmedTaxPaise(subtotalPaise: number, deliveryPaise: number, discountPaise: number): number {
  return Math.max(0, subtotalPaise + deliveryPaise - discountPaise);
}
