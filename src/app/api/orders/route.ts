import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { isSameCustomerAddress } from "@/lib/customer-address";
import { sendAdminPushAlert, startPendingOrderPushReminder } from "@/lib/web-push";
import { ensureOrderReviewsTable } from "@/lib/reviews-server";
import { STORE_CONFIG } from "@/store/store-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function text(value: unknown) { return typeof value === "string" ? value.trim() : ""; }
function money(value: unknown) { return Number.isFinite(Number(value)) ? Math.max(0, Math.round(Number(value) * 100)) : 0; }

const orderSelect = `SELECT o.*, dp.name AS rider_name, dp.phone AS rider_phone, dp.vehicle_type AS rider_vehicle_type, dp.vehicle_number AS rider_vehicle_number, dp.last_latitude AS rider_latitude, dp.last_longitude AS rider_longitude, dp.last_accuracy_meters AS rider_accuracy, dp.last_location_at AS rider_location_at, r.rating AS review_rating, r.tags AS review_tags, r.comment AS review_comment, r.created_at AS review_created_at, COALESCE(JSON_ARRAYAGG(JSON_OBJECT('id', oi.id, 'menuItemId', oi.menu_item_id, 'name', oi.item_name, 'unitPricePaise', oi.unit_price_paise, 'quantity', oi.quantity, 'selectedSize', oi.selected_size, 'selectedCustomizations', oi.selected_customizations, 'specialInstructions', oi.special_instructions, 'itemTotalPaise', oi.item_total_paise)), JSON_ARRAY()) AS items FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id LEFT JOIN order_reviews r ON r.order_id = o.id`;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const ids = (params.get("ids") || "").split(",").map((id) => id.trim()).filter((id) => /^[0-9a-z-]{6,}$/i.test(id)).slice(0, 50);
  const phone = (params.get("phone") || "").replace(/\D/g, "").slice(-10);
  if (!ids.length || phone.length !== 10) return NextResponse.json({ orders: [] });
  try {
    const pool = getDbPool();
    await ensureOrderReviewsTable(pool);
    const placeholders = ids.map(() => "?").join(", ");
    const [rows] = await pool.query(`${orderSelect} WHERE o.id IN (${placeholders}) AND o.customer_phone = ? GROUP BY o.id ORDER BY o.created_at DESC`, [...ids, phone]);
    return NextResponse.json({ orders: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Customer orders GET failed", error);
    return NextResponse.json({ message: "Unable to refresh order status." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ message: "Invalid order payload." }, { status: 400 });

  const customer = (body.customer && typeof body.customer === "object" ? body.customer : {}) as Record<string, unknown>;
  const address = (customer.deliveryAddress && typeof customer.deliveryAddress === "object" ? customer.deliveryAddress : null) as Record<string, unknown> | null;
  const items = Array.isArray(body.items) ? body.items as Array<Record<string, unknown>> : [];
  const itemCount = items.reduce((total, item) => total + Math.max(1, Number(item.quantity) || 1), 0);
  const preparationMinutes = itemCount <= 2 ? 20 : itemCount <= 4 ? 25 : itemCount <= 6 ? 30 : itemCount <= 10 ? 45 : 60;
  const orderId = text(body.id) || crypto.randomUUID();
  const orderNumber = text(body.orderNumber) || `CR-${Math.floor(1000 + Math.random() * 9000)}`;
  const name = text(customer.name);
  const phone = text(customer.phone).replace(/\D/g, "").slice(-10);
  const orderType = body.orderType === "pickup" ? "pickup" : "delivery";
  const requestedPaymentMethod = text(body.paymentMethod);
  const paymentMethod = requestedPaymentMethod || (STORE_CONFIG.cashOnDelivery ? "cod" : "");
  if (!name || phone.length !== 10 || items.length === 0) return NextResponse.json({ message: "Customer name, valid phone number, and at least one item are required." }, { status: 400 });
  if (paymentMethod !== "cod" || !STORE_CONFIG.cashOnDelivery) return NextResponse.json({ message: "The selected payment method is not available. Please choose Cash on Delivery." }, { status: 400 });
  if (orderType === "delivery" && (!address || !text(address.flat) || !text(address.street) || !text(address.city) || !text(address.pincode))) return NextResponse.json({ message: "Complete delivery address is required." }, { status: 400 });

  const pool = getDbPool();
  const connection = await pool.getConnection();
  let transactionStarted = false;
  let queryStep = "begin transaction";
  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const customerId = crypto.randomUUID();
    queryStep = "save customer";
    await connection.query(
      `INSERT INTO customers (id, name, phone, email) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = ?, email = ?`,
      [customerId, name, phone, text(customer.email) || null, name, text(customer.email) || null],
    );
    queryStep = "find customer";
    const [customerRows] = await connection.query("SELECT id FROM customers WHERE phone = ? LIMIT 1", [phone]);
    const savedCustomerId = (customerRows as Array<{ id: string }>)[0]?.id || customerId;
    if (orderType === "delivery" && address) {
      queryStep = "save customer address";
      const [savedAddressRows] = await connection.query(
        `SELECT id, tag, flat, street, landmark, city, pincode, latitude, longitude, is_default AS isDefault
         FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC, updated_at DESC`,
        [savedCustomerId],
      );
      const savedAddresses = savedAddressRows as Array<Record<string, unknown>>;
      const matchingAddresses = savedAddresses.filter((savedAddress) => isSameCustomerAddress(savedAddress, address));
      const matchingAddress = matchingAddresses[0];
      const tag = ["Home", "Work", "Friends", "Other"].includes(text(address.tag)) ? text(address.tag) : "Home";
      const values = [tag, text(address.flat), text(address.street), text(address.landmark) || null, text(address.city), text(address.pincode), address.latitude ?? null, address.longitude ?? null, text(address.locationSource) || null];

      if (matchingAddress?.id) {
        await connection.query(
          `UPDATE customer_addresses
           SET tag = ?, flat = ?, street = ?, landmark = ?, city = ?, pincode = ?, latitude = ?, longitude = ?, location_source = ?, is_default = TRUE
           WHERE id = ? AND customer_id = ?`,
          [...values, matchingAddress.id, savedCustomerId],
        );
        const duplicateIds = matchingAddresses.slice(1).map((row) => row.id).filter((id): id is string => typeof id === "string");
        if (duplicateIds.length) {
          await connection.query(`DELETE FROM customer_addresses WHERE customer_id = ? AND id IN (${duplicateIds.map(() => "?").join(",")})`, [savedCustomerId, ...duplicateIds]);
        }
      } else {
        await connection.query(
          `INSERT INTO customer_addresses (id, customer_id, tag, flat, street, landmark, city, pincode, latitude, longitude, location_source, is_default)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), savedCustomerId, ...values, savedAddresses.length === 0],
        );
      }
    }
    queryStep = "save order";
    await connection.query(
      `INSERT INTO orders (id, order_number, customer_id, status, order_type, customer_name, customer_phone, customer_email, delivery_address, subtotal_paise, delivery_fee_paise, packaging_fee_paise, tax_paise, discount_paise, delivery_tip_paise, coupon_code, total_paise, special_instructions, payment_method, payment_status, estimated_delivery_time)
       VALUES (?, ?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)` ,
      [orderId, orderNumber, savedCustomerId, orderType, name, phone, text(customer.email) || null, address ? JSON.stringify(address) : null, money(body.subtotal), money(body.deliveryFee), money(body.packagingFee), money(body.tax), money(body.discount), money(body.deliveryTip), text(body.couponCode) || null, money(body.total), text(body.specialInstructions) || null, paymentMethod, `${preparationMinutes} minutes`],
    );
    for (const item of items) {
      const menuItem = (item.menuItem && typeof item.menuItem === "object" ? item.menuItem : {}) as Record<string, unknown>;
      queryStep = "save order item";
      await connection.query(
        `INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price_paise, quantity, selected_size, selected_customizations, special_instructions, item_total_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, text(menuItem.id) || "unknown", text(menuItem.name) || "Menu item", money(menuItem.price), Math.max(1, Number(item.quantity) || 1), item.selectedSize ? JSON.stringify(item.selectedSize) : null, item.selectedCustomizations ? JSON.stringify(item.selectedCustomizations) : null, text(item.specialInstructions) || null, money(item.itemTotal)],
      );
    }
    queryStep = "save order status history";
    await connection.query("INSERT INTO order_status_history (order_id, status, note) VALUES (?, 'placed', 'Order received from website')", [orderId]);
    queryStep = "commit transaction";
    await connection.commit();
    const itemSummary = items
      .slice(0, 3)
      .map((item) => {
        const menuItem = (item.menuItem && typeof item.menuItem === "object" ? item.menuItem : {}) as Record<string, unknown>;
        return `${Math.max(1, Number(item.quantity) || 1)}× ${text(menuItem.name) || "Item"}`;
      })
      .join(", ");
    const totalRupees = Math.round(money(body.total) / 100);
    const pushPayload = {
      type: "NEW_ORDER" as const,
      orderId,
      orderNumber,
      title: `New ${orderType === "delivery" ? "Delivery" : "Pickup"} #${orderNumber} · ₹${totalRupees}`,
      body: `${name}: ${itemCount} item(s) — ${itemSummary}${items.length > 3 ? "…" : ""}. Tap to Accept/Reject.`,
      url: `/admin?tab=orders&orderId=${encodeURIComponent(orderId)}`,
    };
    void sendAdminPushAlert(pushPayload).catch(() => undefined);
    startPendingOrderPushReminder(pushPayload);
    return NextResponse.json({ ok: true, orderId, orderNumber }, { status: 201 });
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    const databaseError = error as { code?: string; errno?: number; sqlMessage?: string; message?: string };
    const errorId = `order_${Date.now().toString(36)}`;
    console.error("Order creation failed", {
      errorId,
      queryStep,
      code: databaseError.code,
      errno: databaseError.errno,
      message: databaseError.message,
      sqlMessage: databaseError.sqlMessage,
    });
    return NextResponse.json({ message: "Unable to save the order. Please try again.", errorId }, { status: 500 });
  } finally { connection.release(); }
}
