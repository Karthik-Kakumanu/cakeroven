import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try {
    const body = await request.json() as Record<string, unknown>;
    const override = String(body.manualOverride || "automatic");
    if (!["automatic", "open", "closed"].includes(override)) return NextResponse.json({ message: "Invalid store mode." }, { status: 400 });
    await getDbPool().query("UPDATE store_settings SET manual_override = ?, closed_message = COALESCE(?, closed_message) WHERE id = 1", [override, body.closedMessage ? String(body.closedMessage).slice(0, 255) : null]);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ message: "Unable to save store settings." }, { status: 500 }); }
}
