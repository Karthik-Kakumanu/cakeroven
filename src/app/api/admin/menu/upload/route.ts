import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || !MIME_EXTENSIONS[file.type]) {
      return NextResponse.json({ message: "Please choose a JPG, PNG, WEBP or AVIF image." }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ message: "Image must be 5 MB or smaller." }, { status: 400 });
    }

    const filename = `menu-${crypto.randomUUID()}.${MIME_EXTENSIONS[file.type]}`;
    const uploadDirectory = path.join(process.cwd(), "public", "uploads", "menu");
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ imageUrl: `/uploads/menu/${filename}` }, { status: 201 });
  } catch (error) {
    console.error("Admin menu image upload failed", error);
    return NextResponse.json({ message: "Unable to upload this image." }, { status: 500 });
  }
}
