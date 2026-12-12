import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readDeliveryToken } from "@/lib/delivery-server";

export const runtime = "nodejs";
const allowed = new Set(["picked-up", "out-for-delivery", "delivered", "delivery-issue"]);

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const riderId = readDeliveryToken(request);
  if (!riderId) return NextResponse.json({ message: "Rider authentication required." }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { status?: string };
  if (!body.status || !allowed.has(body.status)) return NextResponse.json({ message: "Invalid delivery status." }, { status: 400 });
  const pool = getDbPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query("UPDATE orders SET status = ? WHERE id = ? AND delivery_partner_id = ?", [body.status, params.id, riderId]);
    if ((result as { affectedRows: number }).affectedRows !== 1) { await connection.rollback(); return NextResponse.json({ message: "Assigned order not found." }, { status: 404 }); }
    await connection.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)", [params.id, body.status, "Updated by delivery partner"]);
    await connection.commit();
    return NextResponse.json({ ok: true });
  } catch (error) { await connection.rollback(); console.error("Delivery order update failed", error); return NextResponse.json({ message: "Unable to update delivery status." }, { status: 500 }); }
  finally { connection.release(); }
}
