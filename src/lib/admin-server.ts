import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

const CRM_API_BASE = process.env.CRM_API_BASE || process.env.CRM_API_BASE_URL || process.env.NEXT_PUBLIC_CRM_API_BASE || "https://cakeroven-crm-backend.onrender.com";
let serviceAuthorization: { value: string; expiresAt: number } | null = null;
const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function adminSecret() {
  return process.env.ADMIN_SESSION_SECRET || "change-this-admin-session-secret";
}

function signAdminPayload(payload: string) {
  return createHmac("sha256", adminSecret()).update(payload).digest("base64url");
}

export function issueAdminToken(username: string) {
  const payload = Buffer.from(JSON.stringify({ username, exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS })).toString("base64url");
  return `${payload}.${signAdminPayload(payload)}`;
}

function verifyAdminToken(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = signAdminPayload(payload);
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { username?: string; exp?: number };
    return parsed.username && parsed.exp && parsed.exp > Math.floor(Date.now() / 1000) ? parsed : null;
  } catch { return null; }
}

export async function getCrmServiceAuthorization() {
  const username = process.env.CRM_ADMIN_USERNAME;
  const password = process.env.CRM_ADMIN_PASSWORD;
  if (!username || !password) return null;
  if (serviceAuthorization && serviceAuthorization.expiresAt > Date.now()) return serviceAuthorization.value;

  const response = await fetch(`${CRM_API_BASE.replace(/\/$/, "")}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ username, password }),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const data = (await response.json().catch(() => ({}))) as { token?: string };
  if (!response.ok || !data.token) throw new Error("CRM service login failed.");
  serviceAuthorization = { value: `Bearer ${data.token}`, expiresAt: Date.now() + 45 * 60 * 1000 };
  return serviceAuthorization.value;
}

export async function requireAdmin(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return { authorization: null, username: null, response: NextResponse.json({ message: "Admin authentication required." }, { status: 401 }) };
  }

  const token = authorization.slice("Bearer ".length);
  const verified = verifyAdminToken(token);
  if (!verified) return { authorization: null, username: null, response: NextResponse.json({ message: "Admin session expired." }, { status: 401 }) };
  return { authorization, username: verified.username ?? "admin", response: null };
}
