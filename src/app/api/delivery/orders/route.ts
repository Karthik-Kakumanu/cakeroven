import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readDeliveryToken } from "@/lib/delivery-server";
export const runtime = "nodejs";
export async function GET(request: Request) {
  const riderId = readDeliveryToken(request);
  if (!riderId) return NextResponse.json({ message: "Rider authentication required." }, { status: 401 });
  try {
    const pool = getDbPool();
    const [rows] = await pool.query(`
      SELECT o.id, o.order_number, o.status, o.order_type, o.customer_name, o.customer_phone,
        o.delivery_address, o.total_paise, o.payment_method, o.estimated_delivery_time,
        o.special_instructions, o.created_at,
        COALESCE(JSON_ARRAYAGG(JSON_OBJECT(
          'item_name', oi.item_name,
          'quantity', oi.quantity,
          'item_total_paise', oi.item_total_paise
        )), JSON_ARRAY()) AS items
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE o.delivery_partner_id = ?
        AND o.status IN ('assigned','picked-up','out-for-delivery','delivery-issue')
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `, [riderId]);
    return NextResponse.json({ orders: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Delivery orders load failed", error);
    return NextResponse.json({ message: "Unable to load assigned deliveries." }, { status: 500 });
  }
}
