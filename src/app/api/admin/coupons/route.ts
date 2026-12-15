import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

type CouponInput = { code?: unknown; title?: unknown; description?: unknown; discountType?: unknown; discountValue?: unknown; minOrderPaise?: unknown; maxOrderPaise?: unknown; maxDiscountPaise?: unknown; isActive?: unknown; startsAt?: unknown; endsAt?: unknown };

function nullableNumber(value: unknown) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.round(number) : NaN;
}

function normalize(body: CouponInput) {
  const code = String(body.code ?? "").trim().toUpperCase();
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const discountType = body.discountType === "percentage" || body.discountType === "flat" ? body.discountType : "";
  const discountValue = Number(body.discountValue);
  const minOrderPaise = nullableNumber(body.minOrderPaise) ?? 0;
  const maxOrderPaise = nullableNumber(body.maxOrderPaise);
  const maxDiscountPaise = nullableNumber(body.maxDiscountPaise);
  if (!/^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code)) throw new Error("Code must be 3–40 characters using letters, numbers, _ or -.");
  if (!title || title.length > 160 || !description || description.length > 255) throw new Error("Title and description are required.");
  if (!discountType || !Number.isFinite(discountValue) || discountValue <= 0) throw new Error("Enter a valid discount.");
  if (discountType === "percentage" && discountValue > 100) throw new Error("Percentage discount cannot exceed 100%.");
  if (![minOrderPaise, maxOrderPaise, maxDiscountPaise].every((value) => value === null || Number.isSafeInteger(value))) throw new Error("Order values must be valid amounts.");
  if (maxOrderPaise !== null && maxOrderPaise < minOrderPaise) throw new Error("Maximum order value must be greater than the minimum.");
  return { code, title, description, discountType, discountValue: discountType === "flat" ? Math.round(discountValue) : discountValue, minOrderPaise, maxOrderPaise, maxDiscountPaise, isActive: body.isActive === undefined ? true : body.isActive === true, startsAt: body.startsAt ? String(body.startsAt) : null, endsAt: body.endsAt ? String(body.endsAt) : null };
}

const SELECT = "SELECT code, title, description, discount_type, discount_value, min_order_paise, max_order_paise, max_discount_paise, is_active, starts_at, ends_at, created_at, updated_at FROM coupons ORDER BY is_active DESC, min_order_paise ASC, code ASC";

export async function GET(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const [rows] = await getDbPool().query(SELECT); return NextResponse.json({ coupons: rows }); }
  catch (error) { console.error("Admin coupons GET failed", error); return NextResponse.json({ message: "Unable to load coupons." }, { status: 500 }); }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const coupon = normalize(await request.json() as CouponInput); await getDbPool().query("INSERT INTO coupons (code, title, description, discount_type, discount_value, min_order_paise, max_order_paise, max_discount_paise, is_active, starts_at, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [coupon.code, coupon.title, coupon.description, coupon.discountType, coupon.discountValue, coupon.minOrderPaise, coupon.maxOrderPaise, coupon.maxDiscountPaise, coupon.isActive, coupon.startsAt, coupon.endsAt]); return NextResponse.json({ coupon }, { status: 201 }); }
  catch (error) { console.error("Admin coupons POST failed", error); return NextResponse.json({ message: error instanceof Error ? error.message : "Unable to create coupon." }, { status: 400 }); }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const body = await request.json() as CouponInput & { originalCode?: unknown }; const originalCode = String(body.originalCode ?? body.code ?? "").trim().toUpperCase(); const coupon = normalize(body); await getDbPool().query("UPDATE coupons SET code=?, title=?, description=?, discount_type=?, discount_value=?, min_order_paise=?, max_order_paise=?, max_discount_paise=?, is_active=?, starts_at=?, ends_at=? WHERE code=?", [coupon.code, coupon.title, coupon.description, coupon.discountType, coupon.discountValue, coupon.minOrderPaise, coupon.maxOrderPaise, coupon.maxDiscountPaise, coupon.isActive, coupon.startsAt, coupon.endsAt, originalCode]); return NextResponse.json({ coupon }); }
  catch (error) { console.error("Admin coupons PATCH failed", error); return NextResponse.json({ message: error instanceof Error ? error.message : "Unable to update coupon." }, { status: 400 }); }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const body = await request.json() as { code?: unknown }; const code = String(body.code ?? "").trim().toUpperCase(); if (!code) return NextResponse.json({ message: "Coupon code is required." }, { status: 400 }); await getDbPool().query("DELETE FROM coupons WHERE code=?", [code]); return NextResponse.json({ ok: true }); }
  catch (error) { console.error("Admin coupons DELETE failed", error); return NextResponse.json({ message: "Unable to delete coupon." }, { status: 500 }); }
}
