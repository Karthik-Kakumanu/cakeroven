import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";
import { dedupeCustomerAddresses } from "@/lib/customer-address";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CustomerRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  dob: string | null;
  created_at: string;
  updated_at: string;
  order_count: number;
  total_spend_paise: number;
  last_order_at: string | null;
  crm_customer_id?: string | null;
  crm_member_code?: string | null;
  loyalty_stamps?: number;
  loyalty_rewards?: number;
  loyalty_last_synced_at?: string | null;
};

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const pool = getDbPool();
    const [customerRows] = await pool.query(`
      SELECT c.id, c.name, c.phone, c.email, c.dob, c.created_at, c.updated_at,
        c.crm_customer_id, c.crm_member_code, c.loyalty_stamps, c.loyalty_rewards, c.loyalty_last_synced_at,
        COUNT(DISTINCT o.id) AS order_count,
        COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'rejected') THEN o.total_paise ELSE 0 END), 0) AS total_spend_paise,
        MAX(o.created_at) AS last_order_at
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id, c.name, c.phone, c.email, c.dob, c.created_at, c.updated_at
      ORDER BY c.updated_at DESC
      LIMIT 500
    `);

    const customers = customerRows as CustomerRow[];
    if (!customers.length) return NextResponse.json({ customers: [] }, { headers: { "Cache-Control": "no-store" } });

    const ids = customers.map((customer) => customer.id);
    const placeholders = ids.map(() => "?").join(", ");
    const [addressRows] = await pool.query(
      `SELECT id, customer_id, tag, flat, street, landmark, city, pincode, latitude, longitude, accuracy_meters, location_source, is_default, created_at, updated_at
       FROM customer_addresses WHERE customer_id IN (${placeholders}) ORDER BY is_default DESC, updated_at DESC`,
      ids,
    );
    const [orderRows] = await pool.query(
      `SELECT o.id, o.customer_id, o.order_number, o.status, o.order_type, o.customer_name, o.customer_phone,
        o.delivery_address, o.total_paise, o.payment_method, o.payment_status, o.estimated_delivery_time,
        o.created_at, o.updated_at,
        COALESCE(JSON_ARRAYAGG(JSON_OBJECT('name', oi.item_name, 'quantity', oi.quantity, 'itemTotalPaise', oi.item_total_paise)), JSON_ARRAY()) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.customer_id IN (${placeholders})
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT 1000`,
      ids,
    );

    const addresses = addressRows as Array<Record<string, unknown>>;
    const duplicateIds: string[] = [];
    const dedupedByCustomer = new Map<string, Array<Record<string, unknown>>>();
    for (const customer of customers) {
      const result = dedupeCustomerAddresses(addresses.filter((address) => address.customer_id === customer.id));
      dedupedByCustomer.set(customer.id, result.kept);
      duplicateIds.push(...result.duplicates.map((address) => address.id).filter((id): id is string => typeof id === "string"));
    }
    if (duplicateIds.length) {
      await pool.query(`DELETE FROM customer_addresses WHERE id IN (${duplicateIds.map(() => "?").join(",")})`, duplicateIds);
    }
    const orders = orderRows as Array<Record<string, unknown>>;
    return NextResponse.json({
      customers: customers.map((customer) => ({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        dob: customer.dob,
        crmCustomerId: customer.crm_customer_id || null,
        crmMemberCode: customer.crm_member_code || null,
        loyaltyStamps: Number(customer.loyalty_stamps || 0),
        loyaltyRewards: Number(customer.loyalty_rewards || 0),
        loyaltyLastSyncedAt: customer.loyalty_last_synced_at,
        createdAt: customer.created_at,
        updatedAt: customer.updated_at,
        orderCount: Number(customer.order_count || 0),
        totalSpendPaise: Number(customer.total_spend_paise || 0),
        lastOrderAt: customer.last_order_at,
        addresses: dedupedByCustomer.get(customer.id) || [],
        orders: orders.filter((order) => order.customer_id === customer.id),
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin customers GET failed", error);
    const databaseError = error as { code?: string; message?: string };
    const migrationRequired = databaseError.code === "ER_BAD_FIELD_ERROR" && /dob/i.test(databaseError.message || "");
    return NextResponse.json({
      message: migrationRequired
        ? "Customer profile migration is required. Import database/customer-profile-migration.sql in Hostinger phpMyAdmin."
        : "Unable to load customer profiles and order history.",
    }, { status: 500 });
  }
}
