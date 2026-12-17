import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-server";
import { getVapidConfig, sendAdminPushAlert } from "@/lib/web-push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  const { configured, missingVars } = getVapidConfig();
  if (!configured) {
    return NextResponse.json(
      {
        ok: false,
        message: `Missing server environment variable(s): ${missingVars.join(", ")}. Add them in Hostinger and restart the server.`,
      },
      { status: 503 },
    );
  }

  try {
    const result = await sendAdminPushAlert({
      type: "NEW_ORDER",
      orderNumber: "TEST",
      title: "Cake Roven Test Order Alert",
      body: "Test alert across all logged-in admin devices. Tap to open Admin.",
      url: "/admin?tab=orders",
    });
    return NextResponse.json({
      ok: result.sent > 0,
      sent: result.sent,
      totalSubscriptions: result.totalSubscriptions,
      failedStatuses: result.failedStatuses,
    });
  } catch (error) {
    console.error("Admin test push failed", error);
    return NextResponse.json({ ok: false, message: "Unable to send test push notification." }, { status: 500 });
  }
}
