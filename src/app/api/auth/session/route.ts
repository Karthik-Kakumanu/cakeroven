import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { clearCustomerSession, readCustomerSession } from "@/lib/customer-auth";
import { lookupCrmCustomer } from "@/lib/customer-crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await readCustomerSession();
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
  try {
    const [rows] = await getDbPool().query("SELECT id, name, phone, email, dob FROM customers WHERE id = ? LIMIT 1", [session.customerId]);
    const customer = (rows as Array<Record<string, unknown>>)[0];
    if (!customer) { clearCustomerSession(); return NextResponse.json({ authenticated: false }, { status: 401 }); }
    const card = await lookupCrmCustomer(session.phone);
    return NextResponse.json({ authenticated: true, customer, card }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { console.error("Customer session load failed", error); return NextResponse.json({ message: "Unable to load customer session." }, { status: 500 }); }
}

export async function DELETE() { clearCustomerSession(); return NextResponse.json({ ok: true }); }
