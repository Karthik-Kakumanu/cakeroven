import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { readCustomerSession } from "@/lib/customer-auth";
import { ensureOrderReviewsTable, mapDbReviewToCustomerReview } from "@/lib/reviews-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getDbPool();
    await ensureOrderReviewsTable(pool);
    const [rows] = await pool.query(
      `SELECT id, order_id, order_number, customer_name, rating, tags, comment, items_summary, created_at, updated_at
       FROM order_reviews
       WHERE is_published = TRUE
       ORDER BY created_at DESC
       LIMIT 100`,
    );
    const reviews = (rows as Array<Record<string, unknown>>).map(mapDbReviewToCustomerReview);
    return NextResponse.json({ reviews }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Load customer order reviews failed", error);
    return NextResponse.json({ reviews: [] }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      orderId?: string;
      phone?: string;
      rating?: number;
      tags?: unknown;
      comment?: string;
      customerName?: string;
    } | null;

    const orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
    const rating = Math.round(Number(body?.rating));
    const tags = Array.isArray(body?.tags)
      ? body.tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 12)
      : [];
    const comment = typeof body?.comment === "string" ? body.comment.trim().slice(0, 1000) : "";
    const requestPhone = typeof body?.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";

    if (!orderId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ message: "Valid order ID and a 1–5 star rating are required." }, { status: 400 });
    }

    const pool = getDbPool();
    await ensureOrderReviewsTable(pool);
    const session = await readCustomerSession();

    const [orderRows] = await pool.query(
      `SELECT id, order_number, customer_id, customer_name, customer_phone, status
       FROM orders
       WHERE id = ?
       LIMIT 1`,
      [orderId],
    );
    const order = (orderRows as Array<{
      id: string;
      order_number: string;
      customer_id: string | null;
      customer_name: string;
      customer_phone: string;
      status: string;
    }>)[0];

    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    if (order.status !== "delivered" && order.status !== "completed") {
      return NextResponse.json({ message: "You can review an order once it is delivered." }, { status: 409 });
    }

    const orderPhone = String(order.customer_phone || "").replace(/\D/g, "").slice(-10);
    const ownsBySession = Boolean(session?.customerId && order.customer_id && session.customerId === order.customer_id);
    const ownsByPhone = Boolean(requestPhone && orderPhone && requestPhone === orderPhone);
    if (!ownsBySession && !ownsByPhone) {
      return NextResponse.json({ message: "Unable to verify order ownership for this review." }, { status: 403 });
    }

    const [itemRows] = await pool.query(
      "SELECT item_name, quantity FROM order_items WHERE order_id = ? ORDER BY id ASC LIMIT 8",
      [orderId],
    );
    const itemsSummary = (itemRows as Array<{ item_name: string; quantity: number }>)
      .map((item) => `${Math.max(1, Number(item.quantity) || 1)}× ${item.item_name}`)
      .join(", ")
      .slice(0, 480);

    const reviewerName = (typeof body?.customerName === "string" && body.customerName.trim())
      ? body.customerName.trim().slice(0, 120)
      : order.customer_name || "Cake Roven Guest";

    const reviewId = crypto.randomUUID();
    await pool.query(
      `INSERT INTO order_reviews
        (id, order_id, order_number, customer_id, customer_name, customer_phone, rating, tags, comment, items_summary, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE
         customer_name = VALUES(customer_name),
         rating = VALUES(rating),
         tags = VALUES(tags),
         comment = VALUES(comment),
         items_summary = VALUES(items_summary),
         is_published = TRUE,
         updated_at = CURRENT_TIMESTAMP`,
      [
        reviewId,
        order.id,
        order.order_number,
        order.customer_id,
        reviewerName,
        orderPhone,
        rating,
        JSON.stringify(tags),
        comment || null,
        itemsSummary || null,
      ],
    );

    const [savedRows] = await pool.query(
      `SELECT id, order_id, order_number, customer_name, rating, tags, comment, items_summary, created_at, updated_at
       FROM order_reviews
       WHERE order_id = ?
       LIMIT 1`,
      [orderId],
    );
    const savedRow = (savedRows as Array<Record<string, unknown>>)[0];

    return NextResponse.json({
      ok: true,
      review: {
        rating,
        tags,
        comment,
        createdAt: savedRow ? String(savedRow.updated_at || savedRow.created_at) : new Date().toISOString(),
      },
      publishedReview: savedRow ? mapDbReviewToCustomerReview(savedRow) : null,
    });
  } catch (error) {
    console.error("Save order review failed", error);
    return NextResponse.json({ message: "Unable to save your review right now." }, { status: 500 });
  }
}
