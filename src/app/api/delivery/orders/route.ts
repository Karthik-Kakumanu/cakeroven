import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readDeliveryToken } from "@/lib/delivery-server";
export const runtime = "nodejs";
export async function GET(request: Request) {
  const riderId = readDeliveryToken(request); if (!riderId) return NextResponse.json({ message: "Rider authentication required." }, { status: 401 });
  const pool = getDbPool();
  const [rows] = await pool.query(`SELECT o.id, o.order_number, o.status, o.order_type, o.customer_name, o.customer_phone, o.delivery_address, o.total_paise, o.payment_method, o.estimated_delivery_time, o.created_at FROM orders o WHERE o.delivery_partner_id = ? AND o.status IN ('assigned','picked-up','out-for-delivery','delivery-issue') ORDER BY o.created_at DESC`, [riderId]);
  return NextResponse.json({ orders: rows });
}
