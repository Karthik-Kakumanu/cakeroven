import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readCustomerSession } from "@/lib/customer-auth";
import { ensureOrderReviewsTable } from "@/lib/reviews-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await readCustomerSession();
  if (!session) return NextResponse.json({ orders: [] }, { status: 401 });
  try {
    const pool = getDbPool();
    await ensureOrderReviewsTable(pool);
    const [rows] = await pool.query(`
      SELECT o.id, o.order_number, o.created_at, o.status, o.order_type, o.customer_name, o.customer_phone,
        o.customer_email, o.delivery_address, o.subtotal_paise, o.delivery_fee_paise, o.packaging_fee_paise,
        o.tax_paise, o.discount_paise, o.delivery_tip_paise, o.coupon_code, o.total_paise,
        o.special_instructions, o.payment_method, o.estimated_delivery_time, o.rejection_reason,
        dp.name AS rider_name, dp.phone AS rider_phone, dp.vehicle_type AS rider_vehicle_type, dp.vehicle_number AS rider_vehicle_number,
        dp.last_latitude AS rider_latitude, dp.last_longitude AS rider_longitude,
        dp.last_accuracy_meters AS rider_accuracy, dp.last_location_at AS rider_location_at,
        r.rating AS review_rating, r.tags AS review_tags, r.comment AS review_comment, r.created_at AS review_created_at,
        COALESCE(JSON_ARRAYAGG(JSON_OBJECT('id', oi.id, 'menuItemId', oi.menu_item_id, 'name', oi.item_name,
          'unitPricePaise', oi.unit_price_paise, 'quantity', oi.quantity, 'selectedSize', oi.selected_size,
          'selectedCustomizations', oi.selected_customizations, 'specialInstructions', oi.special_instructions,
          'itemTotalPaise', oi.item_total_paise)), JSON_ARRAY()) AS items
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
      LEFT JOIN order_reviews r ON r.order_id = o.id
      WHERE o.customer_id = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 100`, [session.customerId]);
    return NextResponse.json({ orders: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Customer order history load failed", error);
    return NextResponse.json({ message: "Unable to load your order history." }, { status: 500 });
  }
}
