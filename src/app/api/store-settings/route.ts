import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [rows] = await getDbPool().query("SELECT opening_time, closing_time, manual_override, closed_message FROM store_settings WHERE id = 1 LIMIT 1") as [{ opening_time: string; closing_time: string; manual_override: "automatic" | "open" | "closed"; closed_message: string }[], unknown];
    const settings = rows[0];
    if (!settings) throw new Error("missing settings");
    const indiaParts = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const current = Number(indiaParts.find((part) => part.type === "hour")?.value || 0) * 60 + Number(indiaParts.find((part) => part.type === "minute")?.value || 0);
    const toMinutes = (value: string) => { const [hours, minutes] = String(value).split(":").map(Number); return hours * 60 + minutes; };
    const opening = toMinutes(settings.opening_time);
    const closing = toMinutes(settings.closing_time);
    const withinHours = opening <= closing ? current >= opening && current < closing : current >= opening || current < closing;
    const open = settings.manual_override === "open" || (settings.manual_override === "automatic" && withinHours);
    return NextResponse.json({ open, openingTime: settings.opening_time, closingTime: settings.closing_time, timezone: "Asia/Kolkata", manualOverride: settings.manual_override, closedMessage: settings.closed_message });
  } catch { return NextResponse.json({ open: false, manualOverride: "automatic", closedMessage: "We are currently closed. Please visit again during store hours." }, { status: 503 }); }
}
