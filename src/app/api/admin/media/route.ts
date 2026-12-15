import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";
import { ensureDefaultGalleryMedia } from "@/lib/gallery-media";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const pool = getDbPool(); await ensureDefaultGalleryMedia(pool); const [rows] = await pool.query("SELECT id, asset_type, title, file_url, alt_text, is_visible, sort_order, created_at FROM media_assets WHERE asset_type IN ('cake', 'video') ORDER BY asset_type, sort_order, created_at"); return NextResponse.json({ items: rows }); }
  catch { return NextResponse.json({ message: "Unable to load media records." }, { status: 500 }); }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try {
    const body = await request.json() as Record<string, unknown>; const url = String(body.fileUrl || "").trim(); const title = String(body.title || "Untitled asset").trim(); const type = String(body.assetType || "cake");
    if (!url || !["cake", "video"].includes(type)) return NextResponse.json({ message: "A valid gallery image or video URL is required." }, { status: 400 });
    const limit = type === "video" ? 6 : 20;
    const pool = getDbPool();
    const [existing] = await pool.query("SELECT id, sort_order FROM media_assets WHERE asset_type = ? ORDER BY sort_order ASC, created_at ASC", [type]) as [{ id: string; sort_order: number }[], unknown];
    let sortOrder = Number(body.sortOrder ?? (existing.length ? Math.max(...existing.map((item) => Number(item.sort_order) || 0)) + 1 : 1));
    if (existing.length >= limit) {
      const oldest = existing[0];
      sortOrder = Number(oldest.sort_order) || 1;
      await pool.query("DELETE FROM media_assets WHERE id = ?", [oldest.id]);
    }
    const id = crypto.randomUUID();
    await pool.query("INSERT INTO media_assets (id, asset_type, title, file_url, alt_text, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)", [id, type, title.slice(0, 180), url, body.altText ? String(body.altText).slice(0, 255) : null, body.isVisible === false ? 0 : 1, sortOrder]);
    return NextResponse.json({ id, replaced: existing.length >= limit, limit }, { status: 201 });
  } catch { return NextResponse.json({ message: "Unable to save the media record." }, { status: 500 }); }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Media ID is required." }, { status: 400 });
    await getDbPool().query("DELETE FROM media_assets WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ message: "Unable to delete the media record." }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request); if (auth.response) return auth.response;
  try { const body = await request.json() as Record<string, unknown>; const id = String(body.id || ""); if (!id) return NextResponse.json({ message: "Media ID is required." }, { status: 400 }); await getDbPool().query("UPDATE media_assets SET is_visible = ?, title = COALESCE(?, title), sort_order = COALESCE(?, sort_order) WHERE id = ?", [body.isVisible === false ? 0 : 1, body.title ? String(body.title).slice(0, 180) : null, body.sortOrder === undefined ? null : Number(body.sortOrder), id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ message: "Unable to update the media record." }, { status: 500 }); }
}
