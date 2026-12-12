import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const [rows] = await getDbPool().query("SELECT id, asset_type, title, file_url, alt_text, is_visible, sort_order, created_at FROM media_assets ORDER BY sort_order, created_at DESC"); return NextResponse.json({ items: rows }); }
  catch { return NextResponse.json({ message: "Unable to load media records." }, { status: 500 }); }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try {
    const body = await request.json() as Record<string, unknown>; const url = String(body.fileUrl || "").trim(); const title = String(body.title || "Untitled asset").trim(); const type = String(body.assetType || "cake");
    if (!url || !["cake", "menu", "cafe", "banner", "video"].includes(type)) return NextResponse.json({ message: "A valid Cloudinary URL and asset type are required." }, { status: 400 });
    const id = crypto.randomUUID(); await getDbPool().query("INSERT INTO media_assets (id, asset_type, title, file_url, alt_text, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)", [id, type, title.slice(0, 180), url, body.altText ? String(body.altText).slice(0, 255) : null, body.isVisible === false ? 0 : 1, Number(body.sortOrder || 0)]);
    return NextResponse.json({ id }, { status: 201 });
  } catch { return NextResponse.json({ message: "Unable to save the media record." }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const body = await request.json() as Record<string, unknown>; const id = String(body.id || ""); if (!id) return NextResponse.json({ message: "Media ID is required." }, { status: 400 }); await getDbPool().query("UPDATE media_assets SET is_visible = ?, title = COALESCE(?, title), sort_order = COALESCE(?, sort_order) WHERE id = ?", [body.isVisible === false ? 0 : 1, body.title ? String(body.title).slice(0, 180) : null, body.sortOrder === undefined ? null : Number(body.sortOrder), id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ message: "Unable to update the media record." }, { status: 500 }); }
}
