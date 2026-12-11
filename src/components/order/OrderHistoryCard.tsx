"use client";

import React from "react";
import { Order } from "@/types/cafe";
import { formatINR, formatDate } from "@/lib/utils";
import { VegBadge } from "@/components/common/VegBadge";
import { Clock, RotateCcw, ChevronRight, Bike, Store } from "lucide-react";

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
    <div
      onClick={() => onSelect(order)}
      className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
        isSelected
          ? "bg-[#FEEBC8]/30 border-[#DD6B20] shadow-sm"
          : "bg-white border-[#E8DCB8] hover:border-[#B89B6C] shadow-subtle hover:shadow-warm"
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-serif text-sm font-bold text-[#2B1D14]">
            #{order.orderNumber}
          </span>
          <span className="text-[10px] text-[#7A5E38] font-medium">
            {formatDate(order.createdAt)}
          </span>
        </div>

        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
            order.status === "completed"
              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
              : order.status === "rejected" || order.status === "cancelled"
              ? "bg-rose-50 text-rose-800 border-rose-300"
              : "bg-amber-50 text-amber-800 border-amber-300"
          }`}
        >
          {order.status}
        </span>
      </div>

      {/* Item Summary Chips */}
      <div className="text-xs text-[#5C4326] line-clamp-1">
        {order.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(", ")}
      </div>

      {/* Bottom Pricing & Actions */}
      <div className="pt-2 border-t border-[#F5EFE6] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="font-extrabold text-[#2B1D14]">
            {formatINR(order.total)}
          </span>
          <span className="text-[10px] text-[#9A7B4F]">
            • {order.orderType === "delivery" ? "Delivery" : "Pickup"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReorder(order);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DD6B20] hover:text-[#C05621] bg-[#FAF7F2] px-2.5 py-1 rounded-lg border border-[#E8DCB8] hover:border-[#DD6B20] transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reorder</span>
          </button>
          <ChevronRight className="w-4 h-4 text-[#9A7B4F]" />
        </div>
      </div>
    </div>
  );
}
