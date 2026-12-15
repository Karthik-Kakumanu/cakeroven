import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

async function loadGroups() {
  const pool = getDbPool();
  const [groups] = await pool.query("SELECT g.id, g.menu_item_id AS menuItemId, m.name AS productName, g.name, g.is_required AS required, g.min_selections AS minSelections, g.max_selections AS maxSelections, g.price_mode AS priceMode, g.sort_order AS sortOrder FROM menu_customization_groups g JOIN menu_items m ON m.id = g.menu_item_id ORDER BY m.name, g.sort_order, g.name");
  const [options] = await pool.query("SELECT id, group_id AS groupId, name, price_paise AS pricePaise, dietary, sort_order AS sortOrder, is_available AS isAvailable FROM menu_customization_options ORDER BY sort_order, name");
  const optionRows = options as Array<Record<string, unknown>>;
  return (groups as Array<Record<string, unknown>>).map((group) => ({ ...group, required: Boolean(group.required), options: optionRows.filter((option) => option.groupId === group.id).map((option) => ({ ...option, pricePaise: Number(option.pricePaise), isAvailable: Boolean(option.isAvailable) })) }));
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { return NextResponse.json({ groups: await loadGroups() }); } catch (error) { console.error("Admin customizations GET failed", error); return NextResponse.json({ message: "Unable to load add-ons." }, { status: 500 }); }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try {
    const body = await request.json() as { menuItemId?: string; name?: string; required?: boolean; minSelections?: number; maxSelections?: number | null; priceMode?: string; options?: Array<{ name?: string; pricePaise?: number; dietary?: string | null }> };
    const menuItemId = String(body.menuItemId || "").trim(); const name = String(body.name || "").trim(); const options = Array.isArray(body.options) ? body.options.filter((option) => String(option.name || "").trim()) : [];
    if (!menuItemId || !name || !options.length) return NextResponse.json({ message: "Choose a product, group name and at least one option." }, { status: 400 });
    const pool = getDbPool(); const groupId = `custom-${crypto.randomUUID()}`;
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query("INSERT INTO menu_customization_groups (id, menu_item_id, name, is_required, min_selections, max_selections, price_mode) VALUES (?, ?, ?, ?, ?, ?, ?)", [groupId, menuItemId, name, body.required ? 1 : 0, Number(body.minSelections || 0), body.maxSelections == null ? null : Number(body.maxSelections), body.priceMode === "absolute" ? "absolute" : "add-on"]);
      for (let index = 0; index < options.length; index += 1) { const option = options[index]; await connection.query("INSERT INTO menu_customization_options (id, group_id, name, price_paise, dietary, sort_order) VALUES (?, ?, ?, ?, ?, ?)", [`option-${crypto.randomUUID()}`, groupId, String(option.name).trim(), Math.max(0, Math.round(Number(option.pricePaise || 0))), option.dietary || null, index]); }
      await connection.commit();
    } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
    return NextResponse.json({ group: (await loadGroups()).find((group) => String((group as Record<string, unknown>).id) === groupId) }, { status: 201 });
  } catch (error) { console.error("Admin customizations POST failed", error); return NextResponse.json({ message: "Unable to save add-on group." }, { status: 500 }); }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try {
    const body = await request.json() as { id?: string; menuItemId?: string; name?: string; required?: boolean; minSelections?: number; maxSelections?: number | null; priceMode?: string; options?: Array<{ id?: string; name?: string; pricePaise?: number; dietary?: string | null; isAvailable?: boolean }> };
    const id = String(body.id || "").trim(); const name = String(body.name || "").trim(); const options = Array.isArray(body.options) ? body.options.filter((option) => String(option.name || "").trim()) : [];
    if (!id || !body.menuItemId || !name || !options.length) return NextResponse.json({ message: "Product, group name and options are required." }, { status: 400 });
    const pool = getDbPool(); const connection = await pool.getConnection();
    try { await connection.beginTransaction(); await connection.query("UPDATE menu_customization_groups SET menu_item_id = ?, name = ?, is_required = ?, min_selections = ?, max_selections = ?, price_mode = ? WHERE id = ?", [body.menuItemId, name, body.required ? 1 : 0, Number(body.minSelections || 0), body.maxSelections == null ? null : Number(body.maxSelections), body.priceMode === "absolute" ? "absolute" : "add-on", id]); await connection.query("DELETE FROM menu_customization_options WHERE group_id = ?", [id]); for (let index = 0; index < options.length; index += 1) { const option = options[index]; await connection.query("INSERT INTO menu_customization_options (id, group_id, name, price_paise, dietary, sort_order, is_available) VALUES (?, ?, ?, ?, ?, ?, ?)", [String(option.id || `option-${crypto.randomUUID()}`), id, String(option.name).trim(), Math.max(0, Math.round(Number(option.pricePaise || 0))), option.dietary || null, index, option.isAvailable === false ? 0 : 1]); } await connection.commit(); } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
    return NextResponse.json({ group: (await loadGroups()).find((group) => String((group as Record<string, unknown>).id) === id) });
  } catch (error) { console.error("Admin customizations PUT failed", error); return NextResponse.json({ message: "Unable to update add-on group." }, { status: 500 }); }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const id = new URL(request.url).searchParams.get("id"); if (!id) return NextResponse.json({ message: "Group id is required." }, { status: 400 }); await getDbPool().query("DELETE FROM menu_customization_groups WHERE id = ?", [id]); return NextResponse.json({ ok: true }); } catch (error) { console.error("Admin customizations DELETE failed", error); return NextResponse.json({ message: "Unable to delete add-on group." }, { status: 500 }); }
}
