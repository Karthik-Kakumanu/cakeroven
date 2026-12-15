import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [rows] = await getDbPool().query("SELECT code, title, description, discount_type, discount_value, min_order_paise, max_order_paise, max_discount_paise FROM coupons WHERE is_active = 1 AND (starts_at IS NULL OR starts_at <= NOW()) AND (ends_at IS NULL OR ends_at >= NOW()) ORDER BY min_order_paise ASC, code ASC");
    return NextResponse.json({ coupons: (rows as Record<string, unknown>[]).map((row) => ({ code: String(row.code), title: String(row.title), description: String(row.description), discountType: row.discount_type === "percentage" ? "percentage" : "flat", discountValue: row.discount_type === "percentage" ? Number(row.discount_value) : Number(row.discount_value) / 100, minOrderValue: Number(row.min_order_paise) / 100, maxOrderValue: row.max_order_paise == null ? undefined : Number(row.max_order_paise) / 100, maxDiscount: row.max_discount_paise == null ? undefined : (row.discount_type === "percentage" ? Number(row.max_discount_paise) : Number(row.max_discount_paise) / 100) })) });
  } catch (error) { console.error("Public coupons GET failed", error); return NextResponse.json({ coupons: [] }, { status: 503 }); }
}
