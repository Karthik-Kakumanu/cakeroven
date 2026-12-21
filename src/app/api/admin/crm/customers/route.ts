import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-server";
import { getDbPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const [rows] = await getDbPool().query(`SELECT c.id, c.name, c.phone, c.email, c.dob,
      c.crm_member_code AS memberCode, c.loyalty_stamps AS currentStamps,
      c.loyalty_rewards AS totalRewards, c.loyalty_last_synced_at AS lastActivity
      FROM customers c WHERE c.crm_member_code IS NOT NULL ORDER BY c.updated_at DESC`);
    return NextResponse.json({ records: rows, configured: true, source: "hostinger-mysql" }, { status: 200, headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    console.error("Local CRM customers query failed", error);
    return NextResponse.json({ records: [], configured: false, message: "Unable to read loyalty records from the website database." }, { status: 500, headers: { "Cache-Control": "no-store, private" } });
  }
}
