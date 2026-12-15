import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { normalizeMenuImage } from "@/lib/menu-image-fallback";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getDbPool();
    const [rows] = await pool.query("SELECT id, category_id, name, slug, description, price_paise, dietary, image_url, rating, review_count, prep_time_minutes, calories, is_bestseller, is_recommended, is_new, is_spicy, is_available FROM menu_items ORDER BY category_id, name");
    const [groups] = await pool.query("SELECT id, menu_item_id AS menuItemId, name, is_required AS required, min_selections AS minSelections, max_selections AS maxSelections, price_mode AS priceMode, sort_order AS sortOrder FROM menu_customization_groups ORDER BY sort_order, name");
    const [options] = await pool.query("SELECT id, group_id AS groupId, name, price_paise AS pricePaise, dietary, sort_order AS sortOrder, is_available AS isAvailable FROM menu_customization_options WHERE is_available = TRUE ORDER BY sort_order, name");
    const optionRows = options as Array<Record<string, unknown>>;
    const groupRows = groups as Array<Record<string, unknown>>;
    const items = (rows as Array<Record<string, unknown>>).map((item) => ({ ...normalizeMenuImage(item), customizationGroups: groupRows.filter((group) => group.menuItemId === item.id).map((group) => ({ ...group, required: Boolean(group.required), options: optionRows.filter((option) => option.groupId === group.id).map((option) => ({ ...option, pricePaise: Number(option.pricePaise) })) })) }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch { return NextResponse.json({ message: "Menu is temporarily unavailable." }, { status: 503 }); }
}
