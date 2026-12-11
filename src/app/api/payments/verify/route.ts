import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isPaymentsConfigured } from "@/lib/db";

export async function POST(req: Request) {
  if (!isPaymentsConfigured()) {
    return NextResponse.json(
      { error: "Payment gateway is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      tier?: "premium" | "premium_plus";
    };

    const orderId = String(body.razorpay_order_id ?? "");
    const paymentId = String(body.razorpay_payment_id ?? "");
    const signature = String(body.razorpay_signature ?? "");
    const tier = body.tier === "premium_plus" ? "premium_plus" : "premium";

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    const receiptPayload = Buffer.from(
      JSON.stringify({
        verified: true,
        tier,
        paymentId,
        exp: Date.now() + 1000 * 60 * 30
      })
    ).toString("base64url");

    const receiptSig = crypto.createHmac("sha256", secret).update(receiptPayload).digest("base64url");
    return NextResponse.json({
      verified: true,
      paymentReceiptToken: `${receiptPayload}.${receiptSig}`
    });
  } catch {
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
