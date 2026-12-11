import { NextResponse } from "next/server";
import { issueAdminToken } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const configuredUsername = process.env.ADMIN_USERNAME;
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredUsername || !configuredPassword) return NextResponse.json({ message: "Admin credentials are not configured on the server." }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { username?: string; password?: string };
  if (body.username !== configuredUsername || body.password !== configuredPassword) return NextResponse.json({ message: "Invalid admin credentials." }, { status: 401 });
  return NextResponse.json({ token: issueAdminToken(configuredUsername), username: configuredUsername });
}
