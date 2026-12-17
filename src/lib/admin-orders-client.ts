import type { Order, OrderStatus } from "@/types/cafe";

function parseDatabaseJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value !== "string") return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function mapAdminDatabaseOrder(row: Record<string, unknown>): Order {
  const rawItems = parseDatabaseJson<Array<Record<string, unknown>>>(row.items, []);
  const deliveryAddress = parseDatabaseJson<Order["customer"]["deliveryAddress"] | undefined>(
    row.delivery_address,
    undefined,
  );
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    createdAt: String(row.created_at),
    status: String(row.status) as OrderStatus,
    orderType: String(row.order_type) as Order["orderType"],
    customer: {
      name: String(row.customer_name || "Customer"),
      phone: String(row.customer_phone || ""),
      email: row.customer_email ? String(row.customer_email) : undefined,
      deliveryAddress,
    },
    items: rawItems.map((item) => {
      const parsedSize = parseDatabaseJson<Order["items"][number]["selectedSize"]>(item.selectedSize, undefined);
      const parsedCustomizations = parseDatabaseJson<Order["items"][number]["selectedCustomizations"]>(
        item.selectedCustomizations,
        [],
      );
      return {
        cartItemId: String(item.id),
        quantity: Number(item.quantity),
        itemTotal: Number(item.itemTotalPaise || 0) / 100,
        menuItem: {
          id: String(item.menuItemId),
          name: String(item.name),
          price: Number(item.unitPricePaise || 0) / 100,
          image: "/images/products/temporary-placeholder.svg",
          description: "",
          slug: String(item.menuItemId),
          categoryId: "cakes",
          dietary: null,
          customizationGroups: [],
        } as never,
        selectedCustomizations: Array.isArray(parsedCustomizations) ? parsedCustomizations : [],
        selectedSize: parsedSize && typeof parsedSize === "object" ? parsedSize : undefined,
        specialInstructions: item.specialInstructions ? String(item.specialInstructions) : undefined,
      };
    }),
    subtotal: Number(row.subtotal_paise || 0) / 100,
    deliveryFee: Number(row.delivery_fee_paise || 0) / 100,
    packagingFee: Number(row.packaging_fee_paise || 0) / 100,
    tax: Number(row.tax_paise || 0) / 100,
    discount: Number(row.discount_paise || 0) / 100,
    deliveryTip: Number(row.delivery_tip_paise || 0) / 100,
    couponCode: row.coupon_code ? String(row.coupon_code) : undefined,
    total: Number(row.total_paise || 0) / 100,
    specialInstructions: row.special_instructions ? String(row.special_instructions) : undefined,
    paymentMethod: String(row.payment_method) as Order["paymentMethod"],
    estimatedDeliveryTime: String(row.estimated_delivery_time || "Pending"),
    rejectionReason: row.rejection_reason ? String(row.rejection_reason) : undefined,
    deliveryPartnerLocation:
      row.rider_latitude != null && row.rider_longitude != null
        ? {
            latitude: Number(row.rider_latitude),
            longitude: Number(row.rider_longitude),
            accuracy: row.rider_accuracy != null ? Number(row.rider_accuracy) : undefined,
            updatedAt: row.rider_location_at ? String(row.rider_location_at) : undefined,
          }
        : undefined,
  };
}
