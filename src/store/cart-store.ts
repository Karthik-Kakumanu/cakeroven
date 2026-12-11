import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PROMO_COUPONS } from "@/data/coupons";
import { getCartLineTotalPaise, getMenuUnitPricePaise } from "@/lib/menu-pricing";
import { buildCartItemIdentity } from "@/lib/cart-identity";
import { STORE_CONFIG, TAX_POLICY } from "@/store/store-config";
import { couponDiscountPaise, deliveryChargePaise, isCouponEligible, subtotalToPaise, totalBeforeUnconfirmedTaxPaise } from "@/lib/order-pricing";
import {
  CartItem,
  Coupon,
  CustomerInfo,
  CustomizationOption,
  MenuItem,
  OrderType,
  SelectedCustomization,
} from "@/types/cafe";

interface CartState {
  items: CartItem[];
  orderType: OrderType;
  appliedCoupon: Coupon | null;
  customerInfo: CustomerInfo;
  couponNotice: string | null;
  specialInstructions: string;
  isCartDrawerOpen: boolean;

  // Actions
  addItem: (
    menuItem: MenuItem,
    quantity?: number,
    selectedSize?: CustomizationOption,
    selectedCustomizations?: SelectedCustomization[],
    specialInstructions?: string
  ) => void;
  updateItem: (
    cartItemId: string,
    menuItem: MenuItem,
    quantity: number,
    selectedSize?: CustomizationOption,
    selectedCustomizations?: SelectedCustomization[],
    specialInstructions?: string
  ) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  setOrderType: (type: OrderType) => void;
  applyCoupon: (coupon: Coupon) => { success: boolean; message: string };
  removeCoupon: () => void;
  setCustomerInfo: (info: Partial<CustomerInfo>) => void;
  setSpecialInstructions: (notes: string) => void;
  setCartDrawerOpen: (open: boolean) => void;

  // Calculations
  getSubtotal: () => number;
  getDeliveryFee: () => number;
  getPackagingFee: () => number;
  getTax: () => number;
  getDiscount: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      orderType: "delivery",
      appliedCoupon: null,
      couponNotice: null,
      specialInstructions: "",
      isCartDrawerOpen: false,
      customerInfo: { name: "", phone: "", email: "", deliveryAddress: { street: "", flat: "", landmark: "", city: "", pincode: "" } },

      addItem: (
        menuItem,
        quantity = 1,
        selectedSize,
        selectedCustomizations = [],
        specialInstructions = ""
      ) => {
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        const cartItemId = buildCartItemIdentity(
          menuItem.id,
          selectedSize,
          selectedCustomizations,
          specialInstructions,
        );

        // Calculate unit total
        const unitPricePaise = getMenuUnitPricePaise(
          menuItem.price,
          selectedSize,
          selectedCustomizations.flatMap((group) => group.selectedOptions),
        );

        const existingItem = get().items.find(
          (item) => item.cartItemId === cartItemId
        );

        const newItem: CartItem = {
            cartItemId,
            menuItem,
            quantity,
            selectedSize,
            selectedCustomizations,
            specialInstructions,
            itemTotal: getCartLineTotalPaise(unitPricePaise, quantity) / 100,
          };
        const items = existingItem
          ? get().items.map((item) => item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity, itemTotal: getCartLineTotalPaise(unitPricePaise, item.quantity + quantity) / 100 }
            : item)
          : [...get().items, newItem];
        const coupon = get().appliedCoupon;
        const subtotalPaise = items.reduce((sum, current) => sum + subtotalToPaise(current.itemTotal), 0);
        const qualifies = coupon && isCouponEligible(subtotalPaise, coupon);
        set({ items, ...(!qualifies && coupon ? { appliedCoupon: null, couponNotice: `${coupon.code} was removed because the subtotal no longer qualifies.` } : {}) });
      },

      updateItem: (cartItemId, menuItem, quantity, selectedSize, selectedCustomizations = [], specialInstructions = "") => {
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        const currentItems = get().items;
        const currentIndex = currentItems.findIndex((item) => item.cartItemId === cartItemId);
        if (currentIndex < 0 || quantity < 1) return;

        const nextCartItemId = buildCartItemIdentity(menuItem.id, selectedSize, selectedCustomizations, specialInstructions);
        const unitPricePaise = getMenuUnitPricePaise(
          menuItem.price,
          selectedSize,
          selectedCustomizations.flatMap((group) => group.selectedOptions),
        );
        const updatedItem: CartItem = {
          cartItemId: nextCartItemId,
          menuItem,
          quantity,
          selectedSize,
          selectedCustomizations,
          specialInstructions: specialInstructions.trim(),
          itemTotal: getCartLineTotalPaise(unitPricePaise, quantity) / 100,
        };
        const nextItems = currentItems.filter((item) => item.cartItemId !== cartItemId);
        const duplicateIndex = nextItems.findIndex((item) => item.cartItemId === nextCartItemId);

        if (duplicateIndex >= 0) {
          const duplicate = nextItems[duplicateIndex];
          nextItems[duplicateIndex] = {
            ...duplicate,
            quantity: duplicate.quantity + quantity,
            itemTotal: getCartLineTotalPaise(unitPricePaise, duplicate.quantity + quantity) / 100,
          };
        } else {
          nextItems.splice(Math.min(currentIndex, nextItems.length), 0, updatedItem);
        }
        const coupon = get().appliedCoupon;
        const subtotalPaise = nextItems.reduce((sum, current) => sum + subtotalToPaise(current.itemTotal), 0);
        const qualifies = coupon && isCouponEligible(subtotalPaise, coupon);
        set({ items: nextItems, ...(!qualifies && coupon ? { appliedCoupon: null, couponNotice: `${coupon.code} was removed because the subtotal no longer qualifies.` } : {}) });
      },

      updateQuantity: (cartItemId, delta) => {
        if (!Number.isSafeInteger(delta)) return;
        const item = get().items.find((i) => i.cartItemId === cartItemId);
        if (!item) return;

        const newQty = item.quantity + delta;
        if (newQty <= 0) {
          get().removeItem(cartItemId);
          return;
        }

        const unitPricePaise = Math.round(item.itemTotal * 100 / item.quantity);
        const items = get().items.map((i) =>
            i.cartItemId === cartItemId
              ? { ...i, quantity: newQty, itemTotal: getCartLineTotalPaise(unitPricePaise, newQty) / 100 }
              : i
          );
        const coupon = get().appliedCoupon;
        const subtotalPaise = items.reduce((sum, current) => sum + subtotalToPaise(current.itemTotal), 0);
        const qualifies = coupon && isCouponEligible(subtotalPaise, coupon);
        set({ items, ...(!qualifies && coupon ? { appliedCoupon: null, couponNotice: `${coupon.code} was removed because the subtotal no longer qualifies.` } : {}) });
      },

      removeItem: (cartItemId) => {
        const items = get().items.filter((i) => i.cartItemId !== cartItemId);
        const coupon = get().appliedCoupon;
        const subtotalPaise = items.reduce((sum, current) => sum + subtotalToPaise(current.itemTotal), 0);
        const qualifies = coupon && isCouponEligible(subtotalPaise, coupon);
        set({ items, ...(!qualifies && coupon ? { appliedCoupon: null, couponNotice: `${coupon.code} was removed because the subtotal no longer qualifies.` } : {}) });
      },

      clearCart: () => {
        set({ items: [], appliedCoupon: null, couponNotice: null, specialInstructions: "" });
      },

      setOrderType: (type) => {
        set({ orderType: STORE_CONFIG.pickupEnabled ? type : "delivery" });
      },

      applyCoupon: (coupon) => {
        const subtotal = get().getSubtotal();
        const subtotalPaise = subtotalToPaise(subtotal);
        if (!isCouponEligible(subtotalPaise, coupon)) {
          return {
            success: false,
            message: coupon.maxOrderValue != null && subtotal > coupon.maxOrderValue
              ? `${coupon.code} is only valid up to ₹${coupon.maxOrderValue}.`
              : `Minimum order value for ${coupon.code} is ₹${coupon.minOrderValue}`,
          };
        }
        const authoritativeCoupon = PROMO_COUPONS.find((offer) => offer.code === coupon.code);
        if (!authoritativeCoupon || !isCouponEligible(subtotalPaise, authoritativeCoupon)) {
          return { success: false, message: "That coupon is not valid for this food subtotal." };
        }
        set({ appliedCoupon: authoritativeCoupon, couponNotice: null });
        return { success: true, message: `Coupon ${authoritativeCoupon.code} applied successfully!` };
      },

      removeCoupon: () => {
        set({ appliedCoupon: null, couponNotice: null });
      },

      setCustomerInfo: (info) => {
        set({
          customerInfo: {
            ...get().customerInfo,
            ...info,
            deliveryAddress: {
              ...get().customerInfo.deliveryAddress!,
              ...(info.deliveryAddress || {}),
            },
          },
        });
      },

      setSpecialInstructions: (notes) => {
        set({ specialInstructions: notes });
      },

      setCartDrawerOpen: (open) => {
        set({ isCartDrawerOpen: open });
      },

      getSubtotal: () => {
        const subtotalPaise = get().items.reduce((acc, curr) => acc + Math.round(curr.itemTotal * 100), 0);
        return subtotalPaise / 100;
      },

      getDeliveryFee: () => {
        if (get().orderType === "pickup") return 0;
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return 0;
        return deliveryChargePaise(subtotalToPaise(subtotal), get().orderType, STORE_CONFIG.freeDeliveryThreshold, STORE_CONFIG.standardDeliveryCharge) / 100;
      },

      getPackagingFee: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return 0;
        return 0;
      },

      getTax: () => {
        if (!TAX_POLICY.confirmed || TAX_POLICY.rateBasisPoints == null) return 0;
        const subtotalPaise = Math.round(get().getSubtotal() * 100);
        return Math.round(subtotalPaise * TAX_POLICY.rateBasisPoints / 10000) / 100;
      },

      getDiscount: () => {
        const coupon = get().appliedCoupon;
        if (!coupon) return 0;
        const subtotalPaise = subtotalToPaise(get().getSubtotal());
        return couponDiscountPaise(subtotalPaise, coupon) / 100;
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return 0;
        const deliveryFee = get().getDeliveryFee();
        const packagingFee = get().getPackagingFee();
        const tax = get().getTax();
        const discount = get().getDiscount();
        // Use paise for the final arithmetic so discounts and fees round consistently.
        const totalPaise = totalBeforeUnconfirmedTaxPaise(subtotalToPaise(subtotal), subtotalToPaise(deliveryFee + packagingFee + tax), subtotalToPaise(discount));
        return totalPaise / 100;
      },

      getItemCount: () => {
        return get().items.reduce((acc, curr) => acc + curr.quantity, 0);
      },
    }),
    {
      name: "cakeroven-cart-storage",
      version: 4,
      migrate: (persisted) => {
        if (!persisted || typeof persisted !== "object") return persisted as CartState;
        const state = persisted as CartState;
        const storedCoupon = state.appliedCoupon;
        const validCoupon = PROMO_COUPONS.find((coupon) => coupon.code === storedCoupon?.code) ?? null;
        return { ...state, orderType: STORE_CONFIG.pickupEnabled ? state.orderType : "delivery", appliedCoupon: validCoupon, deliveryTip: undefined, couponNotice: null, customerInfo: { name: "", phone: "", email: "", deliveryAddress: { street: "", flat: "", landmark: "", city: "", pincode: "" } } };
      },
      merge: (persisted, current) => {
        const stored = persisted as Partial<CartState>;
        return { ...current, ...stored, orderType: STORE_CONFIG.pickupEnabled ? stored.orderType ?? current.orderType : "delivery" };
      },
    }
  )
);
