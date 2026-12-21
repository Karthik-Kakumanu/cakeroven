"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useOrderStore } from "@/store/order-store";
import { useCartStore } from "@/store/cart-store";
import { OrderTracker } from "@/components/order/OrderTracker";
import { OrderHistoryCard } from "@/components/order/OrderHistoryCard";
import { MenuItem, Order, OrderReview } from "@/types/cafe";
import { useUserStore } from "@/store/user-store";
import { useMenuCatalog } from "@/store/menu-override-store";
import { Clock, ArrowRight } from "lucide-react";

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value !== "string") return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function mapRiderFields(row: Record<string, unknown>) {
  const lat = row.rider_latitude != null ? Number(row.rider_latitude) : NaN;
  const lng = row.rider_longitude != null ? Number(row.rider_longitude) : NaN;
  const isTerminal = ["delivered", "completed", "rejected", "cancelled"].includes(String(row.status || ""));
  const deliveryPartnerLocation =
    !isTerminal && Number.isFinite(lat) && Number.isFinite(lng)
      ? {
          latitude: lat,
          longitude: lng,
          accuracy: row.rider_accuracy != null ? Number(row.rider_accuracy) : undefined,
          updatedAt: row.rider_location_at ? String(row.rider_location_at) : undefined,
        }
      : undefined;

  const riderName = row.rider_name ? String(row.rider_name) : "";
  const deliveryPartner = riderName
    ? {
        name: riderName,
        phone: row.rider_phone ? String(row.rider_phone) : "",
        rating: 5,
        deliveriesCount: 0,
        vehicle: row.rider_vehicle_type ? String(row.rider_vehicle_type) : "Bike",
        vehicleNumber: row.rider_vehicle_number ? String(row.rider_vehicle_number) : "",
        avatar: "",
        distanceKm: 0,
        currentLat: Number.isFinite(lat) ? lat : 0,
        currentLng: Number.isFinite(lng) ? lng : 0,
      }
    : undefined;

  const reviewRating = row.review_rating != null ? Number(row.review_rating) : NaN;
  const review: OrderReview | undefined = Number.isFinite(reviewRating) && reviewRating > 0
    ? {
        rating: reviewRating,
        tags: parseJsonField<string[]>(row.review_tags, []),
        comment: row.review_comment ? String(row.review_comment) : undefined,
        createdAt: String(row.review_created_at || row.created_at || new Date().toISOString()),
      }
    : undefined;

  return { deliveryPartnerLocation, deliveryPartner, review };
}

export default function OrdersPage() {
  const { orders, activeTrackingId, setActiveTrackingId, replaceOrders } = useOrderStore();
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const menuItems = useMenuCatalog();
  const { addItem, setCartDrawerOpen } = useCartStore();
  const [liveOrders, setLiveOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { replaceOrders([]); setLiveOrders(null); return; }
    const controller = new AbortController();
    let loading = false;
    const loadHistory = async () => {
      if (loading || document.visibilityState !== "visible") return;
      loading = true;
      try {
        const response = await fetch("/api/customer/orders", { cache: "no-store", signal: controller.signal });
        if (!response.ok) return;
        const body = await response.json() as { orders?: Array<Record<string, unknown>> };
        const catalog = new Map(menuItems.map((item) => [item.id, item]));
        const mapped = (body.orders || []).map((row) => {
          const rawItems = parseJsonField<Array<Record<string, unknown>>>(row.items, []);
          const items = rawItems.map((item) => {
            const menuItem = catalog.get(String(item.menuItemId)) || ({ id: String(item.menuItemId || "unknown"), name: String(item.name || "Menu item"), slug: "", description: "", price: Number(item.unitPricePaise || 0) / 100, categoryId: "soups", dietary: null, image: "/images/products/temporary-placeholder.svg" } as MenuItem);
            const parsedSize = parseJsonField<Order["items"][number]["selectedSize"]>(item.selectedSize, undefined);
            const parsedCustomizations = parseJsonField<Order["items"][number]["selectedCustomizations"]>(item.selectedCustomizations, []);
            return { cartItemId: String(item.id || `${row.id}-${item.menuItemId}`), menuItem, quantity: Math.max(1, Number(item.quantity) || 1), selectedSize: parsedSize && typeof parsedSize === "object" ? parsedSize : undefined, selectedCustomizations: Array.isArray(parsedCustomizations) ? parsedCustomizations : [], specialInstructions: String(item.specialInstructions || ""), itemTotal: Number(item.itemTotalPaise || 0) / 100 };
          });
          const address = parseJsonField<Order["customer"]["deliveryAddress"]>(row.delivery_address, undefined);
          const { deliveryPartnerLocation, deliveryPartner, review } = mapRiderFields(row);
          return {
            id: String(row.id), orderNumber: String(row.order_number), createdAt: String(row.created_at), status: String(row.status) as Order["status"], orderType: String(row.order_type) as Order["orderType"],
            customer: { name: String(row.customer_name || ""), phone: String(row.customer_phone || ""), email: String(row.customer_email || ""), deliveryAddress: address },
            items, subtotal: Number(row.subtotal_paise || 0) / 100, deliveryFee: Number(row.delivery_fee_paise || 0) / 100, packagingFee: Number(row.packaging_fee_paise || 0) / 100, tax: Number(row.tax_paise || 0) / 100, discount: Number(row.discount_paise || 0) / 100, deliveryTip: Number(row.delivery_tip_paise || 0) / 100, couponCode: String(row.coupon_code || "") || undefined, total: Number(row.total_paise || 0) / 100, specialInstructions: String(row.special_instructions || ""), paymentMethod: String(row.payment_method) as Order["paymentMethod"], estimatedDeliveryTime: String(row.estimated_delivery_time || ""), rejectionReason: String(row.rejection_reason || "") || undefined,
            deliveryPartner,
            deliveryPartnerLocation,
            review,
          } as Order;
        });
        replaceOrders(mapped);
        setLiveOrders(null);
      } catch (error: unknown) {
        if ((error as { name?: string }).name !== "AbortError") console.warn("Account order history refresh failed", error);
      } finally {
        loading = false;
      }
    };
    void loadHistory();
    const timer = window.setInterval(() => void loadHistory(), 5000);
    const onVisibilityChange = () => { if (document.visibilityState === "visible") void loadHistory(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => { controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisibilityChange); };
  }, [isAuthenticated, menuItems, replaceOrders]);

  useEffect(() => {
    if (!orders.length) return;
    let cancelled = false;
    const controller = new AbortController();
    const refresh = async () => {
      const phone = orders[0]?.customer.phone.replace(/\D/g, "").slice(-10);
      if (!phone) return;
      try {
        const ids = orders.map((order) => order.id).join(",");
        const response = await fetch(`/api/orders?ids=${encodeURIComponent(ids)}&phone=${encodeURIComponent(phone)}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) return;
        const data = (await response.json()) as { orders?: Array<Record<string, unknown>> };
        const updates = new Map((data.orders || []).map((row) => [String(row.id), row]));
        if (!cancelled && updates.size) {
          setLiveOrders(orders.map((order) => {
            const update = updates.get(order.id);
            if (!update) return order;
            const { deliveryPartnerLocation, deliveryPartner, review } = mapRiderFields(update);
            return {
              ...order,
              status: String(update.status) as Order["status"],
              rejectionReason: update.rejection_reason ? String(update.rejection_reason) : undefined,
              estimatedDeliveryTime: update.estimated_delivery_time ? String(update.estimated_delivery_time) : order.estimatedDeliveryTime,
              deliveryPartnerLocation: deliveryPartnerLocation ?? order.deliveryPartnerLocation,
              deliveryPartner: deliveryPartner ?? order.deliveryPartner,
              review: review ?? order.review,
            };
          }));
        }
      } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; /* Keep the locally saved order visible if the refresh is temporarily unavailable. */ }
    };
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 4000);
    const onVisibilityChange = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => { cancelled = true; controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisibilityChange); };
  }, [orders]);

  const visibleOrders = liveOrders ?? orders;

  const activeOrder = visibleOrders.find((o) => o.id === activeTrackingId) || visibleOrders[0];

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      addItem(
        item.menuItem,
        item.quantity,
        item.selectedSize,
        item.selectedCustomizations,
        item.specialInstructions
      );
    });
    setCartDrawerOpen(true);
  };

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-4 px-3 py-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:space-y-6 sm:px-6 sm:py-6 sm:pb-8 lg:px-8">
      <div className="min-w-0 space-y-1">
        <h1 className="font-serif text-xl font-bold leading-tight text-[#2B1D14] sm:text-3xl">
          Live Kitchen Tracking &amp; History
        </h1>
        <p className="text-sm leading-6 text-[#7A5E38]">
          Follow live kitchen updates from Cake Roven. Rider GPS appears after the assigned delivery partner starts the delivery.
        </p>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-[#E8DCB8] bg-white p-5 text-center shadow-subtle sm:rounded-3xl sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-[#D4C29A] bg-[#F5EFE6] text-[#9A7B4F] sm:h-20 sm:w-20">
            <Clock className="h-8 w-8 sm:h-9 sm:w-9" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold text-[#2B1D14]">
              No Orders Placed Yet
            </h3>
            <p className="mx-auto max-w-sm text-sm leading-6 text-[#7A5E38]">
              Place your first order to experience our four-step live order tracker.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#DD6B20] px-6 py-3 text-sm font-bold text-white shadow-caramel transition-colors hover:bg-[#C05621]"
          >
            <span>Browse Food Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
          {/* Active Order Live Tracker */}
          <div className="order-2 min-w-0 lg:order-1 lg:col-span-7">
            {activeOrder ? (
              <OrderTracker
                order={activeOrder}
                onReorder={handleReorder}
                onReviewSaved={(orderId, review) => {
                  setLiveOrders((prev) =>
                    prev ? prev.map((o) => (o.id === orderId ? { ...o, review } : o)) : prev,
                  );
                }}
              />
            ) : (
              <div className="p-8 text-center text-xs text-[#7A5E38] bg-white rounded-3xl border border-[#E8DCB8]">
                Select an order from the right to inspect its live status.
              </div>
            )}
          </div>

          {/* Order History Column */}
          <div className="order-1 min-w-0 space-y-3 lg:order-2 lg:col-span-5">
            <div className="flex flex-wrap items-end justify-between gap-1.5">
              <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
                Order History ({visibleOrders.length})
              </h3>
              <span className="text-xs text-[#9A7B4F]">Tap an order for full tracking</span>
            </div>

            <div className="space-y-2.5 lg:max-h-[750px] lg:overflow-y-auto lg:pr-1">
              {visibleOrders.map((ord) => (
                <OrderHistoryCard
                  key={ord.id}
                  order={ord}
                  isSelected={activeOrder?.id === ord.id}
                  onSelect={(o) => setActiveTrackingId(o.id)}
                  onReorder={handleReorder}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
