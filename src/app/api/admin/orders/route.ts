import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const pool = getDbPool();
    const [rows] = await pool.query(`SELECT o.*, COALESCE(JSON_ARRAYAGG(JSON_OBJECT('id', oi.id, 'menuItemId', oi.menu_item_id, 'name', oi.item_name, 'unitPricePaise', oi.unit_price_paise, 'quantity', oi.quantity, 'selectedSize', oi.selected_size, 'selectedCustomizations', oi.selected_customizations, 'specialInstructions', oi.special_instructions, 'itemTotalPaise', oi.item_total_paise)), JSON_ARRAY()) AS items FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id ORDER BY o.created_at DESC LIMIT 200`);
    return NextResponse.json({ orders: rows });
  } catch (error) {
    console.error("Admin orders GET failed", error);
    return NextResponse.json({ message: "Unable to load production orders." }, { status: 500 });
  }
}
