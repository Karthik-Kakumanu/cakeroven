import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ImportItem = {
  id?: string; categoryId?: string; name?: string; slug?: string; description?: string;
  pricePaise?: number; originalPricePaise?: number | null; dietary?: string | null;
  imageUrl?: string; prepTimeMinutes?: number | null; calories?: number | null;
  isBestseller?: boolean; isRecommended?: boolean; isNew?: boolean; isSpicy?: boolean; isAvailable?: boolean;
};

const bool = (value: unknown, fallback = false) => typeof value === "boolean" ? value : fallback;
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const body = await request.json() as { items?: ImportItem[] };
    const items = Array.isArray(body.items) ? body.items.slice(0, 500) : [];
    if (!items.length) return NextResponse.json({ message: "Upload a CSV containing at least one menu item." }, { status: 400 });
    const pool = getDbPool();
    const connection = await pool.getConnection();
    let imported = 0;
    try {
      await connection.beginTransaction();
      for (const item of items) {
        const name = String(item.name || "").trim();
        const categoryId = String(item.categoryId || "").trim();
        const description = String(item.description || "").trim();
        const pricePaise = Math.round(Number(item.pricePaise));
        if (!name || !categoryId || !description || !Number.isInteger(pricePaise) || pricePaise <= 0) continue;
        const id = String(item.id || `menu-${crypto.randomUUID()}`);
        const slug = String(item.slug || slugify(name) || id).trim();
        await connection.query(`INSERT INTO menu_items (id, category_id, name, slug, description, price_paise, original_price_paise, dietary, image_url, prep_time_minutes, calories, is_bestseller, is_recommended, is_new, is_spicy, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE category_id = VALUES(category_id), name = VALUES(name), slug = VALUES(slug), description = VALUES(description), price_paise = VALUES(price_paise), original_price_paise = VALUES(original_price_paise), dietary = VALUES(dietary), image_url = VALUES(image_url), prep_time_minutes = VALUES(prep_time_minutes), calories = VALUES(calories), is_bestseller = VALUES(is_bestseller), is_recommended = VALUES(is_recommended), is_new = VALUES(is_new), is_spicy = VALUES(is_spicy), is_available = VALUES(is_available)`, [id, categoryId, name, slug, description, pricePaise, item.originalPricePaise ?? null, item.dietary || null, String(item.imageUrl || "/images/products/temporary-placeholder.svg"), item.prepTimeMinutes ?? null, item.calories ?? null, bool(item.isBestseller), bool(item.isRecommended), bool(item.isNew), bool(item.isSpicy), item.isAvailable === undefined ? true : bool(item.isAvailable)]);
        imported += 1;
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally { connection.release(); }
    return NextResponse.json({ imported });
  } catch (error) {
    console.error("Admin menu import failed", error);
    return NextResponse.json({ message: "Unable to import the menu CSV. Check category IDs, names and prices." }, { status: 500 });
  }
}
