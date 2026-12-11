"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useOrderStore } from "@/store/order-store";
import { useCartStore } from "@/store/cart-store";
import { OrderTracker } from "@/components/order/OrderTracker";
import { OrderHistoryCard } from "@/components/order/OrderHistoryCard";
import { Order } from "@/types/cafe";
import { Clock, ShoppingBag, ArrowRight } from "lucide-react";

export default function OrdersPage() {
  const { orders, activeTrackingId, setActiveTrackingId } = useOrderStore();
  const { addItem, setCartDrawerOpen } = useCartStore();

  const activeOrder = orders.find((o) => o.id === activeTrackingId) || orders[0];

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
          Follow status updates saved in this browser demo. Live kitchen synchronization and driver tracking are not connected.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E8DCB8] shadow-subtle space-y-4">
          <div className="w-20 h-20 rounded-full bg-[#F5EFE6] border-2 border-dashed border-[#D4C29A] flex items-center justify-center text-[#9A7B4F] mx-auto">
            <Clock className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold text-[#2B1D14]">
              No Orders Placed Yet
            </h3>
            <p className="text-xs text-[#7A5E38] max-w-sm mx-auto">
              Place your first order to experience our 5-stage live kitchen tracker and delivery status.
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
                Order History ({orders.length})
              </h3>
              <span className="text-[11px] text-[#9A7B4F]">Click to view details</span>
            </div>

            <div className="space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
              {orders.map((ord) => (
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
