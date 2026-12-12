import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (value: unknown) => typeof value === "string" ? value.trim() : "";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ message: "Invalid enquiry." }, { status: 400 });
  const type = body.type === "party" ? "party" : "cake";
  const name = text(body.name);
  const phone = text(body.phone).replace(/\D/g, "").slice(-10);
  if (!name || phone.length !== 10) return NextResponse.json({ message: "Name and a valid 10-digit phone number are required." }, { status: 400 });
  try {
    const pool = getDbPool();
    const customerId = crypto.randomUUID();
    await pool.query("INSERT INTO customers (id, name, phone, email) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = ?, email = ?", [customerId, name, phone, text(body.email) || null, name, text(body.email) || null]);
    const [customerRows] = await pool.query("SELECT id FROM customers WHERE phone = ? LIMIT 1", [phone]);
    const savedCustomerId = (customerRows as Array<{ id: string }>)[0]?.id || customerId;
    if (type === "party") {
      const date = text(body.eventDate);
      const guests = Math.max(1, Number(body.guestCount) || 1);
      if (!date) return NextResponse.json({ message: "Event date is required." }, { status: 400 });
      await pool.query("INSERT INTO party_bookings (id, customer_id, customer_name, customer_phone, booking_date, guest_count, occasion, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [crypto.randomUUID(), savedCustomerId, name, phone, date, guests, text(body.occasion) || null, text(body.message) || null]);
    } else {
      await pool.query("INSERT INTO cake_enquiries (id, customer_id, customer_name, customer_phone, occasion, event_date, servings, design_notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [crypto.randomUUID(), savedCustomerId, name, phone, text(body.occasion) || null, text(body.eventDate) || null, Number(body.servings) || null, text(body.message) || null]);
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Enquiry creation failed", error);
    return NextResponse.json({ message: "Unable to save your enquiry right now." }, { status: 500 });
  }
}
