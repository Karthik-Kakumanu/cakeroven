import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";
import { sendAdminPushAlert, stopPendingOrderPushReminder } from "@/lib/web-push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const statuses = new Set(["accepted", "preparing", "ready", "assigned", "picked-up", "out-for-delivery", "delivery-issue", "delivered", "completed", "rejected", "cancelled"]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await params;
  const body = await request.json().catch(() => null) as { status?: string; rejectionReason?: string; estimatedDeliveryTime?: string; addMinutes?: number } | null;
  if (!body?.status || !statuses.has(body.status)) return NextResponse.json({ message: "Invalid order status." }, { status: 400 });
  const pool = getDbPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let eta = body.estimatedDeliveryTime?.trim() || null;
    if (body.addMinutes && Number.isFinite(Number(body.addMinutes))) { const [currentRows] = await connection.query("SELECT estimated_delivery_time FROM orders WHERE id = ? FOR UPDATE", [id]); const current = String((currentRows as Array<{ estimated_delivery_time?: string }>)[0]?.estimated_delivery_time || "0"); const base = Number(current.match(/\d+/)?.[0] || 0); eta = `${base + Math.max(1, Math.round(Number(body.addMinutes)))} minutes`; }
    const [result] = await connection.query(`UPDATE orders SET status = ?, rejection_reason = ?, estimated_delivery_time = COALESCE(?, estimated_delivery_time) WHERE id = ?`, [body.status, body.rejectionReason?.trim() || null, eta, id]);
    if ((result as { affectedRows: number }).affectedRows !== 1) { await connection.rollback(); return NextResponse.json({ message: "Order not found." }, { status: 404 }); }
    await connection.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)", [id, body.status, body.rejectionReason?.trim() || null]);
    await connection.commit();
    stopPendingOrderPushReminder(id);
    try {
      const [pendingRows] = await pool.query("SELECT COUNT(*) AS count FROM orders WHERE status = 'placed'");
      const pendingCount = Number((pendingRows as Array<{ count?: number }>)[0]?.count || 0);
      if (pendingCount === 0) {
        void sendAdminPushAlert({
          type: "ORDERS_CLEARED",
          orderId: id,
          title: "Pending orders cleared",
          body: "All incoming orders have been handled.",
          pendingCount: 0,
          url: "/admin?tab=orders",
        }).catch(() => undefined);
      }
    } catch {
      // Non-fatal if push notification clearing cannot run.
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    console.error("Admin order update failed", error);
    return NextResponse.json({ message: "Unable to update the order." }, { status: 500 });
  } finally { connection.release(); }
}
