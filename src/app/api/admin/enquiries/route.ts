import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const pool = getDbPool();
    const [cakes, parties] = await Promise.all([
      pool.query("SELECT id, customer_name, customer_phone, occasion, event_date, servings, budget_paise, design_notes, status, quote_paise, admin_notes, created_at FROM cake_enquiries ORDER BY created_at DESC LIMIT 200"),
      pool.query("SELECT id, customer_name, customer_phone, booking_date, start_time, end_time, guest_count, occasion, notes, status, admin_notes, created_at FROM party_bookings ORDER BY created_at DESC LIMIT 200"),
    ]);
    return NextResponse.json({ cakeEnquiries: cakes[0], partyBookings: parties[0] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin enquiries GET failed", error);
    return NextResponse.json({ message: "Unable to load enquiries." }, { status: 500 });
  }
}
