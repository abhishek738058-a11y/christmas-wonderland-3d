import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES, saveValidatedImage } from "@/lib/storage";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Image exceeds 4 MB limit." }, { status: 413 });
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = saveValidatedImage(buffer);
    return NextResponse.json({
      mediaToken: saved.mediaToken,
      mime: saved.mime,
      previewUrl: `/api/media/${saved.mediaToken}`
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
