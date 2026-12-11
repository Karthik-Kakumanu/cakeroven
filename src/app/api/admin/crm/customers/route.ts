import { NextResponse } from "next/server";
import { getCrmServiceAuthorization, requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

const CRM_API_BASE = process.env.CRM_API_BASE || process.env.NEXT_PUBLIC_CRM_API_BASE || "https://cakeroven-crm-backend.onrender.com";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  let authorization: string | null = null;
  try { authorization = await getCrmServiceAuthorization(); } catch (error) { console.error("CRM automatic login failed", error); }
  if (!authorization) return NextResponse.json({ message: "CRM credentials are not configured on the server." }, { status: 503 });

  try {
    const response = await fetch(`${CRM_API_BASE.replace(/\/$/, "")}/api/admin/customers`, {
      headers: { authorization, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status, headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    console.error("CRM customers proxy failed", error);
    return NextResponse.json({ message: "The CRM service is offline or still waking up." }, { status: 502 });
  }
}
