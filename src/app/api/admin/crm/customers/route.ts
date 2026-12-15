import { NextResponse } from "next/server";
import { getCrmServiceAuthorization, requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

const CRM_API_BASE = process.env.CRM_API_BASE || process.env.CRM_API_BASE_URL || process.env.NEXT_PUBLIC_CRM_API_BASE || "https://cakeroven-crm-backend.onrender.com";
let cachedRecords: { payload: Record<string, unknown>; expiresAt: number } | null = null;

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  let authorization: string | null = null;
  try { authorization = await getCrmServiceAuthorization(); } catch (error) { console.error("CRM automatic login failed", error); }
  if (!authorization) return NextResponse.json({ records: [], configured: false, message: "CRM credentials are not configured on the server. Add CRM_ADMIN_USERNAME and CRM_ADMIN_PASSWORD in Hostinger." }, { status: 200, headers: { "Cache-Control": "no-store, private" } });
  if (cachedRecords && cachedRecords.expiresAt > Date.now()) return NextResponse.json(cachedRecords.payload, { status: 200, headers: { "Cache-Control": "private, max-age=15" } });

  try {
    const response = await fetch(`${CRM_API_BASE.replace(/\/$/, "")}/api/admin/customers`, {
      headers: { authorization, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return NextResponse.json({ records: [], configured: true, message: typeof data?.message === "string" ? data.message : `CRM returned HTTP ${response.status}.` }, { status: response.status, headers: { "Cache-Control": "no-store, private" } });
    const payload = { ...data, configured: true } as Record<string, unknown>;
    cachedRecords = { payload, expiresAt: Date.now() + 30_000 };
    return NextResponse.json(payload, { status: 200, headers: { "Cache-Control": "private, max-age=15" } });
  } catch (error) {
    console.error("CRM customers proxy failed", error);
    return NextResponse.json({ message: "The CRM service is offline or still waking up." }, { status: 502 });
  }
}
