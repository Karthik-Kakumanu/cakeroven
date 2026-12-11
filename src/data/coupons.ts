import { Coupon } from "@/types/cafe";
export const PROMO_COUPONS: Coupon[] = [
  {
    code: "ROVEN50",
    title: "₹50 off",
    description: "₹50 off orders from ₹399 to ₹999",
    discountType: "flat",
    discountValue: 50,
    minOrderValue: 399,
    maxOrderValue: 999,
  },
  {
    code: "ROVEN125",
    title: "₹125 off",
    description: "₹125 off orders above ₹999",
    discountType: "flat",
    discountValue: 125,
    minOrderValue: 999.01,
  },
];
