import { NextResponse } from "next/server";
import { getPricing, listTemplates } from "@/lib/db";

export async function GET() {
  try {
    const templates = listTemplates(false);
    const pricing = getPricing();
    return NextResponse.json({ templates, pricing });
  } catch (err) {
    console.error("GET /api/templates error:", err);
    return NextResponse.json({ error: "Failed to load templates" }, { status: 500 });
  }
}
