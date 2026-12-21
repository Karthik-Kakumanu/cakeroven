import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readCustomerSession } from "@/lib/customer-auth";
import { isSameCustomerAddress } from "@/lib/customer-address";

export const dynamic = "force-dynamic";

function asText(value: unknown) { return typeof value === "string" ? value.trim() : ""; }

export async function POST(request: Request) {
  try {
    const session = await readCustomerSession();
    if (!session) return NextResponse.json({ message: "Sign in to update your account." }, { status: 401 });
    const body = (await request.json()) as Record<string, unknown>;
    const name = asText(body.name);
    const phone = session.phone;
    const email = asText(body.email) || null;
    const dob = /^\d{4}-\d{2}-\d{2}$/.test(asText(body.dob)) ? asText(body.dob) : null;
    const avatar = asText(body.avatar).slice(0, 32) || null;
    const addresses = Array.isArray(body.addresses) ? body.addresses : [];
    if (!name || phone.length !== 10) return NextResponse.json({ message: "A name and valid 10-digit phone number are required." }, { status: 400 });

    const pool = getDbPool();
    const id = session.customerId;
    await pool.query(
      `INSERT INTO customers (id, name, phone, email, dob) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = ?, email = ?, dob = COALESCE(VALUES(dob), dob)`,
      [id, name, phone, email, dob, name, email],
    );
    try {
      await pool.query("UPDATE customers SET avatar = ? WHERE id = ?", [avatar, id]);
    } catch (error) {
      if (!/ER_BAD_FIELD_ERROR/i.test(String((error as { code?: string }).code || ""))) throw error;
    }
    const customerId = session.customerId;
    if (!customerId) throw new Error("Customer could not be saved.");

    const uniqueAddresses = addresses.filter((rawAddress, index, all) => {
      if (!rawAddress || typeof rawAddress !== "object") return false;
      const address = rawAddress as Record<string, unknown>;
      return all.findIndex((candidate) => candidate && typeof candidate === "object" && isSameCustomerAddress(address, candidate as Record<string, unknown>)) === index;
    });
    const addressIds = uniqueAddresses.map((rawAddress) => rawAddress && typeof rawAddress === "object" ? asText((rawAddress as Record<string, unknown>).id) : "").filter((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id));
    if (addressIds.length) {
      await pool.query(`DELETE FROM customer_addresses WHERE customer_id = ? AND id NOT IN (${addressIds.map(() => "?").join(",")})`, [customerId, ...addressIds]);
    } else {
      await pool.query("DELETE FROM customer_addresses WHERE customer_id = ?", [customerId]);
    }

    for (const rawAddress of uniqueAddresses) {
      if (!rawAddress || typeof rawAddress !== "object") continue;
      const address = rawAddress as Record<string, unknown>;
      const flat = asText(address.flat);
      const street = asText(address.street);
      const city = asText(address.city);
      const pincode = asText(address.pincode);
      if (!flat || !street || !city || !pincode) continue;
      const addressId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(asText(address.id)) ? asText(address.id) : crypto.randomUUID();
      await pool.query(
        `INSERT INTO customer_addresses (id, customer_id, tag, flat, street, landmark, city, pincode, latitude, longitude, accuracy_meters, location_source, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE customer_id = ?, tag = ?, flat = ?, street = ?, landmark = ?, city = ?, pincode = ?, latitude = ?, longitude = ?, accuracy_meters = ?, location_source = ?, is_default = ?`,
        [addressId, customerId, ["Home", "Work", "Friends", "Other"].includes(asText(address.tag)) ? asText(address.tag) : "Home", flat, street, asText(address.landmark) || null, city, pincode, address.latitude ?? null, address.longitude ?? null, address.accuracyMeters ?? null, address.locationSource ?? null, Boolean(address.isDefault), customerId, ["Home", "Work", "Friends", "Other"].includes(asText(address.tag)) ? asText(address.tag) : "Home", flat, street, asText(address.landmark) || null, city, pincode, address.latitude ?? null, address.longitude ?? null, address.accuracyMeters ?? null, address.locationSource ?? null, Boolean(address.isDefault)],
      );
    }
    return NextResponse.json({ customerId, savedAddresses: uniqueAddresses.length }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Customer profile sync failed", error);
    return NextResponse.json({ message: "Unable to save customer details right now." }, { status: 500 });
  }
}
