import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Order, OrderReview, OrderStatus } from "@/types/cafe";
import { canTransitionOrderStatus } from "@/lib/order-transitions";

interface OrderState {
  orders: Order[];
  activeTrackingId: string | null;

  placeOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, rejectionReason?: string, estimatedDeliveryTime?: string) => void;
  addOrderReview: (orderId: string, review: OrderReview) => void;
  setActiveTrackingId: (id: string | null) => void;
  getOrderById: (orderId: string) => Order | undefined;
}

const INITIAL_DEMO_ORDERS: Order[] = [];
/* Previous fictional sample orders were removed so operational views only show orders created in this demo. */


export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: INITIAL_DEMO_ORDERS,
      activeTrackingId: null,

      placeOrder: (newOrder) => {
        set({
          orders: [newOrder, ...get().orders],
          activeTrackingId: newOrder.id,
        });
      },

      updateOrderStatus: (orderId, newStatus, rejectionReason, estimatedDeliveryTime) => {
        const order = get().orders.find((candidate) => candidate.id === orderId);
        if (!order || !canTransitionOrderStatus(order.status, newStatus, order.orderType)) return;
        set((state) => ({ orders: state.orders.map((current) =>
          current.id === orderId ? { ...current, status: newStatus, ...(rejectionReason ? { rejectionReason } : {}), ...(estimatedDeliveryTime ? { estimatedDeliveryTime } : {}) } : current
        ) }));
      },

      addOrderReview: (orderId, review) => {
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, review } : o
          ),
        });
      },

      setActiveTrackingId: (id) => {
        set({ activeTrackingId: id });
      },

      getOrderById: (orderId) => {
        return get().orders.find((o) => o.id === orderId);
      },
    }),
    {
      name: "cakeroven-orders-storage",
      version: 3,
      merge: (persisted, current) => {
        const saved = persisted as Partial<OrderState>;
        return {
          ...current,
          ...saved,
          // Drop old browser-demo cash orders: website orders now require prepaid checkout.
          orders: (saved.orders ?? current.orders).filter((order) => (order.paymentMethod as string) !== "cod_counter" && !["ord-1001", "ord-1002"].includes(order.id)),
        };
      },
    }
  )
);
