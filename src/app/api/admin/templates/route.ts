import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { updateTemplateFlags, upsertTemplate } from "@/lib/db";
import type { TemplateConfig } from "@/lib/types";

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      id?: string;
      enabled?: boolean;
      featured?: boolean;
      tier?: TemplateConfig["tier"];
      name?: string;
      description?: string;
    };
    if (!body.id) {
      return NextResponse.json({ error: "Template id is required." }, { status: 400 });
    }
    const updated = updateTemplateFlags(body.id, {
      ...(typeof body.enabled === "boolean" ? { enabled: body.enabled } : {}),
      ...(typeof body.featured === "boolean" ? { featured: body.featured } : {}),
      ...(body.tier ? { tier: body.tier } : {}),
      ...(body.name ? { name: body.name.trim() } : {}),
      ...(body.description ? { description: body.description.trim() } : {})
    });
    if (!updated) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }
    return NextResponse.json({ template: updated });
  } catch {
    return NextResponse.json({ error: "Invalid template update." }, { status: 400 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<TemplateConfig>;
    const name = String(body.name ?? "").trim();
    const id = String(body.id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
    if (!id || !name) {
      return NextResponse.json({ error: "Template id and name are required." }, { status: 400 });
    }
    const created = upsertTemplate({
      id,
      name,
      category: String(body.category ?? "Custom Edition").trim(),
      description: String(body.description ?? "Bespoke holiday greeting design.").trim(),
      tier: body.tier === "premium" || body.tier === "premium_plus" ? body.tier : "free",
      enabled: body.enabled ?? true,
      featured: body.featured ?? false,
      bgGradient: String(body.bgGradient ?? "linear-gradient(145deg, #071326 0%, #102a4a 100%)"),
      cardBg: String(body.cardBg ?? "#0a1c36"),
      accentColor: String(body.accentColor ?? "#e8c468"),
      textColor: String(body.textColor ?? "#fcf8ef"),
      particleStyle: body.particleStyle ?? "gold",
      badgeText: String(body.badgeText ?? "Custom")
    });
    return NextResponse.json({ template: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create template." }, { status: 400 });
  }
}
