import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readDeliveryToken } from "@/lib/delivery-server";

export const runtime = "nodejs";
const allowed = new Set(["picked-up", "out-for-delivery", "delivered", "delivery-issue"]);
const nextByCurrent: Record<string, string[]> = {
  assigned: ["picked-up", "delivered", "delivery-issue"],
  "picked-up": ["out-for-delivery", "delivered", "delivery-issue"],
  "out-for-delivery": ["delivered", "delivery-issue"],
  "delivery-issue": ["out-for-delivery"],
};

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const riderId = readDeliveryToken(request);
  if (!riderId) return NextResponse.json({ message: "Rider authentication required." }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => ({})) as { status?: string };
  if (!body.status || !allowed.has(body.status)) return NextResponse.json({ message: "Invalid delivery status." }, { status: 400 });
  const pool = getDbPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [currentRows] = await connection.query("SELECT status FROM orders WHERE id = ? AND delivery_partner_id = ? FOR UPDATE", [id, riderId]);
    const current = (currentRows as Array<{ status: string }>)[0];
    if (!current) { await connection.rollback(); return NextResponse.json({ message: "Assigned order not found." }, { status: 404 }); }
    if (!nextByCurrent[current.status]?.includes(body.status)) { await connection.rollback(); return NextResponse.json({ message: `This delivery is already ${current.status.replaceAll("-", " ")}.` }, { status: 409 }); }
    await connection.query("UPDATE orders SET status = ? WHERE id = ? AND delivery_partner_id = ?", [body.status, id, riderId]);
    await connection.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)", [id, body.status, "Updated by delivery partner"]);
    if (body.status === "delivered") {
      await connection.query("UPDATE delivery_partners SET last_latitude = NULL, last_longitude = NULL, last_accuracy_meters = NULL, last_location_at = NULL WHERE id = ?", [riderId]);
    }
    await connection.commit();
    return NextResponse.json({ ok: true, status: body.status }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { await connection.rollback(); console.error("Delivery order update failed", error); return NextResponse.json({ message: "Unable to update delivery status." }, { status: 500 }); }
  finally { connection.release(); }
}
