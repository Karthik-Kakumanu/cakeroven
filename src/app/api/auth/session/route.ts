import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { clearCustomerSession, readCustomerSession } from "@/lib/customer-auth";
import { dedupeCustomerAddresses } from "@/lib/customer-address";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await readCustomerSession();
  // Anonymous browsing is normal. Return a successful empty session so the
  // global hydrator does not create a noisy console error on every public page.
  if (!session) return NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    const [rows] = await getDbPool().query("SELECT id, name, phone, email, dob, crm_member_code, loyalty_stamps, loyalty_rewards, loyalty_last_synced_at FROM customers WHERE id = ? LIMIT 1", [session.customerId]);
    const customer = (rows as Array<Record<string, unknown>>)[0];
    if (!customer) { await clearCustomerSession(); return NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } }); }
    try {
      const [avatarRows] = await getDbPool().query("SELECT avatar FROM customers WHERE id = ? LIMIT 1", [session.customerId]);
      customer.avatar = (avatarRows as Array<{ avatar?: string | null }>)[0]?.avatar || "";
    } catch (error) {
      if (!/ER_BAD_FIELD_ERROR/i.test(String((error as { code?: string }).code || ""))) throw error;
    }
    const [addressRows] = await getDbPool().query(
      "SELECT id, tag, flat, street, landmark, city, pincode, latitude, longitude, accuracy_meters AS accuracyMeters, location_source AS locationSource, is_default AS isDefault FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, updated_at DESC",
      [session.customerId],
    );
    const addressResult = dedupeCustomerAddresses(addressRows as Array<Record<string, unknown>>);
    const dedupedAddresses = addressResult.kept;
    const duplicateIds = addressResult.duplicates.map((address) => address.id).filter((id): id is string => typeof id === "string");
    if (duplicateIds.length) {
      await getDbPool().query(`DELETE FROM customer_addresses WHERE customer_id = ? AND id IN (${duplicateIds.map(() => "?").join(",")})`, [session.customerId, ...duplicateIds]);
    }
    let favoriteItemIds: string[] = [];
    try {
      const [favoriteRows] = await getDbPool().query("SELECT menu_item_id FROM customer_favorites WHERE customer_id = ? ORDER BY created_at DESC", [session.customerId]);
      favoriteItemIds = (favoriteRows as Array<{ menu_item_id: string }>).map((row) => row.menu_item_id);
    } catch (error) {
      // The preferences migration is intentionally optional during rollout.
      console.warn("Customer favourites table is not installed yet", error);
    }
    const card = customer.crm_member_code ? {
      name: String(customer.name || "Cake Roven customer"),
      phone: String(customer.phone || session.phone),
      dob: typeof customer.dob === "string" ? customer.dob : undefined,
      memberCode: String(customer.crm_member_code),
      currentStamps: Number(customer.loyalty_stamps || 0),
      totalRewards: Number(customer.loyalty_rewards || 0),
      raw: { syncedAt: customer.loyalty_last_synced_at || null },
    } : null;
    return NextResponse.json({ authenticated: true, customer, card, addresses: dedupedAddresses, favoriteItemIds, crm: { source: card ? "mysql_snapshot" : "not_synced", lastSyncedAt: customer.loyalty_last_synced_at || null } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const databaseError = error as { code?: string; message?: string };
    if (databaseError.code === "ER_BAD_FIELD_ERROR" && /crm_member_code|loyalty_/i.test(databaseError.message || "")) {
      console.warn("Customer CRM snapshot columns are not installed; loading the basic customer session.");
      try {
        const [rows] = await getDbPool().query("SELECT id, name, phone, email, dob FROM customers WHERE id = ? LIMIT 1", [session.customerId]);
        const customer = (rows as Array<Record<string, unknown>>)[0];
        if (!customer) return NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } });
        return NextResponse.json({ authenticated: true, customer, card: null, addresses: [], favoriteItemIds: [], crm: { source: "unavailable", lastSyncedAt: null } }, { headers: { "Cache-Control": "no-store" } });
      } catch (fallbackError) { console.error("Customer session fallback failed", fallbackError); }
    }
    console.error("Customer session load failed", error); return NextResponse.json({ message: "Unable to load customer session." }, { status: 500 });
  }
}

export async function DELETE() { await clearCustomerSession(); return NextResponse.json({ ok: true }); }
