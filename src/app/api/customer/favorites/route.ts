import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readCustomerSession } from "@/lib/customer-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function itemId(value: unknown) {
  const id = typeof value === "string" ? value.trim() : "";
  return id.length > 0 && id.length <= 100 ? id : "";
}

export async function POST(request: Request) {
  const session = await readCustomerSession();
  if (!session) return NextResponse.json({ message: "Sign in to save favourites." }, { status: 401 });
  const id = itemId((await request.json().catch(() => ({})))?.menuItemId);
  if (!id) return NextResponse.json({ message: "A menu item is required." }, { status: 400 });
  try {
    await getDbPool().query("INSERT IGNORE INTO customer_favorites (customer_id, menu_item_id) VALUES (?, ?)", [session.customerId, id]);
    return NextResponse.json({ ok: true, favorite: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Customer favourite save failed", error);
    return NextResponse.json({ message: "Install customer-preferences-migration.sql before saving favourites." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await readCustomerSession();
  if (!session) return NextResponse.json({ message: "Sign in to manage favourites." }, { status: 401 });
  const id = itemId(new URL(request.url).searchParams.get("menuItemId"));
  if (!id) return NextResponse.json({ message: "A menu item is required." }, { status: 400 });
  try {
    await getDbPool().query("DELETE FROM customer_favorites WHERE customer_id = ? AND menu_item_id = ?", [session.customerId, id]);
    return NextResponse.json({ ok: true, favorite: false }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Customer favourite delete failed", error);
    return NextResponse.json({ message: "Unable to update favourites." }, { status: 500 });
  }
}
