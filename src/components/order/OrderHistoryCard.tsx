"use client";

import React from "react";
import { Order } from "@/types/cafe";
import { formatINR, formatDate } from "@/lib/utils";
import { ChevronRight, RotateCcw } from "lucide-react";

interface OrderHistoryCardProps {
  order: Order;
  isSelected: boolean;
  onSelect: (order: Order) => void;
  onReorder: (order: Order) => void;
}

export function OrderHistoryCard({
  order,
  isSelected,
  onSelect,
  onReorder,
}: OrderHistoryCardProps) {
  return (
    <article
      className={`min-w-0 overflow-hidden rounded-2xl border transition-colors ${
        isSelected
          ? "border-[#DD6B20] bg-[#FEEBC8]/30 shadow-sm"
          : "border-[#E8DCB8] bg-white shadow-subtle hover:border-[#B89B6C] hover:shadow-warm"
      }`}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(order)}
        className="block min-h-11 w-full min-w-0 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DD6B20] sm:p-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-serif text-sm font-bold text-[#2B1D14]">
              #{order.orderNumber}
            </span>
            <time className="text-xs font-medium text-[#7A5E38]">
              {formatDate(order.createdAt)}
            </time>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
              order.status === "completed" || order.status === "delivered"
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : order.status === "rejected" || order.status === "cancelled"
                ? "border-rose-300 bg-rose-50 text-rose-800"
                : "border-amber-300 bg-amber-50 text-amber-800"
            }`}
          >
            {order.status.replaceAll("-", " ")}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 break-words text-sm leading-5 text-[#5C4326]">
          {order.items.map((item) => `${item.quantity}x ${item.menuItem.name}`).join(", ")}
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[#F5EFE6] pt-2">
          <div className="flex items-center gap-1.5 text-sm">
            <span className="font-extrabold text-[#2B1D14]">
              {formatINR(order.total)}
            </span>
            <span className="text-xs text-[#9A7B4F]">
              · {order.orderType === "delivery" ? "Delivery" : "Pickup"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7B4F]">
            Track order
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </button>

      <div className="flex justify-end border-t border-[#F5EFE6] px-3 py-2 sm:px-4">
        <button
          type="button"
          onClick={() => onReorder(order)}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#E8DCB8] bg-[#FAF7F2] px-3 text-xs font-bold text-[#DD6B20] transition-colors hover:border-[#DD6B20] hover:text-[#C05621] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DD6B20]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reorder
        </button>
      </div>
    </article>
  );
}
