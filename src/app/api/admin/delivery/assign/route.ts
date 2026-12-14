import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  const body = await request.json().catch(() => ({})) as { orderId?: string; partnerId?: string; etaMinutes?: number };
  if (!body.orderId || !body.partnerId) return NextResponse.json({ message: "Order and rider are required." }, { status: 400 });
  const connection = await getDbPool().getConnection();
  try {
    await connection.beginTransaction();
    const [partners] = await connection.query("SELECT id FROM delivery_partners WHERE id = ? AND is_active = TRUE LIMIT 1", [body.partnerId]);
    if (!(partners as Array<{ id: string }>).length) { await connection.rollback(); return NextResponse.json({ message: "This delivery partner is not active." }, { status: 400 }); }
    const minutes = Math.max(1, Math.round(Number(body.etaMinutes) || 30));
    const [result] = await connection.query("UPDATE orders SET delivery_partner_id = ?, status = 'assigned', delivery_eta_minutes = ?, estimated_delivery_time = ? WHERE id = ? AND order_type = 'delivery' AND status = 'ready'", [body.partnerId, minutes, `${minutes} minutes`, body.orderId]);
    if ((result as { affectedRows: number }).affectedRows !== 1) { await connection.rollback(); return NextResponse.json({ message: "This order is no longer ready for assignment." }, { status: 409 }); }
    await connection.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, 'assigned', 'Assigned to delivery partner')", [body.orderId]);
    await connection.commit(); return NextResponse.json({ ok: true });
  } catch (error) { await connection.rollback(); console.error("Delivery assignment failed", error); return NextResponse.json({ message: "Unable to assign delivery partner." }, { status: 500 }); } finally { connection.release(); }
}
