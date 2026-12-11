"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Sparkles, Wand2 } from "lucide-react";
import HeroScene3D from "./HeroScene3D";
import CardPreview3D, { downloadCardAsPng } from "./CardPreview3D";
import AmbientAudioToggle from "./AmbientAudioToggle";
import type { CardRecord, TemplateConfig } from "@/lib/types";

interface RecipientExperienceProps {
  card: CardRecord;
  template: TemplateConfig;
}

export default function RecipientExperience({ card, template }: RecipientExperienceProps) {
  const [opened, setOpened] = useState(false);

  const previewData = {
    recipientName: card.recipientName,
    senderName: card.senderName,
    message: card.message,
    font: card.font,
    textAlign: card.textAlign,
    textSize: card.textSize,
    textColor: card.textColor,
    photoUrl: card.mediaToken ? `/api/media/${card.mediaToken}` : null,
    photoFrame: card.photoFrame,
    photoZoom: card.photoZoom,
    photoOffsetX: card.photoOffsetX,
    photoOffsetY: card.photoOffsetY
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-4 py-12">
      <HeroScene3D compact accentHex={template.accentColor} />
      <AmbientAudioToggle />

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.section
              key="intro"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.05, y: -20 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel rounded-[32px] p-8 sm:p-12 text-center w-full shadow-2xl"
            >
              <div className="w-16 h-16 rounded-full bg-[#e8c468]/15 border border-[#e8c468]/45 flex items-center justify-center mx-auto mb-6 animate-float-slow">
                <Sparkles className="w-7 h-7 text-[#e8c468]" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468] mb-3">
                Christmas Wonderland 3D
              </p>

              <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight text-white">
                Hey <span className="gold-foil-text">{card.recipientName}</span>, Someone Has Sent You a Special Christmas Surprise!
              </h1>

              <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-md mx-auto">
                A personalized 3D winter greeting awaits inside with heartfelt wishes just for you.
              </p>

              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-8 gold-btn px-8 py-4 rounded-full text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Your Christmas Surprise</span>
              </button>
            </motion.section>
          ) : (
            <motion.section
              key="reveal"
              initial={{ opacity: 0, y: 28, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex flex-col items-center"
            >
              <CardPreview3D
                data={previewData}
                template={template}
                isOpen={true}
                showControls={true}
              />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="mt-7 text-center space-y-4"
              >
                <p className="font-display text-2xl sm:text-3xl gold-foil-text font-semibold">
                  Merry Christmas &amp; Happy Holidays!
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => downloadCardAsPng(previewData, template)}
                    className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold flex items-center gap-2 cursor-pointer transition"
                  >
                    <Download className="w-4 h-4 text-[#e8c468]" /> Download Greeting Card
                  </button>
                  <Link
                    href="/#creator"
                    className="gold-btn px-6 py-2.5 rounded-full text-xs font-bold flex items-center gap-2"
                  >
                    <Wand2 className="w-4 h-4" /> Create Your Own Christmas Card
                  </Link>
                </div>
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
