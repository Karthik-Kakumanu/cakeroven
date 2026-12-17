import { create } from "zustand";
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
  replaceOrders: (orders: Order[]) => void;
}

const INITIAL_DEMO_ORDERS: Order[] = [];
/* Previous fictional sample orders were removed so operational views only show orders created in this demo. */


// Orders are server-authoritative. Keep only an in-memory view for immediate UI
// feedback; never persist customer/order data in browser storage.
export const useOrderStore = create<OrderState>()((set, get) => ({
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
      replaceOrders: (orders) => set((state) => ({
        orders,
        activeTrackingId: orders.some((o) => o.id === state.activeTrackingId)
          ? state.activeTrackingId
          : orders[0]?.id || null,
      })),
  }));
