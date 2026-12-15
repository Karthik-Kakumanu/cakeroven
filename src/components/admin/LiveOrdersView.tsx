"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Order, OrderStatus } from "@/types/cafe";
import { useOrderStore } from "@/store/order-store";
import { formatINR, formatDate } from "@/lib/utils";
import { VegBadge } from "@/components/common/VegBadge";
import { LiveRiderMap } from "@/components/maps/LiveRiderMap";
import { adminOrderStatus } from "@/lib/order-display";
import {
  ChefHat,
  Check,
  X,
  Bike,
  Store,
  Clock,
  AlertCircle,
  Flame,
  CheckCircle2,
  Download,
} from "lucide-react";

function parseDatabaseJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value !== "string") return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

function mapDatabaseOrder(row: Record<string, unknown>): Order {
  const rawItems = parseDatabaseJson<Array<Record<string, unknown>>>(row.items, []);
  const deliveryAddress = parseDatabaseJson<Order["customer"]["deliveryAddress"] | undefined>(row.delivery_address, undefined);
  return {
    id: String(row.id), orderNumber: String(row.order_number), createdAt: String(row.created_at), status: String(row.status) as OrderStatus,
    orderType: String(row.order_type) as Order["orderType"],
    customer: { name: String(row.customer_name || "Customer"), phone: String(row.customer_phone || ""), email: row.customer_email ? String(row.customer_email) : undefined, deliveryAddress },
    items: rawItems.map((item) => ({ cartItemId: String(item.id), quantity: Number(item.quantity), itemTotal: Number(item.itemTotalPaise || 0) / 100, menuItem: { id: String(item.menuItemId), name: String(item.name), price: Number(item.unitPricePaise || 0) / 100, image: "/images/products/temporary-placeholder.svg", description: "", slug: String(item.menuItemId), categoryId: "cakes", dietary: null, customizationGroups: [] } as never, selectedCustomizations: [], selectedSize: undefined, specialInstructions: item.specialInstructions ? String(item.specialInstructions) : undefined })),
    subtotal: Number(row.subtotal_paise || 0) / 100, deliveryFee: Number(row.delivery_fee_paise || 0) / 100, packagingFee: Number(row.packaging_fee_paise || 0) / 100, tax: Number(row.tax_paise || 0) / 100, discount: Number(row.discount_paise || 0) / 100, deliveryTip: Number(row.delivery_tip_paise || 0) / 100, couponCode: row.coupon_code ? String(row.coupon_code) : undefined, total: Number(row.total_paise || 0) / 100, specialInstructions: row.special_instructions ? String(row.special_instructions) : undefined, paymentMethod: String(row.payment_method) as Order["paymentMethod"], estimatedDeliveryTime: String(row.estimated_delivery_time || "Pending"), rejectionReason: row.rejection_reason ? String(row.rejection_reason) : undefined, deliveryPartnerLocation: row.rider_latitude != null && row.rider_longitude != null ? { latitude: Number(row.rider_latitude), longitude: Number(row.rider_longitude), accuracy: row.rider_accuracy != null ? Number(row.rider_accuracy) : undefined, updatedAt: row.rider_location_at ? String(row.rider_location_at) : undefined } : undefined,
  };
}

function exportOrders(orders: Order[]) {
  const cell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const rows = [["Order", "Created", "Status", "Customer", "Phone", "Type", "Payment", "Total", "Items", "Address"], ...orders.map((order) => [order.orderNumber, order.createdAt, order.status, order.customer.name, order.customer.phone, order.orderType, order.paymentMethod, order.total, order.items.map((item) => `${item.quantity}x ${item.menuItem.name}`).join(" | "), order.customer.deliveryAddress ? `${order.customer.deliveryAddress.flat}, ${order.customer.deliveryAddress.street}, ${order.customer.deliveryAddress.city} - ${order.customer.deliveryAddress.pincode}` : ""] )];
  const blob = new Blob([rows.map((row) => row.map(cell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `cakeroven-orders-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(url);
}

function CompletedOrders({ orders }: { orders: Order[] }) {
  const completed = orders
    .filter((order) => order.status === "delivered" || order.status === "completed")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);

  if (!completed.length) return null;

  return (
    <section className="rounded-3xl border border-[#e8dcb8] bg-white p-5 shadow-subtle">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#b37a39]">Order history</p>
          <h3 className="mt-1 font-serif text-xl font-bold text-[#2b1d14]">Completed deliveries</h3>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">{completed.length} retained</span>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {completed.map((order) => (
          <article key={order.id} className="rounded-2xl border border-[#f0e1e2] bg-[#fffaf8] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-serif text-base font-bold text-[#2b1d14]">#{order.orderNumber}</p>
                <p className="mt-1 text-[11px] text-[#7a5e38]">{order.customer.name}</p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[9px] font-bold uppercase text-emerald-800">Delivered</span>
            </div>
            <p className="mt-3 text-xs font-semibold text-[#492a25]">{order.items.map((item) => `${item.quantity}× ${item.menuItem.name}`).join(" · ")}</p>
            <div className="mt-3 flex items-center justify-between border-t border-[#eadfd9] pt-3 text-[10px] text-[#806c63]">
              <span>{formatDate(order.createdAt)}</span>
              <strong className="text-sm text-[#492a25]">{formatINR(order.total)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function LiveOrdersView() {
  const { orders: localOrders, updateOrderStatus } = useOrderStore();
  const [serverOrders, setServerOrders] = useState<Order[] | null>(null);
  const [rejectOrderId, setRejectOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [assigningOrder, setAssigningOrder] = useState<Order | null>(null);
  const [partners, setPartners] = useState<Array<{ id: string; name: string; phone: string; vehicle_number?: string; is_active: boolean }>>([]);
  const [selectedPartner, setSelectedPartner] = useState("");
  const [assignError, setAssignError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) return;
    const load = () => fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }).then(async (response) => { if (!response.ok) throw new Error(`Unable to load production orders (${response.status}).`); const data = await response.json() as { orders?: Array<Record<string, unknown>> }; setServerOrders((data.orders || []).map(mapDatabaseOrder)); }).catch((error) => { console.error("Production orders could not be loaded", error); setServerOrders([]); });
    void load();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 10000);
    const onVisibilityChange = () => { if (document.visibilityState === "visible") void load(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisibilityChange); };
  }, []);
  const orders = serverOrders ?? localOrders;

  // Filter live / active orders
  const activeOrders = orders.filter(
    (o) =>
      o.status === "placed" ||
      o.status === "accepted" ||
      o.status === "preparing" ||
      o.status === "ready" ||
      o.status === "assigned" ||
      o.status === "picked-up" ||
      o.status === "out-for-delivery"
      || o.status === "delivery-issue"
  );

  const handleStatusChange = async (orderId: string, status: OrderStatus, reason?: string) => {
    if (serverOrders) {
      const token = window.localStorage.getItem("cr_adminToken");
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` }, body: JSON.stringify({ status, rejectionReason: reason }) });
      if (!response.ok) { setAssignError("The order update was not saved. Refresh and try again."); return; }
      setServerOrders((current) => current?.map((order) => order.id === orderId ? { ...order, status, rejectionReason: reason } : order) || null);
      return;
    }
    updateOrderStatus(orderId, status, reason);
  };
  const confirmReject = () => {
    if (!rejectOrderId || !rejectionReason) return;
    void handleStatusChange(rejectOrderId, "rejected", rejectionReason);
    setRejectOrderId(null);
    setRejectionReason("");
  };
  const adjustEta = async (order: Order, minutes: number) => {
    const token = window.localStorage.getItem("cr_adminToken") || "";
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status: order.status, addMinutes: minutes }) });
    if (response.ok) setServerOrders((current) => current?.map((value) => value.id === order.id ? { ...value, estimatedDeliveryTime: `${Number(String(value.estimatedDeliveryTime).match(/\d+/)?.[0] || 0) + minutes} minutes` } : value) || null);
  };
  const openAssignment = async (order: Order) => {
    setAssigningOrder(order); setAssignError(""); setSelectedPartner("");
    const token = window.localStorage.getItem("cr_adminToken") || "";
    const response = await fetch("/api/admin/delivery/partners", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const data = await response.json().catch(() => ({})) as { partners?: typeof partners; message?: string };
    if (!response.ok) { setAssignError(data.message || "Unable to load delivery partners."); return; }
    const active = (data.partners || []).filter((partner) => partner.is_active); setPartners(active);
    if (!active.length) { setAssignError("No active delivery partners are available. Create one in Delivery Partners first."); return; }
    const choice = window.prompt(`Choose rider number:\n${active.map((partner, index) => `${index + 1}. ${partner.name} (${partner.phone})`).join("\n")}`);
    const selected = Number(choice) - 1;
    if (Number.isInteger(selected) && active[selected]) { setSelectedPartner(active[selected].id); setAssigningOrder(order); const assignment = await fetch("/api/admin/delivery/assign", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ orderId: order.id, partnerId: active[selected].id, etaMinutes: 30 }) }); if (assignment.ok) setServerOrders((current) => current?.map((value) => value.id === order.id ? { ...value, status: "assigned", estimatedDeliveryTime: "30 minutes" } : value) || null); else setAssignError("Unable to assign this delivery."); setAssigningOrder(null); }
  };
  const assignOrder = async () => {
    if (!assigningOrder || !selectedPartner) return;
    const token = window.localStorage.getItem("cr_adminToken") || "";
    const response = await fetch("/api/admin/delivery/assign", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ orderId: assigningOrder.id, partnerId: selectedPartner, etaMinutes: 30 }) });
    const data = await response.json().catch(() => ({})) as { message?: string };
    if (!response.ok) { setAssignError(data.message || "Unable to assign this delivery."); return; }
    setServerOrders((current) => current?.map((order) => order.id === assigningOrder.id ? { ...order, status: "assigned", estimatedDeliveryTime: "30 minutes" } : order) || null); setAssigningOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-[#E8DCB8] shadow-xs">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#2B1D14]">
            Kitchen Dispatch &amp; Live Orders
          </h2>
          <p className="text-xs text-[#7A5E38]">
            Production order queue from the Hostinger database. Status changes are saved for the kitchen.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => exportOrders(orders)} disabled={!orders.length} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#ead3d6] bg-white px-3 text-[10px] font-bold text-[#783C2D] disabled:opacity-50"><Download className="h-3.5 w-3.5" />Export Excel CSV</button>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-[#2B1D14]">
            {activeOrders.length} Active {activeOrders.length === 1 ? "Order" : "Orders"}
          </span>
        </div>
      </div>

      <CompletedOrders orders={orders} />

      {activeOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#E8DCB8] space-y-3">
          <ChefHat className="w-12 h-12 text-[#9A7B4F] mx-auto opacity-50" />
          <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
            Kitchen Queue is Clear
          </h3>
          <p className="text-xs text-[#7A5E38] max-w-sm mx-auto">
            No pending incoming orders at this moment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#E8DCB8] p-4 shadow-subtle hover:shadow-warm transition-all flex flex-col justify-between space-y-4"
            >
              {/* Order Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-base font-bold text-[#2B1D14]">
                        #{order.orderNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          order.status === "placed"
                            ? "bg-rose-50 text-rose-700 border-rose-300 animate-pulse"
                            : order.status === "accepted"
                            ? "bg-amber-50 text-amber-800 border-amber-300"
                            : order.status === "preparing"
                            ? "bg-blue-50 text-blue-800 border-blue-300"
                            : "bg-emerald-50 text-emerald-800 border-emerald-300"
                        }`}
                      >
                        {adminOrderStatus(order.status)}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#7A5E38] block mt-0.5">
                      {formatDate(order.createdAt)} • ~{order.estimatedDeliveryTime}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-[#5C4326] bg-[#FAF7F2] px-2 py-1 rounded-lg border border-[#E8DCB8]">
                    {order.orderType === "delivery" ? (
                      <>
                        <Bike className="w-3.5 h-3.5 text-[#DD6B20]" />
                        <span>Delivery</span>
                      </>
                    ) : (
                      <>
                        <Store className="w-3.5 h-3.5 text-[#DD6B20]" />
                        <span>Pickup</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#e7cdd1] bg-[#fffafb] p-3 text-[10px] text-[#846b65]">
                  <p className="font-bold uppercase tracking-wider text-[#9A7B4F]">Customer &amp; delivery</p>
                  <p className="mt-1 font-semibold text-[#2B1D14]">{order.customer.name} · {order.customer.phone}</p>
                  {order.customer.email && <p className="mt-0.5 break-all">{order.customer.email}</p>}
                  {order.orderType === "delivery" && order.customer.deliveryAddress && <p className="mt-1 leading-4">{order.customer.deliveryAddress.flat}, {order.customer.deliveryAddress.street}{order.customer.deliveryAddress.landmark ? `, ${order.customer.deliveryAddress.landmark}` : ""}, {order.customer.deliveryAddress.city} - {order.customer.deliveryAddress.pincode}</p>}
                  {order.customer.deliveryAddress?.latitude != null && order.customer.deliveryAddress.longitude != null && <a className="mt-1 inline-block font-semibold text-[#a24d59] underline" href={`https://www.google.com/maps?q=${order.customer.deliveryAddress.latitude},${order.customer.deliveryAddress.longitude}`} target="_blank" rel="noreferrer">Open pinned location</a>}
                </div>

                {/* Items in Order */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-[#9A7B4F] uppercase tracking-wider block">
                    Ordered Dishes ({order.items.length})
                  </span>
                  <div className="space-y-1">
                    {order.items.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="text-xs p-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DCB8]/40"
                      >
                        <div className="flex items-center justify-between font-bold text-[#2B1D14]">
                          <span className="truncate">
                            {item.quantity}x {item.menuItem.name}
                          </span>
                          <span className="shrink-0 ml-1">
                            {formatINR(item.itemTotal)}
                          </span>
                        </div>

                        {/* Customization Details */}
                        <div className="flex flex-wrap gap-1 text-[10px] text-[#7A5E38] mt-0.5">
                          {item.selectedSize && (
                            <span className="bg-white px-1 rounded border border-[#E8DCB8]">
                              {item.selectedSize.name}
                            </span>
                          )}
                          {item.selectedCustomizations.map((g) =>
                            g.selectedOptions.map((o) => (
                              <span
                                key={o.id}
                                className="bg-white px-1 rounded border border-[#E8DCB8]"
                              >
                                {o.name}
                              </span>
                            ))
                          )}
                        </div>

                        {item.specialInstructions && (
                          <p className="text-[10px] italic text-[#DD6B20] mt-0.5">
                            Note: &ldquo;{item.specialInstructions}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {order.specialInstructions && (
                  <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                    <strong>Delivery Note:</strong> {order.specialInstructions}
                  </div>
                )}
                {order.orderType === "delivery" && ["assigned", "picked-up", "out-for-delivery", "delivery-issue"].includes(order.status) && <LiveRiderMap rider={order.deliveryPartnerLocation} destination={order.customer.deliveryAddress ? { latitude: order.customer.deliveryAddress.latitude, longitude: order.customer.deliveryAddress.longitude } : undefined} label="Rider location" />}
              </div>

              {/* Order Total & Controls */}
              <div className="pt-3 border-t border-[#E8DCB8] space-y-3">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-[#7A5E38]">
                    {order.paymentMethod.toUpperCase()} • {order.items.length} items
                  </span>
                  <span className="font-serif text-base font-bold text-[#2B1D14]">
                    {formatINR(order.total)}
                  </span>
                </div>

                {(order.status === "accepted" || order.status === "preparing" || order.status === "ready") && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-[10px] font-bold text-amber-900">Preparation estimate: {order.estimatedDeliveryTime}</p><div className="mt-2 flex flex-wrap gap-1.5">{[2, 5, 10].map((minutes) => <button key={minutes} type="button" onClick={() => void adjustEta(order, minutes)} className="min-h-8 rounded-lg border border-amber-300 bg-white px-2.5 text-[10px] font-bold text-amber-900">+{minutes} min</button>)}</div></div>}
                {/* Status Action Buttons */}
                <div className="space-y-1.5">
                  {order.status === "placed" && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleStatusChange(order.id, "accepted")}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept Order</span>
                      </button>
                      <button
                        onClick={() => { setRejectOrderId(order.id); setRejectionReason(""); }}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs transition-all active:scale-95"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  {order.status === "accepted" && (
                    <button
                      onClick={() => handleStatusChange(order.id, "preparing")}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#DD6B20] hover:bg-[#C05621] text-white font-bold text-xs shadow-caramel transition-all active:scale-95"
                    >
                      <ChefHat className="w-4 h-4" />
                      <span>Start Preparing in Kitchen</span>
                    </button>
                  )}

                  {order.status === "preparing" && (
                    <button
                      onClick={() => handleStatusChange(order.id, "ready")}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95"
                    >
                      <Bike className="w-4 h-4" />
                      <span>Mark Ready for Pickup/Delivery</span>
                    </button>
                  )}

                  {order.status === "ready" && order.orderType === "delivery" && <button onClick={() => void openAssignment(order)} className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#D54F62] text-white font-bold text-xs"><Bike className="h-4 w-4" />Assign delivery partner</button>}
                  {order.status === "ready" && order.orderType === "pickup" && <button onClick={() => handleStatusChange(order.id, "completed")} className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-700 text-white font-bold text-xs"><CheckCircle2 className="w-4 h-4" />Complete pickup</button>}
                  {order.status === "assigned" && <Link href="/delivery" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#ead3d6] bg-[#FFF3F5] text-xs font-bold text-[#783C2D]">Open delivery partner portal</Link>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {rejectOrderId && <div className="fixed inset-0 z-[120] grid place-items-center bg-[#301c1c]/45 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) setRejectOrderId(null); }}><section role="dialog" aria-modal="true" aria-labelledby="reject-order-title" className="w-full max-w-sm rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-2xl"><p className="text-[9px] font-bold uppercase tracking-wider text-[#D54F62]">Local demo order</p><h3 id="reject-order-title" className="mt-1 font-serif text-xl text-[#492a25]">Reject order?</h3><p className="mt-2 text-xs text-[#846b65]">Choose a reason. This status update stays in this browser and does not process a refund.</p><label className="mt-4 block text-[10px] font-semibold text-[#73564f]">Rejection reason<select autoFocus value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-xs outline-none focus:border-[#D54F62]"><option value="">Select a reason</option><option>Item unavailable</option><option>Outside service area</option><option>Unable to prepare in time</option><option>Other</option></select></label><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setRejectOrderId(null)} className="min-h-9 rounded-full border border-[#eadbdd] px-4 text-[10px] font-semibold">Cancel</button><button type="button" disabled={!rejectionReason} onClick={confirmReject} className="min-h-9 rounded-full bg-rose-700 px-4 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Confirm rejection</button></div></section></div>}
    </div>
  );
}
