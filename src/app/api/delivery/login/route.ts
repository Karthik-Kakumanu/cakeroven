import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { issueDeliveryToken, verifyDeliveryPassword } from "@/lib/delivery-server";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { username?: string; password?: string };
  if (!body.username || !body.password) return NextResponse.json({ message: "Username and password are required." }, { status: 400 });
  const pool = getDbPool();
  const [rows] = await pool.query("SELECT id, name, username, password_hash, vehicle_type, vehicle_number FROM delivery_partners WHERE username = ? AND is_active = TRUE LIMIT 1", [body.username.trim()]);
  const rider = (rows as Array<Record<string, unknown>>)[0];
  if (!rider || !verifyDeliveryPassword(body.password, String(rider.password_hash))) return NextResponse.json({ message: "Invalid rider credentials." }, { status: 401 });
  return NextResponse.json({ token: issueDeliveryToken(String(rider.id)), rider: { id: rider.id, name: rider.name, username: rider.username, vehicleType: rider.vehicle_type, vehicleNumber: rider.vehicle_number } });
}
