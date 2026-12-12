"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Order, OrderStatus } from "@/types/cafe";
import { useOrderStore } from "@/store/order-store";
import { useCartStore } from "@/store/cart-store";
import { formatINR, formatDate } from "@/lib/utils";
import { VegBadge } from "@/components/common/VegBadge";
import { ReviewModal } from "@/components/modal/ReviewModal";
import { STORE_CONFIG, STORE_DIRECTIONS_URL } from "@/store/store-config";
import { CallPartnerModal } from "@/components/modal/CallPartnerModal";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ChefHat,
  Bike,
  RotateCcw,
  XCircle,
  Phone,
  MapPin,
  FastForward,
  Receipt,
  Sparkles,
  Star,
  ShieldCheck,
  Heart,
  MessageSquare,
  Navigation,
} from "lucide-react";

interface OrderTrackerProps {
  order: Order;
  onReorder?: (order: Order) => void;
}

const STAGES: { key: OrderStatus; label: string; icon: React.ElementType; desc: string }[] = [
  {
    key: "placed",
    label: "Order Placed",
    icon: Clock,
    desc: "Order sent to Cake Roven kitchen",
  },
  {
    key: "accepted",
    label: "Order Accepted",
    icon: CheckCircle2,
    desc: "Kitchen verified and scheduled your dishes",
  },
  {
    key: "preparing",
    label: "Preparing Fresh",
    icon: ChefHat,
    desc: "Our barista and chefs are handcrafting your order",
  },
  {
    key: "ready",
    label: "Ready for Pickup",
    icon: Bike,
    desc: "The kitchen has marked this order ready",
  },
  { key: "assigned", label: "Delivery Partner Assigned", icon: Bike, desc: "Assignment recorded in this browser demo" },
  { key: "picked-up", label: "Picked Up", icon: Bike, desc: "Package pickup recorded in this demo" },
  { key: "out-for-delivery", label: "Out for Delivery", icon: Navigation, desc: "Delivery status updated in this demo" },
  { key: "delivered", label: "Delivered", icon: CheckCircle2, desc: "Delivery completed in this demo" },
  {
    key: "completed",
    label: "Delivered & Enjoyed",
    icon: Sparkles,
    desc: "Order completed. Bon appétit!",
  },
];

const STAGE_ORDER: OrderStatus[] = [
  "placed",
  "accepted",
  "preparing",
  "ready",
  "assigned",
  "picked-up",
  "out-for-delivery",
  "delivered",
  "completed",
];

export function OrderTracker({ order, onReorder }: OrderTrackerProps) {
  const { updateOrderStatus } = useOrderStore();
  const { addItem, setCartDrawerOpen } = useCartStore();

  const [showReviewModal, setShowReviewModal] = useState(false);

  const isTerminal = order.status === "rejected" || order.status === "cancelled";
  const currentIndex = STAGE_ORDER.indexOf(order.status === "delivery-issue" ? "out-for-delivery" : order.status);
  const isDeliveryIssue = order.status === "delivery-issue";
  const isCompleted = order.status === "completed" || order.status === "delivered";

  // Fast forward simulator helper for demo
  const handleFastForward = () => {
    if (isTerminal || isCompleted || isDeliveryIssue || currentIndex < 0 || currentIndex >= STAGE_ORDER.length - 1) return;
    let nextStatus = STAGE_ORDER[currentIndex + 1];
    if (order.orderType === "pickup" && nextStatus === "assigned") nextStatus = "completed";
    updateOrderStatus(order.id, nextStatus);
  };

  const handleReorder = () => {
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
    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DCB8] shadow-warm space-y-6">
      {/* Order Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E8DCB8]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-xl font-bold text-[#2B1D14]">
              Order #{order.orderNumber}
            </h3>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                order.status === "completed"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : order.status === "rejected" || order.status === "cancelled"
                  ? "bg-rose-50 text-rose-800 border-rose-300"
                  : "bg-amber-50 text-amber-800 border-amber-300"
              }`}
            >
              {order.status === "ready" ? "Ready" : order.status.replaceAll("-", " ")}
            </span>
          </div>
          <span className="text-xs text-[#7A5E38] mt-0.5 block">
            Placed on {formatDate(order.createdAt)} • {order.orderType === "delivery" ? "Doorstep Delivery" : "Café Pickup"}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Fast-forward simulation pill */}
          <button
            onClick={handleFastForward}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F5EFE6] text-[#DD6B20] text-xs font-bold border border-[#E8DCB8] hover:border-[#B89B6C] transition-all shadow-xs active:scale-95"
            title="Fast-forward order status for demo"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>Simulate Next Stage</span>
          </button>

          <button
            onClick={handleReorder}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2B1D14] hover:bg-[#3D2A17] text-white text-xs font-bold transition-all shadow-xs active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reorder</span>
          </button>
        </div>
      </div>

      {isTerminal ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4"><p className="text-xs font-bold text-rose-900">Order {order.status === "cancelled" ? "cancelled" : "rejected"}</p><p className="mt-1 text-[10px] leading-5 text-rose-800">{order.rejectionReason || "This order will not be prepared. Please contact Cake Roven if you need help."}</p></div> : <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DCB8] bg-[#FFF8F9] p-4"><div><p className="text-xs font-semibold text-[#563a35]">Order status: {order.status.replaceAll("-", " ")}</p><p className="mt-1 text-[10px] text-[#846b65]">Status refreshes automatically from the Cake Roven kitchen.</p></div><a href={STORE_DIRECTIONS_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#ead3d6] bg-white px-3 text-[10px] font-semibold text-[#783C2D]"><MapPin className="h-3.5 w-3.5" />Directions to {STORE_CONFIG.storeName}</a></div>}
      {/* Rate Order Card (for completed orders) */}
      {isCompleted && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300/80 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <strong className="text-xs font-bold text-[#2B1D14] flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>
                {order.review ? "You Rated this Order" : "How was your food?"}
              </span>
            </strong>
            <p className="text-[11px] text-[#7A5E38]">
              {order.review
                ? `Rated ${order.review.rating} Stars: "${order.review.tags.join(", ")}"`
                : "Help our barista & kitchen maintain 5-star quality standards."}
            </p>
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="px-3.5 py-1.5 bg-[#2B1D14] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#3D2A17] active:scale-95 transition-all"
          >
            {order.review ? "Update Review" : "Rate Food"}
          </button>
        </div>
      )}

      {/* Progress Timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-[#2B1D14]">
          <span>Order Progress · Browser Demo</span>
          <span className="text-[#783C2D] flex items-center gap-1 text-[10px]">
            <Clock className="w-3.5 h-3.5" />
            {order.estimatedDeliveryTime === "Pending store confirmation" || order.estimatedDeliveryTime === "Pickup time pending" ? "Arrival estimate unavailable" : `Demo estimate: ${order.estimatedDeliveryTime}`}
          </span>
        </div>

        {/* Stepper Steps */}
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E8DCB8]">
          {STAGES.map((stage, idx) => {
            const isPast = currentIndex > idx;
            const isCurrent = currentIndex === idx;
            const Icon = stage.icon;

            return (
              <div key={stage.key} className="relative flex items-start gap-4">
                <div
                  className={`absolute -left-6 sm:-left-8 w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                    isPast
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                      : isCurrent
                      ? "bg-[#DD6B20] border-[#DD6B20] text-white animate-pulse shadow-caramel scale-110"
                      : "bg-white border-[#D4C29A] text-stone-300"
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                </div>

                <div>
                  <h5
                    className={`text-xs sm:text-sm font-bold ${
                      isCurrent
                        ? "text-[#DD6B20]"
                        : isPast
                        ? "text-[#2B1D14]"
                        : "text-stone-400"
                    }`}
                  >
                    {stage.label}
                  </h5>
                  <p
                    className={`text-[11px] sm:text-xs mt-0.5 ${
                      isCurrent
                        ? "text-[#5C4326]"
                        : isPast
                        ? "text-[#7A5E38]"
                        : "text-stone-400"
                    }`}
                  >
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Customer & Address Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8DCB8] text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#2B1D14]">
            <Phone className="w-3.5 h-3.5 text-[#DD6B20]" />
            <span>Customer Contact</span>
          </div>
          <p className="text-[#5C4326] font-semibold">{order.customer.name}</p>
          <p className="text-[#7A5E38]">{order.customer.phone}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8DCB8] text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#2B1D14]">
            <MapPin className="w-3.5 h-3.5 text-[#DD6B20]" />
            <span>
              {order.orderType === "delivery" ? "Delivery Address" : "Pickup Location"}
            </span>
          </div>
          {order.orderType === "delivery" && order.customer.deliveryAddress ? (
            <p className="text-[#7A5E38] line-clamp-2">
              {order.customer.deliveryAddress.flat}, {order.customer.deliveryAddress.street},{" "}
              {order.customer.deliveryAddress.city}
            </p>
          ) : (
            <p className="text-[#7A5E38]">
              {STORE_CONFIG.address}
            </p>
          )}
        </div>
      </div>

      {/* Itemized Order List */}
      <div className="space-y-3 pt-3 border-t border-[#E8DCB8]">
        <h4 className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
          <Receipt className="w-3.5 h-3.5 text-[#DD6B20]" />
          <span>Items Ordered ({order.items.length})</span>
        </h4>

        <div className="space-y-2">
          {order.items.map((item) => (
            <div
              key={item.cartItemId}
              className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#FAF7F2] border border-[#E8DCB8]/60"
            >
              <div className="flex items-center gap-2 truncate">
                <VegBadge type={item.menuItem.dietary} />
                <span className="font-bold text-[#2B1D14] truncate">
                  {item.quantity}x {item.menuItem.name}
                </span>
                {item.selectedSize && (
                  <span className="text-[10px] text-[#7A5E38] bg-white px-1.5 py-0.5 rounded border border-[#E8DCB8]">
                    {item.selectedSize.name}
                  </span>
                )}
              </div>
              <span className="font-extrabold text-[#2B1D14] shrink-0 ml-2">
                {formatINR(item.itemTotal)}
              </span>
            </div>
          ))}
        </div>

        {/* Bill Breakdown in Order Summary */}
        <div className="pt-2 text-xs space-y-1 text-[#7A5E38]">
          <div className="flex justify-between">
            <span>Item Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="text-[10px] leading-4 text-[#806c63]">Tax treatment is unconfirmed. Applicable taxes are not included in this demo total.</div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Coupon Savings ({order.couponCode})</span>
              <span>-{formatINR(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-sm text-[#2B1D14] pt-2 border-t border-[#E8DCB8]">
            <span>Demo total · payment not processed</span>
            <span className="font-serif text-base text-[#DD6B20]">
              {formatINR(order.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showReviewModal && (
        <ReviewModal order={order} onClose={() => setShowReviewModal(false)} />
      )}
    </div>
  );
}
