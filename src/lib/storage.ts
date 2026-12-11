import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

interface DetectedMime {
  ext: "jpg" | "png" | "webp";
  mime: "image/jpeg" | "image/png" | "image/webp";
}

export function detectImageMagicBytes(buf: Buffer): DetectedMime | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: "png", mime: "image/png" };
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

export function saveValidatedImage(buf: Buffer): { mediaToken: string; mime: string } {
  if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be between 1 byte and 4 MB.");
  }
  const detected = detectImageMagicBytes(buf);
  if (!detected) {
    throw new Error("Unsupported or invalid image format. Only JPG, PNG, and WebP are allowed.");
  }

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const randomId = crypto.randomBytes(14).toString("base64url");
  const mediaToken = `${randomId}.${detected.ext}`;
  const fullPath = path.join(UPLOAD_DIR, mediaToken);
  fs.writeFileSync(fullPath, buf);
  return { mediaToken, mime: detected.mime };
}

export function readStoredImage(mediaToken: string): { buffer: Buffer; mime: string } | null {
  if (!/^[A-Za-z0-9_-]{12,40}\.(jpg|png|webp)$/.test(mediaToken)) {
    return null;
  }
  const fullPath = path.join(UPLOAD_DIR, mediaToken);
  if (!fs.existsSync(fullPath)) return null;
  const buffer = fs.readFileSync(fullPath);
  const ext = mediaToken.split(".").pop();
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return { buffer, mime };
}

export function deleteStoredImage(mediaToken: string | null): void {
  if (!mediaToken || !/^[A-Za-z0-9_-]{12,40}\.(jpg|png|webp)$/.test(mediaToken)) return;
  const fullPath = path.join(UPLOAD_DIR, mediaToken);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}
