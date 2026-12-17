import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-server";
import {
  getAdminPushSubscriptionCount,
  getVapidConfig,
  removeAdminPushSubscription,
  saveAdminPushSubscription,
} from "@/lib/web-push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  const { configured, publicKey, missingVars } = getVapidConfig();
  let subscriptionCount = 0;
  try {
    subscriptionCount = await getAdminPushSubscriptionCount();
  } catch {
    subscriptionCount = 0;
  }
  return NextResponse.json(
    { configured, publicKey: configured ? publicKey : null, missingVars, subscriptionCount },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const body = (await request.json().catch(() => null)) as {
      endpoint?: string;
      keys?: { p256dh?: string; auth?: string };
    } | null;

    const endpoint = typeof body?.endpoint === "string" ? body.endpoint.trim() : "";
    const p256dh = typeof body?.keys?.p256dh === "string" ? body.keys.p256dh.trim() : "";
    const authSecret = typeof body?.keys?.auth === "string" ? body.keys.auth.trim() : "";

    if (!endpoint || !p256dh || !authSecret) {
      return NextResponse.json({ message: "Valid push subscription keys are required." }, { status: 400 });
    }
    const parsedUrl = new URL(endpoint);
    if (parsedUrl.protocol !== "https:") {
      return NextResponse.json({ message: "Push endpoint must use HTTPS." }, { status: 400 });
    }

    await saveAdminPushSubscription({
      adminUsername: auth.username || "admin",
      endpoint,
      p256dh,
      auth: authSecret,
      userAgent: (request.headers.get("user-agent") || "").slice(0, 250) || null,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin push subscribe failed", error);
    return NextResponse.json({ message: "Unable to save admin push subscription." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const body = (await request.json().catch(() => null)) as { endpoint?: string } | null;
    const endpoint = typeof body?.endpoint === "string" ? body.endpoint.trim() : "";
    if (!endpoint) return NextResponse.json({ message: "Endpoint is required." }, { status: 400 });
    await removeAdminPushSubscription(endpoint);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin push unsubscribe failed", error);
    return NextResponse.json({ message: "Unable to remove admin push subscription." }, { status: 500 });
  }
}
