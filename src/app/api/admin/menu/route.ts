import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";
import { normalizeMenuImage } from "@/lib/menu-image-fallback";

export const dynamic = "force-dynamic";

function parseBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const pool = getDbPool();
    await pool.query("INSERT INTO categories (id, name, description, icon, sort_order, is_active) VALUES ('cakes', 'Cakes', 'Celebration cakes and customisable weights', '🍰', -1, TRUE) ON DUPLICATE KEY UPDATE is_active = TRUE");
    const [categories, items, groups, options] = await Promise.all([
      pool.query("SELECT id, name, description, icon, sort_order, is_active FROM categories ORDER BY sort_order, name"),
      pool.query(`SELECT id, category_id, name, slug, description, price_paise, original_price_paise, dietary, image_url, rating, review_count, prep_time_minutes, calories, is_bestseller, is_recommended, is_new, is_spicy, is_available, updated_at FROM menu_items ORDER BY category_id, name`),
      pool.query("SELECT id, menu_item_id AS menuItemId, name, is_required AS required, min_selections AS minSelections, max_selections AS maxSelections, price_mode AS priceMode FROM menu_customization_groups ORDER BY sort_order, name"),
      pool.query("SELECT id, group_id AS groupId, name, price_paise AS pricePaise, dietary, is_available AS isAvailable FROM menu_customization_options ORDER BY sort_order, name"),
    ]);
    const groupRows = groups[0] as Array<Record<string, unknown>>;
    const optionRows = options[0] as Array<Record<string, unknown>>;
    return NextResponse.json({ categories: categories[0], items: (items[0] as Array<Record<string, unknown>>).map((item) => ({ ...normalizeMenuImage(item), customizationGroups: groupRows.filter((group) => group.menuItemId === item.id).map((group) => ({ ...group, required: Boolean(group.required), options: optionRows.filter((option) => option.groupId === group.id).map((option) => ({ ...option, pricePaise: Number(option.pricePaise) })) })) })) });
  } catch (error) {
    console.error("Admin menu GET failed", error);
    return NextResponse.json({ message: "Unable to load the main website menu." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = String(body.id || `menu-${crypto.randomUUID()}`);
    const categoryId = String(body.categoryId || body.category_id || "");
    const name = String(body.name || "").trim();
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).trim();
    const description = String(body.description || "").trim();
    const imageUrl = String(body.imageUrl || body.image_url || "/images/products/temporary-placeholder.svg").trim();
    const pricePaise = Math.round(Number(body.pricePaise ?? Number(body.price || 0) * 100));
    if (!categoryId || !name || !slug || !description || !imageUrl || !Number.isInteger(pricePaise) || pricePaise <= 0) return NextResponse.json({ message: "Category, name, description, image and a valid price are required." }, { status: 400 });
    const pool = getDbPool();
    await pool.query(`INSERT INTO menu_items (id, category_id, name, slug, description, price_paise, original_price_paise, dietary, image_url, prep_time_minutes, calories, is_bestseller, is_recommended, is_new, is_spicy, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [id, categoryId, name, slug, description, pricePaise, body.originalPricePaise ?? null, body.dietary || null, imageUrl, body.prepTimeMinutes ?? null, body.calories ?? null, parseBoolean(body.isBestseller), parseBoolean(body.isRecommended), parseBoolean(body.isNew), parseBoolean(body.isSpicy), body.isAvailable === undefined ? true : parseBoolean(body.isAvailable)]);
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    console.error("Admin menu POST failed", error);
    return NextResponse.json({ message: "Unable to create menu item. Check the slug and category." }, { status: 500 });
  }
}
