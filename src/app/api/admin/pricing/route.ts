import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { updatePricing } from "@/lib/db";

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { free?: number; premium?: number; premiumPlus?: number };
    const pricing = updatePricing({
      free: Number(body.free ?? 0),
      premium: Number(body.premium ?? 49),
      premiumPlus: Number(body.premiumPlus ?? 99)
    });
    return NextResponse.json({ pricing });
  } catch {
    return NextResponse.json({ error: "Invalid pricing payload." }, { status: 400 });
  }
}
