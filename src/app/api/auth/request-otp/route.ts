import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getDbPool } from "@/lib/db";

const hash = (code: string) => createHash("sha256").update(code).digest("hex");
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: string; purpose?: string; name?: string };
    const phone = String(body.phone || "").replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ message: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await getDbPool().query("INSERT INTO customer_otp_codes (phone, code_hash, name, expires_at, attempts) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0) ON DUPLICATE KEY UPDATE code_hash = VALUES(code_hash), name = VALUES(name), expires_at = VALUES(expires_at), attempts = 0", [phone, hash(code), typeof body.name === "string" ? body.name.trim().slice(0, 160) : null]);
    const apiKey = process.env.FAST2SMS_API_KEY;
    const messageId = process.env.FAST2SMS_WHATSAPP_MESSAGE_ID || "52909";
    if (!apiKey) return NextResponse.json({ message: "Fast2SMS is not configured in Hostinger." }, { status: 503 });
    const response = await fetch("https://www.fast2sms.com/dev/whatsapp", { method: "POST", headers: { authorization: apiKey, "Content-Type": "application/json" }, body: JSON.stringify({ message_id: Number(messageId), numbers: phone, variables_values: code, ...(process.env.FAST2SMS_WHATSAPP_PHONE_NUMBER_ID ? { phone_number_id: process.env.FAST2SMS_WHATSAPP_PHONE_NUMBER_ID } : {}) }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.return !== true) { console.error("Fast2SMS OTP failed", result); return NextResponse.json({ message: "Fast2SMS could not send the verification code. Confirm the template is APPROVED and the WhatsApp number is connected." }, { status: 502 }); }
    return NextResponse.json({ ok: true, requestId: result.request_id });
  } catch (error) { console.error("OTP request failed", error); return NextResponse.json({ message: "Unable to request verification code." }, { status: 500 }); }
}
