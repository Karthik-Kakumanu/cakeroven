import type { OrderStatus } from "@/types/cafe";

export function customerOrderStatus(status: OrderStatus): string {
  if (status === "placed") return "Placed";
  if (["accepted", "preparing", "ready"].includes(status)) return "Accepted";
  if (["assigned", "picked-up", "out-for-delivery", "delivery-issue"].includes(status)) return "Assigned";
  if (["delivered", "completed"].includes(status)) return "Delivered";
  return status.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function adminOrderStatus(status: OrderStatus): string {
  return status === "placed" ? "New" : customerOrderStatus(status);
}

export function isActiveOrderStatus(status: OrderStatus): boolean {
  return !["delivered", "completed", "rejected", "cancelled"].includes(status);
}
