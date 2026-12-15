import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { ensureDefaultGalleryMedia } from "@/lib/gallery-media";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getDbPool();
    await ensureDefaultGalleryMedia(pool);
    const [rows] = await pool.query(
      "SELECT id, asset_type, title, file_url, alt_text, sort_order, created_at FROM media_assets WHERE is_visible = 1 AND asset_type IN ('cake', 'video') ORDER BY asset_type, sort_order ASC, created_at ASC",
    );
    return NextResponse.json({ items: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ items: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}
