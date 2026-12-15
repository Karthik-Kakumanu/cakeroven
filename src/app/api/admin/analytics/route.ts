import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const date = new URL(request.url).searchParams.get("date") || new Date().toISOString().slice(0, 10);

  try {
    const pool = getDbPool();
    const [daily] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day,
              COUNT(*) AS orders,
              COALESCE(SUM(total_paise), 0) AS revenue_paise
       FROM orders
       WHERE created_at >= DATE_SUB(?, INTERVAL 13 DAY)
         AND created_at < DATE_ADD(?, INTERVAL 1 DAY)
         AND status NOT IN ('cancelled', 'rejected')
       GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
       ORDER BY day`,
      [date, date],
    );
    const [statuses] = await pool.query(
      `SELECT status, COUNT(*) AS count
       FROM orders
       WHERE DATE(created_at) = ?
       GROUP BY status
       ORDER BY count DESC`,
      [date],
    );
    const [products] = await pool.query(
      `SELECT oi.item_name AS name,
              SUM(oi.quantity) AS quantity,
              COALESCE(SUM(oi.item_total_paise), 0) AS revenue_paise
       FROM order_items oi
       INNER JOIN orders o ON o.id = oi.order_id
       WHERE o.created_at >= DATE_SUB(?, INTERVAL 30 DAY)
         AND o.created_at < DATE_ADD(?, INTERVAL 1 DAY)
         AND o.status NOT IN ('cancelled', 'rejected')
       GROUP BY oi.item_name
       ORDER BY quantity DESC, revenue_paise DESC
       LIMIT 8`,
      [date, date],
    );

    return NextResponse.json({ daily, statuses, products, selectedDate: date }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin analytics failed", error);
    return NextResponse.json({ error: "Unable to load analytics." }, { status: 500 });
  }
}
