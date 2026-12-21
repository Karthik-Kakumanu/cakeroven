import { NextResponse } from "next/server";
import { lookupCrmCustomer } from "@/lib/customer-crm";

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

    const card = await lookupCrmCustomer(phone);
    if (!card) return NextResponse.json({ message: "No loyalty account was found for this number." }, { status: 404, headers: { "Cache-Control": "no-store, private" } });
    return NextResponse.json({ card, source: "hostinger-mysql" }, {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (error) {
    console.error("Local loyalty lookup failed:", error);
    return NextResponse.json(
      { message: "Unable to load loyalty data from the website database." },
      { status: 500 },
    );
  }
}
