"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useOrderStore } from "@/store/order-store";
import { useCartStore } from "@/store/cart-store";
import { OrderTracker } from "@/components/order/OrderTracker";
import { OrderHistoryCard } from "@/components/order/OrderHistoryCard";
import { MenuItem, Order } from "@/types/cafe";
import { useUserStore } from "@/store/user-store";
import { useMenuCatalog } from "@/store/menu-override-store";
import { Clock, ShoppingBag, ArrowRight } from "lucide-react";

export default function OrdersPage() {
  const { orders, activeTrackingId, setActiveTrackingId, replaceOrders } = useOrderStore();
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const menuItems = useMenuCatalog();
  const { addItem, setCartDrawerOpen } = useCartStore();
  const [liveOrders, setLiveOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { replaceOrders([]); return; }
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
          const rawItems = typeof row.items === "string" ? JSON.parse(row.items) as Array<Record<string, unknown>> : Array.isArray(row.items) ? row.items as Array<Record<string, unknown>> : [];
          const items = rawItems.map((item) => {
            const menuItem = catalog.get(String(item.menuItemId)) || ({ id: String(item.menuItemId || "unknown"), name: String(item.name || "Menu item"), slug: "", description: "", price: Number(item.unitPricePaise || 0) / 100, categoryId: "soups", dietary: null, image: "/images/products/temporary-placeholder.svg" } as MenuItem);
            return { cartItemId: String(item.id || `${row.id}-${item.menuItemId}`), menuItem, quantity: Math.max(1, Number(item.quantity) || 1), selectedCustomizations: [], specialInstructions: String(item.specialInstructions || ""), itemTotal: Number(item.itemTotalPaise || 0) / 100 };
          });
          const address = typeof row.delivery_address === "string" ? JSON.parse(row.delivery_address) : row.delivery_address;
          return {
            id: String(row.id), orderNumber: String(row.order_number), createdAt: String(row.created_at), status: String(row.status) as Order["status"], orderType: String(row.order_type) as Order["orderType"],
            customer: { name: String(row.customer_name || ""), phone: String(row.customer_phone || ""), email: String(row.customer_email || ""), deliveryAddress: address as Order["customer"]["deliveryAddress"] },
            items, subtotal: Number(row.subtotal_paise || 0) / 100, deliveryFee: Number(row.delivery_fee_paise || 0) / 100, packagingFee: Number(row.packaging_fee_paise || 0) / 100, tax: Number(row.tax_paise || 0) / 100, discount: Number(row.discount_paise || 0) / 100, deliveryTip: Number(row.delivery_tip_paise || 0) / 100, couponCode: String(row.coupon_code || "") || undefined, total: Number(row.total_paise || 0) / 100, specialInstructions: String(row.special_instructions || ""), paymentMethod: String(row.payment_method) as Order["paymentMethod"], estimatedDeliveryTime: String(row.estimated_delivery_time || ""), rejectionReason: String(row.rejection_reason || "") || undefined,
            deliveryPartner: row.rider_latitude != null && row.rider_longitude != null ? { id: "assigned", name: "Delivery partner", phone: "", vehicleType: "bike", vehicleNumber: "", isAvailable: true, lastLocation: { latitude: Number(row.rider_latitude), longitude: Number(row.rider_longitude), accuracy: row.rider_accuracy != null ? Number(row.rider_accuracy) : undefined, updatedAt: String(row.rider_location_at || "") } } : undefined,
          } as Order;
        });
        replaceOrders(mapped);
      } catch (error: unknown) {
        if ((error as { name?: string }).name !== "AbortError") console.warn("Account order history refresh failed", error);
      } finally {
        loading = false;
      }
    };
    void loadHistory();
    const timer = window.setInterval(() => void loadHistory(), 10000);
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
        const data = (await response.json()) as { orders?: Array<{ id: string; status: Order["status"]; rejection_reason?: string | null; estimated_delivery_time?: string | null; rider_latitude?: number | string | null; rider_longitude?: number | string | null; rider_accuracy?: number | string | null; rider_location_at?: string | null }> };
        const updates = new Map((data.orders || []).map((row) => [row.id, row]));
        if (!cancelled && updates.size) setLiveOrders(orders.map((order) => {
          const update = updates.get(order.id);
          return update ? { ...order, status: update.status, rejectionReason: update.rejection_reason || undefined, estimatedDeliveryTime: update.estimated_delivery_time || order.estimatedDeliveryTime, deliveryPartnerLocation: ["delivered", "completed", "rejected", "cancelled"].includes(update.status) ? undefined : update.rider_latitude != null && update.rider_longitude != null ? { latitude: Number(update.rider_latitude), longitude: Number(update.rider_longitude), accuracy: update.rider_accuracy != null ? Number(update.rider_accuracy) : undefined, updatedAt: update.rider_location_at || undefined } : order.deliveryPartnerLocation } : order;
        }));
      } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; /* Keep the locally saved order visible if the refresh is temporarily unavailable. */ }
    };
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 5000);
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B1D14]">
          Live Kitchen Tracking &amp; History
        </h1>
        <p className="text-xs sm:text-sm text-[#7A5E38]">
          Follow live kitchen updates from Cake Roven. Rider GPS appears after the assigned delivery partner starts the delivery.
        </p>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E8DCB8] shadow-subtle space-y-4">
          <div className="w-20 h-20 rounded-full bg-[#F5EFE6] border-2 border-dashed border-[#D4C29A] flex items-center justify-center text-[#9A7B4F] mx-auto">
            <Clock className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold text-[#2B1D14]">
              No Orders Placed Yet
            </h3>
            <p className="text-xs text-[#7A5E38] max-w-sm mx-auto">
              Place your first order to experience our four-step live order tracker.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-[#DD6B20] hover:bg-[#C05621] text-white px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-caramel transition-all active:scale-95"
          >
            <span>Browse Food Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Order Live Tracker */}
          <div className="lg:col-span-7">
            {activeOrder ? (
              <OrderTracker order={activeOrder} onReorder={handleReorder} />
            ) : (
              <div className="p-8 text-center text-xs text-[#7A5E38] bg-white rounded-3xl border border-[#E8DCB8]">
                Select an order from the right to inspect its live status.
              </div>
            )}
          </div>

          {/* Order History Column */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
                Order History ({visibleOrders.length})
              </h3>
              <span className="text-[11px] text-[#9A7B4F]">Click to view details</span>
            </div>

            <div className="space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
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
