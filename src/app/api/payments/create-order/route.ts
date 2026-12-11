import { NextResponse } from "next/server";
import { getPricing, isPaymentsConfigured } from "@/lib/db";

export async function POST(req: Request) {
  if (!isPaymentsConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        error: "Razorpay keys are not configured yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable paid upgrades."
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { tier?: "premium" | "premium_plus" };
    const pricing = getPricing();
    const amountInr = body.tier === "premium_plus" ? pricing.premiumPlus : pricing.premium;
    const authHeader = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountInr * 100,
        currency: "INR",
        notes: { tier: body.tier || "premium" }
      })
    });

    if (!rpRes.ok) {
      return NextResponse.json({ error: "Payment provider rejected order creation." }, { status: 502 });
    }
    const order = (await rpRes.json()) as { id: string; amount: number; currency: string };
    return NextResponse.json({
      configured: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch {
    return NextResponse.json({ error: "Unable to create payment order." }, { status: 500 });
  }
}
