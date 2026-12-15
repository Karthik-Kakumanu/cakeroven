import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

function normalizeBoolean(value: unknown): number {
  return value === true || value === 1 || value === "1" || value === "true" ? 1 : 0;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const { id } = await context.params;
    const allowed: Record<string, string> = { categoryId: "category_id", name: "name", slug: "slug", description: "description", pricePaise: "price_paise", originalPricePaise: "original_price_paise", dietary: "dietary", imageUrl: "image_url", prepTimeMinutes: "prep_time_minutes", calories: "calories", isBestseller: "is_bestseller", isRecommended: "is_recommended", isNew: "is_new", isSpicy: "is_spicy", isAvailable: "is_available" };
    const entries = Object.entries(allowed).filter(([key]) => body[key] !== undefined);
    if (!entries.length) return NextResponse.json({ message: "No menu changes supplied." }, { status: 400 });
    const values = entries.map(([key]) => key.startsWith("is") ? normalizeBoolean(body[key]) : body[key]);
    const assignments = entries.map(([, column]) => `\`${column}\` = ?`).join(", ");
    const pool = getDbPool();
    const [result] = await pool.query(`UPDATE menu_items SET ${assignments} WHERE id = ?`, [...values, id]);
    if (!(result as { affectedRows?: number }).affectedRows) return NextResponse.json({ message: "Menu item not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin menu PATCH failed", error);
    return NextResponse.json({ message: "Unable to update menu item." }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const { id } = await context.params;
    const pool = getDbPool();
    const [result] = await pool.query("DELETE FROM menu_items WHERE id = ?", [id]);
    if (!(result as { affectedRows?: number }).affectedRows) return NextResponse.json({ message: "Menu item not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin menu DELETE failed", error);
    return NextResponse.json({ message: "Unable to delete menu item." }, { status: 500 });
  }
}
