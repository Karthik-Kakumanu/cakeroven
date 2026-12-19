"use client";

import { useState } from "react";
import { Bike, CheckCircle2, Clock, MapPin, Phone, Receipt, RotateCcw, Star, XCircle } from "lucide-react";
import { Order, OrderReview, OrderStatus } from "@/types/cafe";
import { useCartStore } from "@/store/cart-store";
import { ReviewModal } from "@/components/modal/ReviewModal";
import { formatDate, formatINR } from "@/lib/utils";
import { STORE_CONFIG, STORE_DIRECTIONS_URL } from "@/store/store-config";
import { LiveRiderMap } from "@/components/maps/LiveRiderMap";

const stage = (status: OrderStatus): OrderStatus =>
  status === "placed"
    ? "placed"
    : ["accepted", "preparing", "ready"].includes(status)
    ? "accepted"
    : ["assigned", "picked-up", "out-for-delivery", "delivery-issue"].includes(status)
    ? "assigned"
    : "delivered";

const stages = [
  { key: "placed", label: "Placed", desc: "Order received by Cake Roven", icon: Clock },
  { key: "accepted", label: "Accepted", desc: "Kitchen accepted your order", icon: CheckCircle2 },
  { key: "assigned", label: "Assigned", desc: "Delivery partner assigned", icon: Bike },
  { key: "delivered", label: "Delivered", desc: "Order delivered to you", icon: CheckCircle2 },
] as const;

export function OrderTracker({
  order,
  onReorder,
  onReviewSaved,
}: {
  order: Order;
  onReorder?: (order: Order) => void;
  onReviewSaved?: (orderId: string, review: OrderReview) => void;
}) {
  const { addItem, setCartDrawerOpen } = useCartStore();
  const [showReview, setShowReview] = useState(false);
  const terminal = order.status === "rejected" || order.status === "cancelled";
  const done = order.status === "delivered" || order.status === "completed";
  const currentStage = stage(order.status);
  const current = stages.findIndex((item) => item.key === currentStage);
  const activeDelivery =
    order.orderType === "delivery" &&
    ["assigned", "picked-up", "out-for-delivery", "delivery-issue"].includes(order.status);

  const reorder = () => {
    order.items.forEach((item) =>
      addItem(item.menuItem, item.quantity, item.selectedSize, item.selectedCustomizations, item.specialInstructions),
    );
    setCartDrawerOpen(true);
    onReorder?.(order);
  };

  return (
    <article className="min-w-0 space-y-4 rounded-2xl border border-[#E8DCB8] bg-white p-4 shadow-warm sm:space-y-6 sm:rounded-3xl sm:p-7">
      <header className="flex flex-col gap-3 border-b border-[#E8DCB8] pb-4 sm:flex-row sm:items-start sm:justify-between sm:pb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words font-serif text-lg font-bold text-[#2B1D14] sm:text-xl">
              Order #{order.orderNumber}
            </h3>
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold uppercase text-amber-800">
              {order.status.replaceAll("-", " ")}
            </span>
          </div>
          <p className="mt-1 text-sm leading-5 text-[#7A5E38]">
            Placed on {formatDate(order.createdAt)} ·{" "}
            {order.orderType === "delivery" ? "Doorstep delivery" : "Café pickup"}
          </p>
        </div>
        <button
          type="button"
          onClick={reorder}
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#2B1D14] px-3.5 text-sm font-bold text-white sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reorder
        </button>
      </header>

      {terminal ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-rose-900">
            <XCircle className="h-4 w-4 shrink-0" />
            Order {order.status}
          </p>
          <p className="mt-1 break-words text-sm leading-5 text-rose-800">
            {order.rejectionReason || "This order will not be prepared."}
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E8DCB8] bg-[#FFF8F9] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#563a35]">Order progress</p>
              <p className="mt-1 text-sm leading-5 text-[#846b65]">
                {order.estimatedDeliveryTime && !order.estimatedDeliveryTime.includes("pending")
                  ? `Estimated time: ${order.estimatedDeliveryTime}`
                  : "Your kitchen is preparing the order."}
              </p>
            </div>
            <a
              href={STORE_DIRECTIONS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#ead3d6] bg-white px-3 text-sm font-semibold text-[#783C2D] sm:w-auto"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Store directions
            </a>
          </div>

          <ol className="relative space-y-6 pl-8 before:absolute before:bottom-2 before:left-3 before:top-2 before:w-0.5 before:bg-[#E8DCB8]">
            {stages.map((item, index) => {
              const Icon = item.icon;
              const active = index === current;
              const past = index < current;
              return (
                <li key={item.key} className="relative">
                  <span
                    className={`absolute -left-8 grid h-6 w-6 place-items-center rounded-full border-2 ${
                      past
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : active
                        ? "border-[#DD6B20] bg-[#DD6B20] text-white"
                        : "border-[#D4C29A] bg-white text-stone-300"
                    }`}
                  >
                    <Icon className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <h4 className={`text-sm font-bold ${active ? "text-[#DD6B20]" : past ? "text-[#2B1D14]" : "text-stone-400"}`}>
                    {item.label}
                  </h4>
                  <p className="mt-0.5 text-sm leading-5 text-[#7A5E38]">{item.desc}</p>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-[#E8DCB8] bg-[#FAF7F2] p-3.5 text-sm">
          <p className="flex items-center gap-1.5 font-bold text-[#2B1D14]">
            <Phone className="h-4 w-4 shrink-0 text-[#DD6B20]" />
            Customer
          </p>
          <p className="mt-1 break-words font-semibold text-[#5C4326]">{order.customer.name}</p>
          <p className="break-all text-[#7A5E38]">{order.customer.phone}</p>
        </div>
        <div className="min-w-0 rounded-2xl border border-[#E8DCB8] bg-[#FAF7F2] p-3.5 text-sm">
          <p className="flex items-center gap-1.5 font-bold text-[#2B1D14]">
            <MapPin className="h-4 w-4 shrink-0 text-[#DD6B20]" />
            {order.orderType === "delivery" ? "Delivery address" : "Pickup location"}
          </p>
          <p className="mt-1 break-words leading-5 text-[#7A5E38]">
            {order.customer.deliveryAddress
              ? `${order.customer.deliveryAddress.flat}, ${order.customer.deliveryAddress.street}, ${order.customer.deliveryAddress.city}`
              : STORE_CONFIG.address}
          </p>
        </div>
      </div>

      {activeDelivery && order.deliveryPartner?.name && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#ead3d6] bg-[#FFF8F9] px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#D54F62] text-white">
              <Bike className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="break-words font-bold text-[#492a25]">{order.deliveryPartner.name}</p>
              <p className="break-words text-sm text-[#7A5E38]">
                {order.deliveryPartner.vehicle}
                {order.deliveryPartner.vehicleNumber ? ` · ${order.deliveryPartner.vehicleNumber}` : ""}
              </p>
            </div>
          </div>
          {order.deliveryPartner.phone && (
            <a
              href={`tel:${order.deliveryPartner.phone}`}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[#ead3d6] bg-white px-3 text-sm font-bold text-[#783C2D] sm:w-auto"
            >
              <Phone className="h-4 w-4 text-[#D54F62]" aria-hidden="true" />
              Call rider
            </a>
          )}
        </div>
      )}

      {activeDelivery && (
        <LiveRiderMap
          rider={order.deliveryPartnerLocation}
          destination={
            order.customer.deliveryAddress
              ? {
                  latitude: order.customer.deliveryAddress.latitude,
                  longitude: order.customer.deliveryAddress.longitude,
                }
              : undefined
          }
        />
      )}

      <section className="min-w-0 space-y-3 border-t border-[#E8DCB8] pt-3">
        <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-[#2B1D14]">
          <Receipt className="h-4 w-4 text-[#DD6B20]" aria-hidden="true" />
          Items ordered ({order.items.length})
        </h4>
        {order.items.map((item) => (
          <div
            key={item.cartItemId}
            className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-[#E8DCB8]/60 bg-[#FAF7F2] p-3 text-sm"
          >
            <span className="min-w-0 flex-1 break-words font-bold text-[#2B1D14]">
              {item.quantity}x {item.menuItem.name}
            </span>
            <span className="shrink-0 font-extrabold text-[#2B1D14]">{formatINR(item.itemTotal)}</span>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-[#E8DCB8] pt-2 text-base font-bold text-[#2B1D14]">
          <span>Total</span>
          <span className="shrink-0">{formatINR(order.total)}</span>
        </div>
      </section>

      {done && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <Star className="h-4 w-4 shrink-0 fill-amber-500 text-amber-500" aria-hidden="true" />
              {order.review ? `You rated this order ${order.review.rating}★` : "How was your food?"}
            </p>
            {order.review?.comment && (
              <p className="mt-1 line-clamp-2 break-words text-sm text-[#7A5E38]">
                “{order.review.comment}”
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowReview(true)}
            className="min-h-11 w-full rounded-xl bg-[#2B1D14] px-3.5 text-sm font-bold text-white sm:w-auto"
          >
            {order.review ? "Update review" : "Rate food"}
          </button>
        </div>
      )}

      {showReview && (
        <ReviewModal
          order={order}
          onClose={() => setShowReview(false)}
          onSubmitted={(review) => onReviewSaved?.(order.id, review)}
        />
      )}
    </article>
  );
}
