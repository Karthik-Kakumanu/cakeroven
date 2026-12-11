import type { OrderStatus, OrderType } from "@/types/cafe";

const transitions: Partial<Record<OrderStatus, readonly OrderStatus[]>> = {
  placed: ["accepted", "rejected", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["assigned", "picked-up", "cancelled"],
  assigned: ["picked-up", "cancelled"],
  "picked-up": ["out-for-delivery", "delivery-issue", "completed"],
  "out-for-delivery": ["delivered", "delivery-issue"],
  "delivery-issue": ["assigned", "out-for-delivery", "cancelled"],
  delivered: ["completed"],
};

export function canTransitionOrderStatus(current: OrderStatus, next: OrderStatus, orderType?: OrderType): boolean {
  if (current === next) return false;
  if (current === "ready" && next === "completed" && orderType === "pickup") return true;
  return transitions[current]?.includes(next) ?? false;
}
