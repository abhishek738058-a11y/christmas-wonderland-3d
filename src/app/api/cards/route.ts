import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createCard, getTemplateById, isPaymentsConfigured } from "@/lib/db";
import { readStoredImage } from "@/lib/storage";
import type { CardFont, PhotoFrame, TextAlign } from "@/lib/types";

const ALLOWED_FONTS: CardFont[] = ["playfair", "script", "cormorant", "manrope"];
const ALLOWED_ALIGNS: TextAlign[] = ["left", "center", "right"];
const ALLOWED_SIZES = ["sm", "md", "lg"] as const;
const ALLOWED_FRAMES: PhotoFrame[] = ["rounded", "circular", "gold-filigree", "polaroid"];

function verifyPaymentReceiptToken(receiptToken: string, templateTier: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !receiptToken || !receiptToken.includes(".")) return false;
  const [payloadB64, sig] = receiptToken.split(".");
  if (!payloadB64 || !sig) return false;
  const expected = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      tier?: string;
      exp?: number;
      verified?: boolean;
    };
    return Boolean(data.verified && data.tier === templateTier && typeof data.exp === "number" && data.exp > Date.now());
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const recipientName = String(body.recipientName ?? "").trim();
    const senderName = String(body.senderName ?? "").trim();
    const message = String(body.message ?? "").trim();
    const templateId = String(body.templateId ?? "luxury-golden").trim();

    if (recipientName.length < 1 || recipientName.length > 60) {
      return NextResponse.json({ error: "Recipient name must be 1–60 characters." }, { status: 400 });
    }
    if (senderName.length < 1 || senderName.length > 60) {
      return NextResponse.json({ error: "Sender name must be 1–60 characters." }, { status: 400 });
    }
    if (message.length < 1 || message.length > 600) {
      return NextResponse.json({ error: "Message must be 1–600 characters." }, { status: 400 });
    }

    const template = getTemplateById(templateId);
    if (!template || !template.enabled) {
      return NextResponse.json({ error: "Selected template is unavailable." }, { status: 400 });
    }

    // Server-side Premium Access Control
    if (template.tier !== "free") {
      if (!isPaymentsConfigured()) {
        return NextResponse.json(
          { error: "Premium templates are locked until live payment integration is configured by the administrator." },
          { status: 403 }
        );
      }
      const receiptToken = String(body.paymentReceiptToken ?? "");
      if (!verifyPaymentReceiptToken(receiptToken, template.tier)) {
        return NextResponse.json(
          { error: "Valid server-verified payment is required for this premium template." },
          { status: 402 }
        );
      }
    }

    let mediaToken: string | null = null;
    if (body.mediaToken) {
      const candidate = String(body.mediaToken).trim();
      if (!readStoredImage(candidate)) {
        return NextResponse.json({ error: "Uploaded photo token is invalid or expired." }, { status: 400 });
      }
      mediaToken = candidate;
    }

    const font = ALLOWED_FONTS.includes(body.font as CardFont) ? (body.font as CardFont) : "cormorant";
    const textAlign = ALLOWED_ALIGNS.includes(body.textAlign as TextAlign) ? (body.textAlign as TextAlign) : "center";
    const textSize = ALLOWED_SIZES.includes(body.textSize as "sm" | "md" | "lg")
      ? (body.textSize as "sm" | "md" | "lg")
      : "md";
    const rawColor = String(body.textColor ?? template.textColor);
    const textColor = /^#[0-9A-Fa-f]{6}$/.test(rawColor) ? rawColor : template.textColor;
    const photoFrame = ALLOWED_FRAMES.includes(body.photoFrame as PhotoFrame)
      ? (body.photoFrame as PhotoFrame)
      : "gold-filigree";

    const photoZoom = Math.min(2.2, Math.max(1, Number(body.photoZoom ?? 1) || 1));
    const photoOffsetX = Math.min(40, Math.max(-40, Number(body.photoOffsetX ?? 0) || 0));
    const photoOffsetY = Math.min(40, Math.max(-40, Number(body.photoOffsetY ?? 0) || 0));
    const isPrivate = Boolean(body.isPrivate);

    const created = createCard({
      recipientName,
      senderName,
      message,
      templateId: template.id,
      font,
      textAlign,
      textSize,
      textColor,
      mediaToken,
      photoFrame,
      photoZoom,
      photoOffsetX,
      photoOffsetY,
      isPrivate
    });

    return NextResponse.json(
      {
        token: created.token,
        deleteToken: created.deleteToken,
        path: `/card/${created.token}`
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/cards error:", err);
    return NextResponse.json({ error: "Unable to save greeting card." }, { status: 500 });
  }
}
