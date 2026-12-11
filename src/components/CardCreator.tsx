"use client";

import { useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  Lock,
  Mail,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Upload
} from "lucide-react";
import CardPreview3D, { downloadCardAsPng } from "./CardPreview3D";
import { MESSAGE_SUGGESTIONS } from "@/lib/templates";
import type { CardFont, PhotoFrame, PricingConfig, TemplateConfig, TextAlign } from "@/lib/types";

interface CardCreatorProps {
  templates: TemplateConfig[];
  pricing: PricingConfig;
  selectedTemplateId: string;
  onSelectTemplate: (id: string) => void;
}

const EMOJIS = ["🎄", "✨", "❄️", "🎁", "❤️", "🌟", "🎅", "🥂"];
const TEXT_COLORS = ["#fcf8ef", "#fff1c2", "#ffd6d6", "#bfe8ff", "#1b2029"];

export default function CardCreator({
  templates,
  pricing,
  selectedTemplateId,
  onSelectTemplate
}: CardCreatorProps) {
  const [recipientName, setRecipientName] = useState("Anjali");
  const [senderName, setSenderName] = useState("Aarav");
  const [message, setMessage] = useState(MESSAGE_SUGGESTIONS[0]);
  const [font, setFont] = useState<CardFont>("cormorant");
  const [textAlign, setTextAlign] = useState<TextAlign>("center");
  const [textSize, setTextSize] = useState<"sm" | "md" | "lg">("md");
  const [textColor, setTextColor] = useState("#fcf8ef");

  const [mediaToken, setMediaToken] = useState<string | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoFrame, setPhotoFrame] = useState<PhotoFrame>("gold-filigree");
  const [photoZoom, setPhotoZoom] = useState(1);
  const [photoOffsetX, setPhotoOffsetX] = useState(0);
  const [photoOffsetY, setPhotoOffsetY] = useState(0);
  const [isPrivate, setIsPrivate] = useState(false);

  const [isOpenPreview, setIsOpenPreview] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [generatedCard, setGeneratedCard] = useState<{
    token: string;
    deleteToken: string;
    fullUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleTemplateSwitch = (tpl: TemplateConfig) => {
    onSelectTemplate(tpl.id);
    setTextColor(tpl.textColor);
    setErrorMsg(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMsg("Please upload a JPG, PNG, or WebP photograph.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg("Photo must be 4 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setMediaToken(data.mediaToken);
      setPhotoPreviewUrl(data.previewUrl);
      triggerToast("Photograph added to your card!");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to upload photograph.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    setMediaToken(null);
    setPhotoPreviewUrl(null);
    setPhotoZoom(1);
    setPhotoOffsetX(0);
    setPhotoOffsetY(0);
  };

  const handleGenerateLink = async () => {
    setErrorMsg(null);
    if (!recipientName.trim()) {
      setErrorMsg("Please enter the recipient's name.");
      return;
    }
    if (!senderName.trim()) {
      setErrorMsg("Please enter your sender name.");
      return;
    }
    if (!message.trim()) {
      setErrorMsg("Please write a Christmas message.");
      return;
    }
    if (activeTemplate.tier !== "free" && !pricing.paymentsConfigured) {
      setErrorMsg(
        `"${activeTemplate.name}" is a ${activeTemplate.badgeText} design. Real payment integration (Razorpay) must be configured in server env to unlock paid templates—please choose any of our 6 luxury Free designs below.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          senderName: senderName.trim(),
          message: message.trim(),
          templateId: activeTemplate.id,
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
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate link");

      const fullUrl = `${window.location.origin}${data.path}`;
      setGeneratedCard({
        token: data.token,
        deleteToken: data.deleteToken,
        fullUrl
      });
      triggerToast("Your unique Christmas link is ready!");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not generate link.");
    } finally {
      setSubmitting(false);
    }
  };

  const trackShare = async () => {
    if (!generatedCard) return;
    fetch(`/api/cards/${generatedCard.token}/share`, { method: "POST" }).catch(() => {});
  };

  const handleCopy = async () => {
    if (!generatedCard) return;
    await navigator.clipboard.writeText(generatedCard.fullUrl);
    setCopied(true);
    trackShare();
    triggerToast("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (!generatedCard || !navigator.share) return;
    try {
      await navigator.share({
        title: `Christmas Surprise for ${recipientName}`,
        text: `Hey ${recipientName}, open your personalized 3D Christmas greeting card!`,
        url: generatedCard.fullUrl
      });
      trackShare();
    } catch {}
  };

  const handleDeleteGenerated = async () => {
    if (!generatedCard) return;
    try {
      const res = await fetch(`/api/cards/${generatedCard.token}`, {
        method: "DELETE",
        headers: { "x-delete-token": generatedCard.deleteToken }
      });
      if (res.ok) {
        setGeneratedCard(null);
        triggerToast("Card deleted permanently.");
      }
    } catch {}
  };

  const previewData = {
    recipientName,
    senderName,
    message,
    font,
    textAlign,
    textSize,
    textColor,
    photoUrl: photoPreviewUrl,
    photoFrame,
    photoZoom,
    photoOffsetX,
    photoOffsetY
  };

  return (
    <div id="creator" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">
          Interactive Card Studio
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 gold-foil-text">
          Craft Your Personalized 3D Card
        </h2>
        <p className="text-sm sm:text-base text-slate-300 mt-3">
          Personalize names, upload a photograph, choose a luxury design, and generate a permanent shareable surprise link in under two minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: CREATOR CONTROLS */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-8 space-y-6">
          {/* A & B: NAMES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#e8c468] mb-1.5">
                Recipient Name
              </label>
              <input
                type="text"
                maxLength={60}
                value={recipientName}
                onChange={e => setRecipientName(e.target.value)}
                placeholder="e.g., Anjali"
                className="w-full rounded-xl bg-black/35 border border-white/15 px-4 py-3 text-sm text-white focus:border-[#e8c468] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#e8c468] mb-1.5">
                Sender Name
              </label>
              <input
                type="text"
                maxLength={60}
                value={senderName}
                onChange={e => setSenderName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-black/35 border border-white/15 px-4 py-3 text-sm text-white focus:border-[#e8c468] outline-none"
              />
            </div>
          </div>

          {/* C: CUSTOM MESSAGE EDITOR */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#e8c468]">
                Custom Christmas Message
              </label>
              <span className="text-[11px] text-slate-400">{message.length}/600</span>
            </div>
            <textarea
              rows={4}
              maxLength={600}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Write something magical for this Christmas..."
              className="w-full rounded-xl bg-black/35 border border-white/15 px-4 py-3 text-sm text-white focus:border-[#e8c468] outline-none resize-y"
            />

            {/* Suggestions + Emojis */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {MESSAGE_SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setMessage(s)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#e8c468]/20 border border-white/10 text-slate-300 hover:text-[#fff1c2] transition cursor-pointer"
                >
                  Suggestion {i + 1}
                </button>
              ))}
              {EMOJIS.map(em => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setMessage(prev => `${prev}${em}`)}
                  className="text-xs px-2 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 cursor-pointer"
                >
                  {em}
                </button>
              ))}
            </div>

            {/* Typography Toolbar */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <select
                value={font}
                onChange={e => setFont(e.target.value as CardFont)}
                aria-label="Message font"
                className="rounded-lg bg-black/40 border border-white/15 px-2.5 py-2 text-xs text-white outline-none"
              >
                <option value="cormorant">Editorial Serif</option>
                <option value="playfair">Playfair Display</option>
                <option value="script">Handwritten Script</option>
                <option value="manrope">Modern Sans</option>
              </select>

              <select
                value={textSize}
                onChange={e => setTextSize(e.target.value as "sm" | "md" | "lg")}
                aria-label="Message size"
                className="rounded-lg bg-black/40 border border-white/15 px-2.5 py-2 text-xs text-white outline-none"
              >
                <option value="sm">Size: Small</option>
                <option value="md">Size: Medium</option>
                <option value="lg">Size: Large</option>
              </select>

              <div className="flex items-center justify-around rounded-lg bg-black/40 border border-white/15 px-1">
                {(["left", "center", "right"] as TextAlign[]).map(align => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => setTextAlign(align)}
                    aria-label={`Align ${align}`}
                    className={`p-1.5 rounded cursor-pointer ${
                      textAlign === align ? "bg-[#e8c468] text-black" : "text-slate-300"
                    }`}
                  >
                    {align === "left" && <AlignLeft className="w-3.5 h-3.5" />}
                    {align === "center" && <AlignCenter className="w-3.5 h-3.5" />}
                    {align === "right" && <AlignRight className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-center gap-1.5 rounded-lg bg-black/40 border border-white/15 px-2">
                {TEXT_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTextColor(c)}
                    aria-label={`Text color ${c}`}
                    style={{ backgroundColor: c }}
                    className={`w-4 h-4 rounded-full border cursor-pointer ${
                      textColor === c ? "ring-2 ring-[#e8c468] scale-110" : "border-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* D: PHOTO UPLOAD & CROP/FRAME */}
          <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#e8c468] flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4" /> Personal Photograph (JPG, PNG, WebP · max 4MB)
              </span>
              {photoPreviewUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-xs text-rose-300 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Photo
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer transition">
                <Upload className="w-3.5 h-3.5 text-[#e8c468]" />
                <span>{uploading ? "Uploading..." : photoPreviewUrl ? "Change Photo" : "Upload Photo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              <select
                value={photoFrame}
                onChange={e => setPhotoFrame(e.target.value as PhotoFrame)}
                aria-label="Photo frame style"
                className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none"
              >
                <option value="gold-filigree">Frame: Gold Filigree</option>
                <option value="circular">Frame: Circular</option>
                <option value="rounded">Frame: Soft Rounded</option>
                <option value="polaroid">Frame: Polaroid White</option>
              </select>
            </div>

            {photoPreviewUrl && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-[11px] text-slate-300">
                <label className="flex flex-col gap-1">
                  <span>Zoom ({photoZoom.toFixed(2)}x)</span>
                  <input
                    type="range"
                    min="1"
                    max="2.2"
                    step="0.05"
                    value={photoZoom}
                    onChange={e => setPhotoZoom(Number(e.target.value))}
                    className="accent-[#e8c468]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span>Horizontal ({photoOffsetX}%)</span>
                  <input
                    type="range"
                    min="-35"
                    max="35"
                    step="1"
                    value={photoOffsetX}
                    onChange={e => setPhotoOffsetX(Number(e.target.value))}
                    className="accent-[#e8c468]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span>Vertical ({photoOffsetY}%)</span>
                  <input
                    type="range"
                    min="-35"
                    max="35"
                    step="1"
                    value={photoOffsetY}
                    onChange={e => setPhotoOffsetY(Number(e.target.value))}
                    className="accent-[#e8c468]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* E: 8 CARD DESIGNS */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#e8c468] mb-2.5">
              Select Card Design ({templates.length} Luxury Themes)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {templates.map(tpl => {
                const selected = tpl.id === activeTemplate.id;
                const locked = tpl.tier !== "free" && !pricing.paymentsConfigured;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleTemplateSwitch(tpl)}
                    className={`relative text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      selected
                        ? "border-[#e8c468] bg-[#e8c468]/15 shadow-[0_0_20px_rgba(232,196,104,0.2)]"
                        : "border-white/10 bg-black/25 hover:border-white/30"
                    }`}
                  >
                    <div
                      className="h-9 rounded-lg mb-2 border border-white/15 flex items-center justify-end px-2"
                      style={{ background: tpl.bgGradient }}
                    >
                      {locked && <Lock className="w-3.5 h-3.5 text-[#e8c468]" />}
                    </div>
                    <p className="text-[11.5px] font-semibold leading-tight text-white line-clamp-1">
                      {tpl.name}
                    </p>
                    <span className="text-[10px] text-[#e8c468] opacity-90">{tpl.badgeText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={e => setIsPrivate(e.target.checked)}
              className="accent-[#e8c468] w-4 h-4"
            />
            <span>Hide from search engines (private unlisted surprise link)</span>
          </label>

          {errorMsg && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-3 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={handleGenerateLink}
            className="gold-btn w-full py-4 rounded-2xl font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{submitting ? "Generating Your Unique Card Link..." : "Generate My Christmas Link"}</span>
          </button>

          {/* GENERATED SUCCESS PANEL */}
          {generatedCard && (
            <div className="rounded-2xl bg-emerald-950/50 border border-[#e8c468]/50 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#e8c468]">
                    Magical Link Generated!
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Anyone with this unique token link can open the surprise on any device.
                  </p>
                </div>
                <a
                  href={generatedCard.fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#fff1c2] underline flex items-center gap-1"
                >
                  Open Surprise <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="rounded-xl bg-black/45 border border-white/15 px-3.5 py-2.5 text-xs font-mono text-[#fff1c2] break-all select-all">
                {generatedCard.fullUrl}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="gold-btn py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy Link"}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `🎄 Hey ${recipientName}! I created a 3D personalized Christmas surprise for you: ${generatedCard.fullUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackShare}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> WhatsApp
                </a>

                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(generatedCard.fullUrl)}&text=${encodeURIComponent(
                    `🎄 Christmas Surprise for ${recipientName}!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackShare}
                  className="py-2.5 px-3 rounded-xl bg-sky-600/80 hover:bg-sky-600 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Telegram
                </a>

                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(generatedCard.fullUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackShare}
                  className="py-2.5 px-3 rounded-xl bg-blue-600/80 hover:bg-blue-600 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  Facebook
                </a>

                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    `Merry Christmas, ${recipientName}!`
                  )}&body=${encodeURIComponent(
                    `Open your personalized 3D Christmas card here: ${generatedCard.fullUrl}`
                  )}`}
                  onClick={trackShare}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>

                <button
                  type="button"
                  onClick={() => {
                    downloadCardAsPng(previewData, activeTemplate);
                    trackShare();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download PNG
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 gap-2 flex-wrap">
                {typeof navigator !== "undefined" && "share" in navigator && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="text-xs text-[#e8c468] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Native Device Share
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDeleteGenerated}
                  className="text-xs text-rose-300 hover:underline flex items-center gap-1 cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete This Card
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: LIVE 3D CARD PREVIEW */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center">
          <div className="mb-3 flex items-center gap-2 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live 3D Card Preview · Updates Instantly</span>
          </div>
          <CardPreview3D
            data={previewData}
            template={activeTemplate}
            isOpen={isOpenPreview}
            onToggleOpen={() => setIsOpenPreview(p => !p)}
          />
        </div>
      </div>

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#09172e]/95 border border-[#e8c468] text-xs font-semibold text-[#fff1c2] shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
