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

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) return NextResponse.json({ message: "Permanent image storage is not configured. Add CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET in Hostinger." }, { status: 503 });
    const upload = new FormData();
    upload.append("file", file);
    upload.append("upload_preset", uploadPreset);
    upload.append("folder", "cake-roven/menu");
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: upload });
    const data = await response.json() as { secure_url?: string; error?: { message?: string } };
    if (!response.ok || !data.secure_url) return NextResponse.json({ message: data.error?.message || "Permanent image upload failed." }, { status: 502 });
    return NextResponse.json({ imageUrl: data.secure_url }, { status: 201 });
  } catch (error) {
    console.error("Admin menu image upload failed", error);
    return NextResponse.json({ message: "Unable to upload this image." }, { status: 500 });
  }
}
