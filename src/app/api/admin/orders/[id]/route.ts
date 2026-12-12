import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const statuses = new Set(["accepted", "preparing", "ready", "assigned", "picked-up", "out-for-delivery", "delivery-issue", "delivered", "completed", "rejected", "cancelled"]);

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const body = await request.json().catch(() => null) as { status?: string; rejectionReason?: string; estimatedDeliveryTime?: string } | null;
  if (!body?.status || !statuses.has(body.status)) return NextResponse.json({ message: "Invalid order status." }, { status: 400 });
  const pool = getDbPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(`UPDATE orders SET status = ?, rejection_reason = ?, estimated_delivery_time = COALESCE(?, estimated_delivery_time) WHERE id = ?`, [body.status, body.rejectionReason?.trim() || null, body.estimatedDeliveryTime?.trim() || null, params.id]);
    if ((result as { affectedRows: number }).affectedRows !== 1) { await connection.rollback(); return NextResponse.json({ message: "Order not found." }, { status: 404 }); }
    await connection.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)", [params.id, body.status, body.rejectionReason?.trim() || null]);
    await connection.commit();
    return NextResponse.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    console.error("Admin order update failed", error);
    return NextResponse.json({ message: "Unable to update the order." }, { status: 500 });
  } finally { connection.release(); }
}
