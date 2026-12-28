import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const selectedDate = new URL(request.url).searchParams.get("date") || new Date().toISOString().slice(0, 10);
  try {
    const pool = getDbPool();
    const [orders, menu, customers, enquiries, bookings] = await Promise.all([
      pool.query(`SELECT COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN status NOT IN ('rejected','cancelled') AND payment_status IN ('paid','authorized') THEN total_paise ELSE 0 END), 0) AS actual_revenue_paise,
        COALESCE(SUM(CASE WHEN status NOT IN ('rejected','cancelled') AND payment_method = 'cod' AND payment_status = 'pending' THEN total_paise ELSE 0 END), 0) AS cod_pending_paise,
        COALESCE(SUM(CASE WHEN payment_status = 'refunded' THEN total_paise ELSE 0 END), 0) AS refunds_paise,
        COALESCE(SUM(CASE WHEN status IN ('rejected','cancelled') THEN 1 ELSE 0 END), 0) AS cancellations,
        COALESCE(SUM(CASE WHEN status IN ('placed','accepted','preparing','ready') THEN 1 ELSE 0 END), 0) AS pending_orders,
        COALESCE(SUM(CASE WHEN status IN ('completed','delivered') THEN 1 ELSE 0 END), 0) AS completed_orders,
        COALESCE(AVG(CASE WHEN status NOT IN ('rejected','cancelled') THEN total_paise END), 0) AS average_order_paise
        FROM orders WHERE DATE(created_at) = ?`, [selectedDate]),
      pool.query("SELECT COUNT(*) AS product_count, COALESCE(SUM(CASE WHEN is_available = FALSE THEN 1 ELSE 0 END), 0) AS unavailable_products FROM menu_items"),
      pool.query("SELECT COUNT(*) AS customer_count FROM customers"),
      pool.query("SELECT COUNT(*) AS enquiry_count, COALESCE(SUM(status = 'new'), 0) AS new_enquiries FROM cake_enquiries"),
      pool.query("SELECT COUNT(*) AS booking_count, COALESCE(SUM(status = 'new'), 0) AS new_bookings FROM party_bookings"),
    ]);
    const first = (result: unknown) => (result as [Array<Record<string, unknown>>])[0][0] || {};
    const orderStats = first(orders); const menuStats = first(menu); const customerStats = first(customers); const enquiryStats = first(enquiries); const bookingStats = first(bookings);
    return NextResponse.json({ date: selectedDate, revenuePaise: Number(orderStats.actual_revenue_paise || 0), actualRevenuePaise: Number(orderStats.actual_revenue_paise || 0), codPendingPaise: Number(orderStats.cod_pending_paise || 0), refundsPaise: Number(orderStats.refunds_paise || 0), cancellations: Number(orderStats.cancellations || 0), totalOrders: Number(orderStats.total_orders || 0), pendingOrders: Number(orderStats.pending_orders || 0), completedOrders: Number(orderStats.completed_orders || 0), averageOrderPaise: Number(orderStats.average_order_paise || 0), productCount: Number(menuStats.product_count || 0), unavailableProducts: Number(menuStats.unavailable_products || 0), customerCount: Number(customerStats.customer_count || 0), enquiryCount: Number(enquiryStats.enquiry_count || 0), newEnquiries: Number(enquiryStats.new_enquiries || 0), bookingCount: Number(bookingStats.booking_count || 0), newBookings: Number(bookingStats.new_bookings || 0) });
  } catch (error) {
    console.error("Admin overview GET failed", error);
    return NextResponse.json({ message: "Overview tables are not ready. Import database/admin-migration.sql in Hostinger phpMyAdmin first." }, { status: 500 });
  }
}
