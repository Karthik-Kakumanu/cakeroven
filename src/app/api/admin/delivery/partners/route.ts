import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";
import { hashDeliveryPassword } from "@/lib/delivery-server";
export const runtime = "nodejs";
export async function GET(request: Request) { const auth = await requireAdmin(request); if (auth.response) return auth.response; const [rows] = await getDbPool().query("SELECT id, name, phone, username, vehicle_type, vehicle_number, is_active, last_latitude, last_longitude, last_accuracy_meters, last_location_at FROM delivery_partners ORDER BY name"); return NextResponse.json({ partners: rows }); }
export async function POST(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  const body = await request.json().catch(() => ({})) as { name?: string; phone?: string; username?: string; password?: string; vehicleType?: string; vehicleNumber?: string };
  if (!body.name?.trim() || !body.phone?.trim() || !body.username?.trim() || !body.password || body.password.length < 8) return NextResponse.json({ message: "Name, phone, username, and an 8-character password are required." }, { status: 400 });
  try { const id = crypto.randomUUID(); await getDbPool().query("INSERT INTO delivery_partners (id, name, phone, username, password_hash, vehicle_type, vehicle_number) VALUES (?, ?, ?, ?, ?, ?, ?)", [id, body.name.trim(), body.phone.trim(), body.username.trim(), hashDeliveryPassword(body.password), body.vehicleType?.trim() || null, body.vehicleNumber?.trim() || null]); return NextResponse.json({ ok: true, id }, { status: 201 }); } catch (error) { console.error("Delivery partner creation failed", error); return NextResponse.json({ message: "Unable to create rider. Username or phone may already exist." }, { status: 409 }); }
}
