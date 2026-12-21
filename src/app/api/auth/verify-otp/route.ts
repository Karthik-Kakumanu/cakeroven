import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getDbPool } from "@/lib/db";
import { normalizeCustomerPhone, setCustomerSession } from "@/lib/customer-auth";
import { lookupCrmCustomer } from "@/lib/customer-crm";
import { ensureCustomerMemberCode } from "@/lib/member-code";
const hash = (code: string) => createHash("sha256").update(code).digest("hex");
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: string; otp?: string; name?: string; dob?: string; purpose?: string };
    const phone = normalizeCustomerPhone(body.phone); const otp = String(body.otp || "");
    if (phone.length !== 10 || otp.length < 4) return NextResponse.json({ message: "Enter a valid phone number and verification code." }, { status: 400 });
    const [rows] = await getDbPool().query("SELECT code_hash, name, expires_at, attempts FROM customer_otp_codes WHERE phone = ? LIMIT 1", [phone]); const record = (rows as Array<{ code_hash: string; name?: string; expires_at: Date; attempts: number }>)[0];
    if (!record || record.attempts >= 5 || new Date(record.expires_at).getTime() < Date.now() || hash(otp) !== record.code_hash) { await getDbPool().query("UPDATE customer_otp_codes SET attempts = attempts + 1 WHERE phone = ?", [phone]); return NextResponse.json({ message: "That verification code is incorrect or expired." }, { status: 400 }); }
    const crmCard = await lookupCrmCustomer(phone);
    const wasExistingLoyaltyMember = Boolean(crmCard);
    const purpose = body.purpose === "signup" ? "signup" : "signin";
    const suppliedDob = /^\d{4}-\d{2}-\d{2}$/.test(String(body.dob || "")) ? String(body.dob) : null;
    const crmDob = crmCard?.dob && /^\d{4}-\d{2}-\d{2}$/.test(crmCard.dob) ? crmCard.dob : null;
    const effectiveDob = suppliedDob || crmDob;
    const pool = getDbPool();
    const [existingRows] = await pool.query("SELECT id, name, phone, email, dob FROM customers WHERE phone = ? LIMIT 1", [phone]);
    const existingCustomer = (existingRows as Array<Record<string, unknown>>)[0];
    if (purpose === "signin" && !existingCustomer) {
      await pool.query("DELETE FROM customer_otp_codes WHERE phone = ?", [phone]);
      return NextResponse.json({ message: "This mobile number is not registered. Choose Create account to join Cake Roven." }, { status: 404 });
    }
    const suppliedName = String(body.name || record.name || "").trim().slice(0, 160);
    const name = (crmCard?.name || suppliedName || "Cake Roven customer").slice(0, 160);
    const id = crypto.randomUUID();
    await pool.query("INSERT INTO customers (id, name, phone, dob) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = IF(? <> '', ?, name), dob = COALESCE(?, dob)", [id, name, phone, effectiveDob, crmCard ? "" : name, name, effectiveDob]);
    const [customerRows] = await pool.query("SELECT id, name, phone, email, dob, crm_member_code, loyalty_stamps, loyalty_rewards FROM customers WHERE phone = ? LIMIT 1", [phone]);
    const customer = (customerRows as Array<Record<string, unknown>>)[0];
    const memberCode = await ensureCustomerMemberCode(String(customer.id));
    const [linkedRows] = await pool.query("SELECT id, name, phone, email, dob, crm_member_code, loyalty_stamps, loyalty_rewards FROM customers WHERE id = ? LIMIT 1", [customer.id]);
    const linkedCustomer = (linkedRows as Array<Record<string, unknown>>)[0];
    await pool.query("DELETE FROM customer_otp_codes WHERE phone = ?", [phone]); await setCustomerSession(String(customer.id), phone);
    const card = crmCard || { name: String(linkedCustomer.name || name), phone: `+91 ${phone}`, memberCode, currentStamps: Number(linkedCustomer.loyalty_stamps || 0), totalRewards: Number(linkedCustomer.loyalty_rewards || 0) };
    return NextResponse.json({ card, customer: { ...linkedCustomer, name: crmCard?.name || linkedCustomer.name }, existingCrmCustomer: wasExistingLoyaltyMember, welcomeMessage: wasExistingLoyaltyMember ? "Welcome back to Cake Roven. Your loyalty benefits are ready." : "Welcome to Cake Roven! Your Sweet Club membership has been created." });
  } catch (error) { console.error("OTP verification failed", error); return NextResponse.json({ message: "Unable to verify the code." }, { status: 500 }); }
}
