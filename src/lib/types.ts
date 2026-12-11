export type TextAlign = "left" | "center" | "right";

export type CardFont = "playfair" | "script" | "cormorant" | "manrope";

export type PhotoFrame = "rounded" | "circular" | "gold-filigree" | "polaroid";

export interface TemplateConfig {
  id: string;
  name: string;
  category: string;
  description: string;
  tier: "free" | "premium" | "premium_plus";
  enabled: boolean;
  featured: boolean;
  bgGradient: string;
  cardBg: string;
  accentColor: string;
  textColor: string;
  particleStyle: "gold" | "snow" | "hearts" | "aurora" | "royal";
  badgeText: string;
}

export interface PricingConfig {
  free: number;
  premium: number;
  premiumPlus: number;
  currency: string;
  paymentsConfigured: boolean;
}

export interface CardRecord {
  token: string;
  deleteToken?: string;
  recipientName: string;
  senderName: string;
  message: string;
  templateId: string;
  font: CardFont;
  textAlign: TextAlign;
  textSize: "sm" | "md" | "lg";
  textColor: string;
  mediaToken: string | null;
  photoFrame: PhotoFrame;
  photoZoom: number;
  photoOffsetX: number;
  photoOffsetY: number;
  isPrivate: boolean;
  views: number;
  shares: number;
  createdAt: string;
}

export interface AdminOverview {
  totalCards: number;
  totalViews: number;
  totalShares: number;
  cardsToday: number;
  templates: TemplateConfig[];
  pricing: PricingConfig;
  recentCards: Array<{
    token: string;
    recipientName: string;
    senderName: string;
    templateId: string;
    views: number;
    shares: number;
    createdAt: string;
  }>;
}
