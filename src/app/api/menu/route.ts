import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try { const [rows] = await getDbPool().query("SELECT id, category_id, name, slug, description, price_paise, dietary, image_url, rating, review_count, prep_time_minutes, calories, is_bestseller, is_recommended, is_new, is_spicy, is_available FROM menu_items ORDER BY category_id, name"); return NextResponse.json({ items: rows }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }); }
  catch { return NextResponse.json({ message: "Menu is temporarily unavailable." }, { status: 503 }); }
}
