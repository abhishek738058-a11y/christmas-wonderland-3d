"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCw, Sparkles, BookOpen } from "lucide-react";
import type { CardFont, PhotoFrame, TemplateConfig, TextAlign } from "@/lib/types";

export interface CardPreviewData {
  recipientName: string;
  senderName: string;
  message: string;
  font: CardFont;
  textAlign: TextAlign;
  textSize: "sm" | "md" | "lg";
  textColor: string;
  photoUrl: string | null;
  photoFrame: PhotoFrame;
  photoZoom: number;
  photoOffsetX: number;
  photoOffsetY: number;
}

interface CardPreview3DProps {
  data: CardPreviewData;
  template: TemplateConfig;
  isOpen?: boolean;
  onToggleOpen?: () => void;
  showControls?: boolean;
}

const FONT_CLASS: Record<CardFont, string> = {
  playfair: "font-display",
  script: "font-script",
  cormorant: "font-editorial",
  manrope: "font-sans"
};

const SIZE_CLASS: Record<"sm" | "md" | "lg", string> = {
  sm: "text-sm sm:text-base",
  md: "text-base sm:text-lg",
  lg: "text-lg sm:text-xl"
};

export function downloadCardAsPng(data: CardPreviewData, template: TemplateConfig) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Card Background
  ctx.fillStyle = template.cardBg;
  ctx.fillRect(0, 0, 1200, 1600);

  const glow = ctx.createRadialGradient(600, 420, 20, 600, 420, 620);
  glow.addColorStop(0, `${template.accentColor}30`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 1600);

  // Double Gold Frame
  ctx.strokeStyle = template.accentColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(44, 44, 1112, 1512);
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, 1072, 1472);

  const finalize = () => {
    ctx.textAlign = "center";
    ctx.fillStyle = template.accentColor;
    ctx.font = "600 28px Georgia, serif";
    ctx.fillText("CHRISTMAS WONDERLAND 3D", 600, 150);

    ctx.font = "italic 66px Georgia, serif";
    ctx.fillText("Merry Christmas", 600, 240);

    ctx.fillStyle = data.textColor || template.textColor;
    ctx.font = "600 44px Georgia, serif";
    ctx.fillText(`For ${data.recipientName || "Someone Special"}`, 600, data.photoUrl ? 760 : 440);

    // Word-wrap message
    ctx.font = "400 34px Georgia, serif";
    const words = (data.message || "").split(/\s+/);
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 900) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const startY = data.photoUrl ? 860 : 560;
    lines.slice(0, 10).forEach((ln, idx) => {
      ctx.fillText(ln, 600, startY + idx * 52);
    });

    ctx.fillStyle = template.accentColor;
    ctx.font = "600 24px sans-serif";
    ctx.fillText("WITH WARMEST WISHES", 600, 1340);

    ctx.fillStyle = data.textColor || template.textColor;
    ctx.font = "italic 56px Georgia, serif";
    ctx.fillText(data.senderName || "Your Secret Santa", 600, 1420);

    const link = document.createElement("a");
    link.download = `christmas-card-${(data.recipientName || "greeting").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (data.photoUrl) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      if (data.photoFrame === "circular") {
        ctx.arc(600, 480, 185, 0, Math.PI * 2);
      } else {
        ctx.roundRect(410, 300, 380, 360, 28);
      }
      ctx.clip();
      ctx.drawImage(img, 410, 300, 380, 360);
      ctx.restore();

      ctx.strokeStyle = template.accentColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      if (data.photoFrame === "circular") {
        ctx.arc(600, 480, 185, 0, Math.PI * 2);
      } else {
        ctx.roundRect(410, 300, 380, 360, 28);
      }
      ctx.stroke();
      finalize();
    };
    img.onerror = finalize;
    img.src = data.photoUrl;
  } else {
    finalize();
  }
}

export default function CardPreview3D({
  data,
  template,
  isOpen: controlledOpen,
  onToggleOpen,
  showControls = true
}: CardPreview3DProps) {
  const [internalOpen, setInternalOpen] = useState(true);
  const [showBack, setShowBack] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const handleToggleOpen = () => {
    setShowBack(false);
    if (onToggleOpen) onToggleOpen();
    else setInternalOpen(prev => !prev);
  };

  const frameStyle = (() => {
    if (data.photoFrame === "circular") return "rounded-full aspect-square w-36 sm:w-40 mx-auto";
    if (data.photoFrame === "polaroid") return "rounded-md p-2 pb-5 bg-white shadow-xl w-44 sm:w-48 mx-auto";
    if (data.photoFrame === "gold-filigree") return "rounded-2xl p-1 ring-2 ring-offset-2 ring-offset-transparent w-44 sm:w-48 h-36 sm:h-40 mx-auto";
    return "rounded-2xl w-44 sm:w-48 h-36 sm:h-40 mx-auto";
  })();

  const isMinimalWhite = template.id === "minimal-white";

  return (
    <div className="flex flex-col items-center w-full">
      <div
        className="relative w-full max-w-[430px] min-h-[540px] flex items-center justify-center"
        style={{ perspective: "1800px" }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: -py * 10, ry: px * 12 });
        }}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      >
        <motion.div
          animate={{
            rotateX: tilt.rx,
            rotateY: (showBack ? 180 : 0) + tilt.ry
          }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full min-h-[520px]"
        >
          {/* FRONT / INSIDE LAYER */}
          <div
            style={{
              backfaceVisibility: "hidden",
              background: template.bgGradient,
              borderColor: `${template.accentColor}66`,
              color: data.textColor || template.textColor
            }}
            className="relative w-full min-h-[520px] rounded-[26px] border p-6 sm:p-8 shadow-[0_30px_80px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col justify-between"
          >
            {/* Animated Snow Overlay */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-35">
              {[12, 28, 46, 68, 84].map((left, idx) => (
                <span
                  key={left}
                  style={{ left: `${left}%`, animationDelay: `${idx * 0.7}s` }}
                  className="absolute -top-4 text-xs animate-bounce"
                >
                  ❄
                </span>
              ))}
            </div>

            {/* Inner Gold Foil Frame */}
            <div
              style={{ borderColor: `${template.accentColor}55` }}
              className="pointer-events-none absolute inset-3 rounded-[20px] border"
            />

            {/* Hinged 3D Cover Flap when Closed */}
            <motion.div
              initial={false}
              animate={{
                rotateY: isOpen ? -168 : 0,
                opacity: isOpen ? 0 : 1,
                pointerEvents: isOpen ? "none" : "auto"
              }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: "left center",
                transformStyle: "preserve-3d",
                background: template.bgGradient,
                borderColor: template.accentColor
              }}
              className="absolute inset-0 z-20 rounded-[26px] border-2 p-8 flex flex-col items-center justify-center text-center shadow-2xl"
            >
              <span
                style={{ color: template.accentColor }}
                className="text-[11px] font-semibold uppercase tracking-[0.28em] mb-3"
              >
                {template.category}
              </span>
              <div
                style={{ borderColor: `${template.accentColor}77` }}
                className="w-20 h-20 rounded-full border flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(232,196,104,0.25)]"
              >
                <Sparkles style={{ color: template.accentColor }} className="w-8 h-8" />
              </div>
              <h3
                style={{ color: template.accentColor }}
                className="font-script text-5xl mb-3"
              >
                Merry Christmas
              </h3>
              <p className="font-editorial italic text-lg opacity-85 mb-6">
                Specially crafted for{" "}
                <span className="font-semibold not-italic underline decoration-dotted underline-offset-4">
                  {data.recipientName || "Someone Special"}
                </span>
              </p>
              <button
                type="button"
                onClick={handleToggleOpen}
                className="gold-btn px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Open Card ✦
              </button>
            </motion.div>

            {/* Inside Page Content */}
            <div className="relative z-10 flex flex-col flex-1 justify-between pt-2">
              <div className="text-center">
                <div
                  style={{ color: template.accentColor }}
                  className="text-[10px] font-bold uppercase tracking-[0.3em] mb-1"
                >
                  {template.name}
                </div>
                <h4
                  style={{ color: template.accentColor }}
                  className="font-script text-4xl sm:text-5xl mb-3"
                >
                  Merry Christmas
                </h4>
              </div>

              {data.photoUrl && (
                <div className="my-2">
                  <div
                    className={`${frameStyle} overflow-hidden relative border-2`}
                    style={{ borderColor: template.accentColor }}
                  >
                    <img
                      src={data.photoUrl}
                      alt="Uploaded festive memory"
                      className="w-full h-full object-cover"
                      style={{
                        transform: `scale(${data.photoZoom}) translate(${data.photoOffsetX}%, ${data.photoOffsetY}%)`
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="my-3">
                <p
                  style={{ color: template.accentColor }}
                  className="font-editorial italic text-sm mb-1 text-center"
                >
                  Dearest {data.recipientName || "Friend"},
                </p>
                <p
                  style={{
                    textAlign: data.textAlign,
                    color: data.textColor || template.textColor
                  }}
                  className={`${FONT_CLASS[data.font]} ${SIZE_CLASS[data.textSize]} leading-relaxed whitespace-pre-line break-words px-2`}
                >
                  {data.message || "Write something magical for this Christmas..."}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 text-center">
                <p
                  style={{ color: isMinimalWhite ? "#6e5a33" : template.accentColor }}
                  className="text-[10px] uppercase tracking-[0.24em] opacity-80"
                >
                  With warmest wishes
                </p>
                <p className="font-script text-3xl mt-0.5">
                  {data.senderName || "Your Name"}
                </p>
              </div>
            </div>
          </div>

          {/* BACK SIDE OF CARD */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: template.bgGradient,
              borderColor: `${template.accentColor}66`,
              color: template.textColor
            }}
            className="absolute inset-0 rounded-[26px] border p-8 flex flex-col items-center justify-center text-center shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
          >
            <div
              style={{ borderColor: `${template.accentColor}55` }}
              className="pointer-events-none absolute inset-4 rounded-[18px] border"
            />
            <Sparkles style={{ color: template.accentColor }} className="w-10 h-10 mb-4" />
            <p className="font-display text-xl mb-2" style={{ color: template.accentColor }}>
              Christmas Wonderland 3D
            </p>
            <p className="text-xs opacity-75 max-w-xs leading-relaxed">
              Crafted with luxury gold-foil typography &amp; winter magic for{" "}
              <span className="font-semibold">{data.recipientName || "Someone Special"}</span>.
            </p>
          </div>
        </motion.div>
      </div>

      {showControls && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleOpen}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-1.5 cursor-pointer transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#e8c468]" />
            <span>{isOpen ? "Close Cover" : "Open Card"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBack(prev => !prev)}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-1.5 cursor-pointer transition"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#e8c468]" />
            <span>{showBack ? "View Front" : "Flip Back"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
