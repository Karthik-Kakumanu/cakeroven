import { NextResponse } from "next/server";

const CRM_API_BASE_URL = process.env.CRM_API_BASE_URL || "https://cakeroven-crm-backend.onrender.com";

const inflightLookups = new Map<string, Promise<{ status: number; body: Record<string, unknown> }>>();

function normalizePhone(value: unknown) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits.slice(-10);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json({ message: "Enter a valid 10-digit mobile number." }, { status: 400 });
    }

    let pending = inflightLookups.get(phone);
    if (!pending) {
      pending = (async () => {
        try {
          const response = await fetch(`${CRM_API_BASE_URL.replace(/\/$/, "")}/api/customer/login-by-phone`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ phone }),
            cache: "no-store",
            signal: AbortSignal.timeout(12000),
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            return {
              status: response.status === 404 ? 404 : 502,
              body: { message: data.message || "No loyalty account was found for this number." },
            };
          }
          return { status: 200, body: { card: data.card, source: "cakeroven-crm" } };
        } finally {
          inflightLookups.delete(phone);
        }
      })();
      inflightLookups.set(phone, pending);
    }

    const result = await pending;
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (error) {
    console.error("CRM loyalty lookup failed:", error);
    return NextResponse.json(
      { message: "The CRM loyalty backend is offline or still waking up. Open the CRM backend health URL, wait for it to respond, then retry." },
      { status: 502 },
    );
  }
}
