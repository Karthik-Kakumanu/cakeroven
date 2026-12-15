import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readDeliveryToken } from "@/lib/delivery-server";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const riderId = readDeliveryToken(request); if (!riderId) return NextResponse.json({ message: "Rider authentication required." }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { latitude?: number; longitude?: number; accuracy?: number };
  if (!Number.isFinite(body.latitude) || !Number.isFinite(body.longitude)) return NextResponse.json({ message: "Valid GPS coordinates are required." }, { status: 400 });
  try {
    const pool = getDbPool();
    const [result] = await pool.query("UPDATE delivery_partners SET last_latitude = ?, last_longitude = ?, last_accuracy_meters = ?, last_location_at = NOW() WHERE id = ?", [body.latitude, body.longitude, body.accuracy ?? null, riderId]);
    if ((result as { affectedRows?: number }).affectedRows !== 1) return NextResponse.json({ message: "Delivery partner not found." }, { status: 404 });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Delivery GPS update failed", error);
    return NextResponse.json({ message: "Unable to save the delivery location." }, { status: 500 });
  }
}
