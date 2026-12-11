"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Camera,
  ChevronDown,
  Crown,
  Gift,
  Heart,
  Lock,
  Menu,
  MessageSquareHeart,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TreePine,
  Wand2,
  X
} from "lucide-react";
import HeroScene3D from "./HeroScene3D";
import CardCreator from "./CardCreator";
import AmbientAudioToggle from "./AmbientAudioToggle";
import type { PricingConfig, TemplateConfig } from "@/lib/types";

interface HomeClientProps {
  templates: TemplateConfig[];
  pricing: PricingConfig;
}

const FAQS = [
  {
    q: "How do I create a personalized Christmas card?",
    a: "Scroll to the Interactive Card Studio, enter the recipient's name and your name, upload a favorite photograph if you wish, customize your message and design template, then click 'Generate My Christmas Link'."
  },
  {
    q: "Can I add my own photograph?",
    a: "Yes! You can upload JPG, PNG, or WebP photos up to 4 MB, adjust zoom and framing, and pick from Rounded, Circular, Gold Filigree, or Polaroid frames."
  },
  {
    q: "Can I write my own message?",
    a: "Absolutely. Write any message in English, Hindi, or other Unicode languages with emojis, choose your preferred font, alignment, size, and color, or start from our luxury suggestions."
  },
  {
    q: "How do I share my greeting?",
    a: "Once generated, you receive a unique link (e.g. /card/unique-token) that you can copy or share directly via WhatsApp, Telegram, Email, Facebook, or native device share."
  },
  {
    q: "Can recipients open the card without registering?",
    a: "Yes! Recipients never need an account or login. Opening your link takes them directly to a full-screen 3D Christmas surprise."
  },
  {
    q: "Are premium templates available?",
    a: "6 signature Christmas designs are completely free. Premium (₹" + "{premium}" + ") and Premium Plus (₹" + "{premiumPlus}" + ") templates stay locked until real server-verified Razorpay payment keys are enabled by the site administrator."
  }
];

const LEGAL_CONTENT: Record<string, { title: string; body: string }> = {
  about: {
    title: "About Christmas Wonderland 3D",
    body: "Christmas Wonderland 3D is a luxury digital greeting studio crafted to turn festive wishes into unforgettable interactive 3D keepsakes with persistent links and zero recipient friction."
  },
  contact: {
    title: "Contact & Support",
    body: "For custom enterprise holiday campaigns, bulk client greetings, or technical support, reach out to our studio team via support@christmaswonderland3d.example."
  },
  privacy: {
    title: "Privacy Policy",
    body: "Greeting cards use unguessable random tokens. Uploaded photographs are validated server-side, stored in non-public token-gated storage, and can be deleted permanently by the creator."
  },
  terms: {
    title: "Terms & Conditions",
    body: "Users are responsible for the messages and photographs they upload. Automated abuse, unlawful content, and unauthorized attempts to modify published cards are strictly prohibited."
  },
  refund: {
    title: "Refund Policy",
    body: "Free greeting cards cost ₹0. Paid upgrades are only activated after server-verified payment confirmation; eligible duplicate or failed-delivery transactions are refunded to the original payment method."
  }
};

export default function HomeClient({ templates, pricing }: HomeClientProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || "luxury-golden");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<string | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  const handleSelectAndScroll = (id: string) => {
    setSelectedTemplateId(id);
    document.getElementById("creator")?.scrollIntoView({ behavior: "smooth" });
  };

  const handlePlanClick = async (tier: "free" | "premium" | "premium_plus") => {
    if (tier === "free") {
      document.getElementById("creator")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier })
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentNotice(
          data.error || "Payment gateway is not yet configured. Premium stays disabled until live payment verification is connected."
        );
        return;
      }
      setPaymentNotice(`Razorpay order ${data.orderId} initialized for ₹${data.amount / 100}.`);
    } catch {
      setPaymentNotice("Unable to reach payment verification endpoint.");
    }
  };

  return (
    <div className="relative min-h-screen text-[#f8f6f1]">
      {/* SECTION 1 BACKGROUND: 3D WINTER SCENE */}
      <HeroScene3D accentHex={activeTemplate?.accentColor || "#e8c468"} />
      <AmbientAudioToggle />

      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#040b17]/70 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#fff1c2] to-[#ad8027] flex items-center justify-center text-[#140c03] shadow-lg">
              <TreePine className="w-4 h-4" />
            </span>
            <span className="font-display font-semibold tracking-wide text-sm sm:text-base text-[#fff1c2]">
              Christmas Wonderland <span className="text-[#e8c468]">3D</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-200">
            <a href="#how-it-works" className="hover:text-[#e8c468] transition">How It Works</a>
            <a href="#templates" className="hover:text-[#e8c468] transition">Templates</a>
            <a href="#creator" className="hover:text-[#e8c468] transition">Card Studio</a>
            <a href="#pricing" className="hover:text-[#e8c468] transition">Pricing</a>
            <a href="#faq" className="hover:text-[#e8c468] transition">FAQ</a>
            <Link href="/admin" className="text-slate-400 hover:text-white transition">Admin</Link>
            <a href="#creator" className="gold-btn px-4 py-2 rounded-full text-xs font-bold">
              Create Card
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(v => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 pt-2 border-t border-white/10 bg-[#040b17]/95 flex flex-col gap-2.5 text-sm">
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">How It Works</a>
            <a href="#templates" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Explore Templates</a>
            <a href="#creator" onClick={() => setMobileMenuOpen(false)} className="py-1.5 text-[#e8c468] font-semibold">Create Your Card</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Pricing</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="py-1.5">FAQ</a>
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="py-1.5 text-slate-400">Admin Dashboard</Link>
          </div>
        )}
      </header>

      {/* SECTION 1: CINEMATIC 3D HERO */}
      <section className="relative z-10 min-h-[88vh] flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl glass-panel rounded-3xl p-7 sm:p-10"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e8c468]/15 border border-[#e8c468]/35 text-[11px] font-bold uppercase tracking-[0.22em] text-[#fff1c2] mb-5">
              <Sparkles className="w-3.5 h-3.5 text-[#e8c468]" /> Luxury 3D Digital Greetings
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-semibold leading-[1.08] gold-foil-text">
              Make This Christmas Unforgettable
            </h1>

            <p className="mt-5 text-sm sm:text-lg text-slate-200 leading-relaxed">
              Create a magical Christmas greeting, personalize it with names, photos and heartfelt messages, and share the magic with someone special.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#creator"
                className="gold-btn px-7 py-3.5 rounded-full text-sm font-bold tracking-wide flex items-center gap-2"
              >
                <Wand2 className="w-4 h-4" /> Create Your Christmas Card
              </a>
              <a
                href="#templates"
                className="px-6 py-3.5 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/20 transition"
              >
                Explore Magical Cards
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-6 text-xs text-slate-300 flex-wrap">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#e8c468]" /> Zero-Registration Recipient View
              </span>
              <span className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#e8c468]" /> Custom Photo + 3D Unfold
              </span>
              <span className="flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-[#e8c468]" /> Instant Unique Share Links
              </span>
            </div>
          </motion.div>
        </div>

        <a
          href="#how-it-works"
          aria-label="Scroll down"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 w-10 h-10 rounded-full glass-panel flex items-center justify-center animate-bounce"
        >
          <ChevronDown className="w-5 h-5 text-[#e8c468]" />
        </a>
      </section>

      {/* DARK EDITORIAL CONTENT BACKDROP FOR READABILITY */}
      <div className="relative z-10 bg-gradient-to-b from-[#040b17]/75 via-[#040b17]/92 to-[#02060d]/98 backdrop-blur-[2px]">
        {/* SECTION 2: HOW IT WORKS */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">Effortless Magic</span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
              Three Steps to Surprise Someone Special
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: Sparkles,
                title: "Personalize Your Card",
                desc: "Pick from 8 luxury winter themes, add recipient & sender names, and upload a cherished photo with custom framing."
              },
              {
                step: "02",
                icon: MessageSquareHeart,
                title: "Add Your Special Message",
                desc: "Craft a heartfelt note in any language with custom typography, colors, emojis, or one-click festive suggestions."
              },
              {
                step: "03",
                icon: Share2,
                title: "Share Your Magical Link",
                desc: "Generate a permanent unique URL and send the 3D unsealing surprise instantly on WhatsApp, Telegram, or Email."
              }
            ].map(item => (
              <div key={item.step} className="glass-panel rounded-3xl p-7 hover:border-[#e8c468]/50 transition">
                <div className="flex items-center justify-between mb-5">
                  <span className="w-11 h-11 rounded-2xl bg-[#e8c468]/15 border border-[#e8c468]/35 flex items-center justify-center text-[#e8c468]">
                    <item.icon className="w-5 h-5" />
                  </span>
                  <span className="font-display text-2xl text-white/25 font-bold">{item.step}</span>
                </div>
                <h3 className="font-display text-xl font-semibold mb-2 text-[#fff1c2]">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: EXPLORE CHRISTMAS TEMPLATES */}
        <section id="templates" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">Curated Collection</span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
                Explore Christmas Templates
              </h2>
            </div>
            <a href="#creator" className="text-xs font-semibold text-[#e8c468] hover:underline">
              Create &amp; Share for Free →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {templates.map(tpl => (
              <div
                key={tpl.id}
                className="group glass-panel rounded-2xl overflow-hidden hover:-translate-y-1.5 transition duration-300 flex flex-col"
              >
                <div
                  className="h-44 p-5 flex flex-col justify-between relative"
                  style={{ background: tpl.bgGradient, color: tpl.textColor }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      style={{ borderColor: `${tpl.accentColor}66`, color: tpl.accentColor }}
                      className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-black/25"
                    >
                      {tpl.badgeText}
                    </span>
                    {tpl.tier !== "free" && !pricing.paymentsConfigured && (
                      <Lock className="w-4 h-4 text-[#e8c468]" />
                    )}
                  </div>
                  <div>
                    <p className="font-script text-3xl" style={{ color: tpl.accentColor }}>
                      Merry Christmas
                    </p>
                    <p className="text-[11px] opacity-80">{tpl.category}</p>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">{tpl.name}</h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{tpl.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectAndScroll(tpl.id)}
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-[#e8c468] hover:text-black text-xs font-bold transition cursor-pointer"
                  >
                    Use This Design
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: CREATE YOUR PERSONALIZED GREETING */}
        <CardCreator
          templates={templates}
          pricing={pricing}
          selectedTemplateId={selectedTemplateId}
          onSelectTemplate={setSelectedTemplateId}
        />

        {/* SECTION 5: WHY CHOOSE CHRISTMAS WONDERLAND */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">Crafted For Emotion</span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
              Why Choose Christmas Wonderland?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Heart, title: "Personalized Greetings", desc: "Every card adapts to your recipient's name, language, and personal message." },
              { icon: Camera, title: "Custom Photos & Frames", desc: "Securely upload family or festive photos with luxury frames and zoom positioning." },
              { icon: Sparkles, title: "True 3D Animations", desc: "Real-time Three.js winter scenery, snowfall, and 3D card-opening magic." },
              { icon: Gift, title: "Unique Shareable Links", desc: "Persistent database-backed links with random secure tokens that open everywhere." },
              { icon: Smartphone, title: "Mobile-First Experience", desc: "Fluid 60fps optimization on Android, iPhone, tablets, and 4K desktops." },
              { icon: Share2, title: "Instant Sharing & PNG", desc: "One-tap WhatsApp, Telegram, Email, Facebook, Web Share, and PNG downloads." }
            ].map(feat => (
              <div key={feat.title} className="glass-panel rounded-2xl p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#e8c468]/15 border border-[#e8c468]/30 flex items-center justify-center shrink-0 text-[#e8c468]">
                  <feat.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-[#fff1c2]">{feat.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: CHRISTMAS MAGIC GALLERY */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">Inspiration</span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
              Christmas Magic Gallery
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {templates.slice(0, 3).map((tpl, idx) => (
              <div
                key={tpl.id}
                style={{ background: tpl.bgGradient, borderColor: `${tpl.accentColor}55`, color: tpl.textColor }}
                className="rounded-3xl border p-8 min-h-[260px] flex flex-col justify-between shadow-2xl"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest opacity-80">
                  <span>{tpl.category}</span>
                  <span>Gallery #{idx + 1}</span>
                </div>
                <div className="my-4">
                  <p className="font-script text-4xl" style={{ color: tpl.accentColor }}>
                    Warmest Wishes
                  </p>
                  <p className="font-editorial italic text-base mt-2 opacity-90">
                    &ldquo;{tpl.description}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectAndScroll(tpl.id)}
                  className="text-xs font-bold uppercase tracking-wider text-left underline underline-offset-4 cursor-pointer"
                  style={{ color: tpl.accentColor }}
                >
                  Customize This Look →
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6B: PRICING & MONETIZATION */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">Plans</span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
              Simple, Transparent Greeting Tiers
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2">
              Start creating and sharing magical 3D cards for free. Paid upgrades activate only with server-verified Razorpay checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                key: "free" as const,
                title: "Free Experience",
                price: pricing.free,
                desc: "Everything you need to create & share heartfelt 3D cards.",
                perks: ["6 Signature Christmas Templates", "Unlimited Name & Message Edits", "Photo Upload & 4 Frames", "Unique Shareable Link & PNG"],
                cta: "Create & Share for Free",
                highlight: false
              },
              {
                key: "premium" as const,
                title: "Premium",
                price: pricing.premium,
                desc: "Exclusive Royal Celebration edition & heirloom styling.",
                perks: ["Everything in Free", "Royal Christmas Celebration Template", "Exclusive Luxury Typography", "Server-Verified Upgrade"],
                cta: pricing.paymentsConfigured ? "Unlock Premium" : "Payment Gateway Pending",
                highlight: true
              },
              {
                key: "premium_plus" as const,
                title: "Premium Plus",
                price: pricing.premiumPlus,
                desc: "Cinematic Winter Night Aurora & VIP studio polish.",
                perks: ["Everything in Premium", "Cinematic Winter Night Template", "Aurora Volumetric Glow", "Priority High-Res Keepsake"],
                cta: pricing.paymentsConfigured ? "Unlock Premium Plus" : "Payment Gateway Pending",
                highlight: false
              }
            ].map(plan => (
              <div
                key={plan.key}
                className={`glass-panel rounded-3xl p-7 flex flex-col justify-between ${
                  plan.highlight ? "border-[#e8c468] shadow-[0_0_50px_rgba(232,196,104,0.18)]" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold text-[#fff1c2]">{plan.title}</h3>
                    {plan.key !== "free" && <Crown className="w-5 h-5 text-[#e8c468]" />}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-white">₹{plan.price}</span>
                    <span className="text-xs text-slate-400">/ card</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2">{plan.desc}</p>
                  <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
                    {plan.perks.map(p => (
                      <li key={p} className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#e8c468] shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handlePlanClick(plan.key)}
                  className={`mt-7 w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition ${
                    plan.key === "free"
                      ? "gold-btn"
                      : "bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>

          {paymentNotice && (
            <div className="mt-6 max-w-2xl mx-auto rounded-2xl bg-amber-500/10 border border-amber-400/40 p-4 text-center text-xs text-amber-200">
              {paymentNotice}
            </div>
          )}
        </section>

        {/* SECTION 7: FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#e8c468]">Questions</span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const expanded = openFaq === idx;
              const answer = item.a
                .replace("{premium}", String(pricing.premium))
                .replace("{premiumPlus}", String(pricing.premiumPlus));
              return (
                <div key={item.q} className="glass-panel rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(expanded ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#e8c468] shrink-0 transition-transform ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 8: PREMIUM FOOTER */}
        <footer className="border-t border-white/10 bg-black/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#fff1c2] to-[#ad8027] flex items-center justify-center text-[#140c03]">
                <TreePine className="w-4 h-4" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-[#fff1c2]">Christmas Wonderland 3D</p>
                <p className="text-[11px] text-slate-400">Luxury Interactive 3D Greeting Studio</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-300">
              <button type="button" onClick={() => setLegalModal("about")} className="hover:text-[#e8c468] cursor-pointer">About Us</button>
              <button type="button" onClick={() => setLegalModal("contact")} className="hover:text-[#e8c468] cursor-pointer">Contact</button>
              <button type="button" onClick={() => setLegalModal("privacy")} className="hover:text-[#e8c468] cursor-pointer">Privacy Policy</button>
              <button type="button" onClick={() => setLegalModal("terms")} className="hover:text-[#e8c468] cursor-pointer">Terms &amp; Conditions</button>
              <button type="button" onClick={() => setLegalModal("refund")} className="hover:text-[#e8c468] cursor-pointer">Refund Policy</button>
              <Link href="/admin" className="hover:text-[#e8c468]">Admin</Link>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#e8c468]">Instagram</a>
              <span>·</span>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#e8c468]">X</a>
              <span>·</span>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#e8c468]">YouTube</a>
            </div>
          </div>
        </footer>
      </div>

      {/* LEGAL / INFO MODAL */}
      {legalModal && LEGAL_CONTENT[legalModal] && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-3"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-[#fff1c2]">{LEGAL_CONTENT[legalModal].title}</h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{LEGAL_CONTENT[legalModal].body}</p>
          </div>
        </div>
      )}
    </div>
  );
}
