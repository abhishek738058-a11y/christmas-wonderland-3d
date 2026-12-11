import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_TEMPLATES } from "./templates";
import type { AdminOverview, CardRecord, PricingConfig, TemplateConfig } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "wonderland.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cards (
      token TEXT PRIMARY KEY,
      delete_token TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      message TEXT NOT NULL,
      template_id TEXT NOT NULL,
      font TEXT NOT NULL,
      text_align TEXT NOT NULL,
      text_size TEXT NOT NULL,
      text_color TEXT NOT NULL,
      media_token TEXT,
      photo_frame TEXT NOT NULL,
      photo_zoom REAL NOT NULL DEFAULT 1,
      photo_offset_x REAL NOT NULL DEFAULT 0,
      photo_offset_y REAL NOT NULL DEFAULT 0,
      is_private INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      shares INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      tier TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      bg_gradient TEXT NOT NULL,
      card_bg TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      text_color TEXT NOT NULL,
      particle_style TEXT NOT NULL,
      badge_text TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const existingCount = db.prepare("SELECT COUNT(*) as c FROM templates").get() as { c: number };
  if (existingCount.c === 0) {
    const insertTpl = db.prepare(`
      INSERT INTO templates (
        id, name, category, description, tier, enabled, featured,
        bg_gradient, card_bg, accent_color, text_color, particle_style, badge_text
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of DEFAULT_TEMPLATES) {
      insertTpl.run(
        t.id,
        t.name,
        t.category,
        t.description,
        t.tier,
        t.enabled ? 1 : 0,
        t.featured ? 1 : 0,
        t.bgGradient,
        t.cardBg,
        t.accentColor,
        t.textColor,
        t.particleStyle,
        t.badgeText
      );
    }
  }

  const pricingRow = db.prepare("SELECT value FROM settings WHERE key = 'pricing'").get() as { value: string } | undefined;
  if (!pricingRow) {
    db.prepare("INSERT INTO settings (key, value) VALUES ('pricing', ?)").run(
      JSON.stringify({ free: 0, premium: 49, premiumPlus: 99, currency: "INR" })
    );
  }

  dbInstance = db;
  return db;
}

export function isPaymentsConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function getPricing(): PricingConfig {
  const db = getDb();
  const row = db.prepare("SELECT value FROM settings WHERE key = 'pricing'").get() as { value: string } | undefined;
  const parsed = row ? JSON.parse(row.value) : { free: 0, premium: 49, premiumPlus: 99, currency: "INR" };
  return {
    free: Number(parsed.free ?? 0),
    premium: Number(parsed.premium ?? 49),
    premiumPlus: Number(parsed.premiumPlus ?? 99),
    currency: String(parsed.currency || "INR"),
    paymentsConfigured: isPaymentsConfigured()
  };
}

export function updatePricing(input: { free: number; premium: number; premiumPlus: number }): PricingConfig {
  const db = getDb();
  const clean = {
    free: Math.max(0, Math.round(input.free)),
    premium: Math.max(0, Math.round(input.premium)),
    premiumPlus: Math.max(0, Math.round(input.premiumPlus)),
    currency: "INR"
  };
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('pricing', ?)").run(JSON.stringify(clean));
  return { ...clean, paymentsConfigured: isPaymentsConfigured() };
}

function mapTemplateRow(r: Record<string, unknown>): TemplateConfig {
  return {
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    description: String(r.description),
    tier: r.tier as TemplateConfig["tier"],
    enabled: Boolean(r.enabled),
    featured: Boolean(r.featured),
    bgGradient: String(r.bg_gradient),
    cardBg: String(r.card_bg),
    accentColor: String(r.accent_color),
    textColor: String(r.text_color),
    particleStyle: r.particle_style as TemplateConfig["particleStyle"],
    badgeText: String(r.badge_text)
  };
}

export function listTemplates(includeDisabled = false): TemplateConfig[] {
  const db = getDb();
  const sql = includeDisabled ? "SELECT * FROM templates" : "SELECT * FROM templates WHERE enabled = 1";
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map(mapTemplateRow);
}

export function getTemplateById(id: string): TemplateConfig | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM templates WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? mapTemplateRow(row) : null;
}

export function upsertTemplate(tpl: TemplateConfig): TemplateConfig {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO templates (
      id, name, category, description, tier, enabled, featured,
      bg_gradient, card_bg, accent_color, text_color, particle_style, badge_text
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    tpl.id,
    tpl.name,
    tpl.category,
    tpl.description,
    tpl.tier,
    tpl.enabled ? 1 : 0,
    tpl.featured ? 1 : 0,
    tpl.bgGradient,
    tpl.cardBg,
    tpl.accentColor,
    tpl.textColor,
    tpl.particleStyle,
    tpl.badgeText
  );
  return tpl;
}

export function updateTemplateFlags(
  id: string,
  patch: Partial<Pick<TemplateConfig, "enabled" | "featured" | "tier" | "name" | "description">>
): TemplateConfig | null {
  const existing = getTemplateById(id);
  if (!existing) return null;
  const updated: TemplateConfig = {
    ...existing,
    ...patch
  };
  return upsertTemplate(updated);
}

export function createCard(input: Omit<CardRecord, "token" | "deleteToken" | "views" | "shares" | "createdAt">): CardRecord {
  const db = getDb();
  const token = crypto.randomBytes(9).toString("base64url");
  const deleteToken = crypto.randomBytes(16).toString("base64url");
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO cards (
      token, delete_token, recipient_name, sender_name, message, template_id,
      font, text_align, text_size, text_color, media_token, photo_frame,
      photo_zoom, photo_offset_x, photo_offset_y, is_private, views, shares, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)
  `).run(
    token,
    deleteToken,
    input.recipientName,
    input.senderName,
    input.message,
    input.templateId,
    input.font,
    input.textAlign,
    input.textSize,
    input.textColor,
    input.mediaToken,
    input.photoFrame,
    input.photoZoom,
    input.photoOffsetX,
    input.photoOffsetY,
    input.isPrivate ? 1 : 0,
    createdAt
  );

  return {
    ...input,
    token,
    deleteToken,
    views: 0,
    shares: 0,
    createdAt
  };
}

function mapCardRow(r: Record<string, unknown>): CardRecord {
  return {
    token: String(r.token),
    recipientName: String(r.recipient_name),
    senderName: String(r.sender_name),
    message: String(r.message),
    templateId: String(r.template_id),
    font: r.font as CardRecord["font"],
    textAlign: r.text_align as CardRecord["textAlign"],
    textSize: r.text_size as CardRecord["textSize"],
    textColor: String(r.text_color),
    mediaToken: r.media_token ? String(r.media_token) : null,
    photoFrame: r.photo_frame as CardRecord["photoFrame"],
    photoZoom: Number(r.photo_zoom),
    photoOffsetX: Number(r.photo_offset_x),
    photoOffsetY: Number(r.photo_offset_y),
    isPrivate: Boolean(r.is_private),
    views: Number(r.views),
    shares: Number(r.shares),
    createdAt: String(r.created_at)
  };
}

export function getCardByToken(token: string, incrementView = false): CardRecord | null {
  const db = getDb();
  if (incrementView) {
    db.prepare("UPDATE cards SET views = views + 1 WHERE token = ?").run(token);
  }
  const row = db.prepare("SELECT * FROM cards WHERE token = ?").get(token) as Record<string, unknown> | undefined;
  return row ? mapCardRow(row) : null;
}

export function verifyCardDeleteToken(token: string, deleteToken: string): boolean {
  const db = getDb();
  const row = db.prepare("SELECT delete_token FROM cards WHERE token = ?").get(token) as { delete_token: string } | undefined;
  if (!row) return false;
  const a = Buffer.from(row.delete_token);
  const b = Buffer.from(deleteToken);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function deleteCardByToken(token: string): string | null {
  const db = getDb();
  const row = db.prepare("SELECT media_token FROM cards WHERE token = ?").get(token) as { media_token: string | null } | undefined;
  if (!row) return null;
  db.prepare("DELETE FROM cards WHERE token = ?").run(token);
  return row.media_token;
}

export function incrementCardShare(token: string): boolean {
  const db = getDb();
  const res = db.prepare("UPDATE cards SET shares = shares + 1 WHERE token = ?").run(token);
  return Number(res.changes) > 0;
}

export function getAdminOverview(): AdminOverview {
  const db = getDb();
  const totals = db
    .prepare("SELECT COUNT(*) as totalCards, COALESCE(SUM(views),0) as totalViews, COALESCE(SUM(shares),0) as totalShares FROM cards")
    .get() as { totalCards: number; totalViews: number; totalShares: number };

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todayRow = db
    .prepare("SELECT COUNT(*) as cardsToday FROM cards WHERE created_at LIKE ?")
    .get(`${todayPrefix}%`) as { cardsToday: number };

  const recentRows = db
    .prepare("SELECT token, recipient_name, sender_name, template_id, views, shares, created_at FROM cards ORDER BY created_at DESC LIMIT 20")
    .all() as Array<Record<string, unknown>>;

  return {
    totalCards: Number(totals.totalCards),
    totalViews: Number(totals.totalViews),
    totalShares: Number(totals.totalShares),
    cardsToday: Number(todayRow.cardsToday),
    templates: listTemplates(true),
    pricing: getPricing(),
    recentCards: recentRows.map(r => ({
      token: String(r.token),
      recipientName: String(r.recipient_name),
      senderName: String(r.sender_name),
      templateId: String(r.template_id),
      views: Number(r.views),
      shares: Number(r.shares),
      createdAt: String(r.created_at)
    }))
  };
}
