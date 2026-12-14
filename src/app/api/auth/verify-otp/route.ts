import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getDbPool } from "@/lib/db";
const hash = (code: string) => createHash("sha256").update(code).digest("hex");
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: string; otp?: string; name?: string };
    const phone = String(body.phone || "").replace(/\D/g, "").slice(-10); const otp = String(body.otp || "");
    const [rows] = await getDbPool().query("SELECT code_hash, name, expires_at, attempts FROM customer_otp_codes WHERE phone = ? LIMIT 1", [phone]); const record = (rows as Array<{ code_hash: string; name?: string; expires_at: Date; attempts: number }>)[0];
    if (!record || record.attempts >= 5 || new Date(record.expires_at).getTime() < Date.now() || hash(otp) !== record.code_hash) { await getDbPool().query("UPDATE customer_otp_codes SET attempts = attempts + 1 WHERE phone = ?", [phone]); return NextResponse.json({ message: "That verification code is incorrect or expired." }, { status: 400 }); }
    const name = String(body.name || record.name || "Cake Roven customer").trim().slice(0, 160); const id = crypto.randomUUID(); await getDbPool().query("INSERT INTO customers (id, name, phone) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name)", [id, name, phone]); await getDbPool().query("DELETE FROM customer_otp_codes WHERE phone = ?", [phone]);
    return NextResponse.json({ card: { name, phone: `+91 ${phone}`, memberCode: "", currentStamps: 0, totalRewards: 0 } });
  } catch (error) { console.error("OTP verification failed", error); return NextResponse.json({ message: "Unable to verify the code." }, { status: 500 }); }
}
