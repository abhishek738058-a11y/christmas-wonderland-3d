"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Lock, LogOut, Plus, ShieldCheck, Trash2, TreePine } from "lucide-react";
import type { AdminOverview, TemplateConfig } from "@/lib/types";

export default function AdminDashboardPage() {
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const [pricingDraft, setPricingDraft] = useState({ free: 0, premium: 49, premiumPlus: 99 });
  const [newTplName, setNewTplName] = useState("");
  const [newTplTier, setNewTplTier] = useState<TemplateConfig["tier"]>("free");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401) {
        setOverview(null);
        return;
      }
      if (!res.ok) throw new Error("Failed to load overview");
      const data = (await res.json()) as AdminOverview;
      setOverview(data);
      setPricingDraft({
        free: data.pricing.free,
        premium: data.pricing.premium,
        premiumPlus: data.pricing.premiumPlus
      });
    } catch {
      setOverview(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Login failed");
        return;
      }
      setPassword("");
      await loadOverview();
    } catch {
      setAuthError("Unable to reach server.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setOverview(null);
  };

  const toggleTemplateFlag = async (tpl: TemplateConfig, patch: Partial<TemplateConfig>) => {
    const res = await fetch("/api/admin/templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tpl.id, ...patch })
    });
    if (res.ok) {
      setStatusMsg(`Updated "${tpl.name}".`);
      await loadOverview();
    }
  };

  const handleAddTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTplName.trim()) return;
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newTplName.trim(),
        tier: newTplTier,
        badgeText: newTplTier === "free" ? "Custom Free" : newTplTier === "premium" ? "Premium" : "Premium Plus"
      })
    });
    if (res.ok) {
      setNewTplName("");
      setStatusMsg("New template added.");
      await loadOverview();
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pricingDraft)
    });
    if (res.ok) {
      setStatusMsg("Pricing updated.");
      await loadOverview();
    }
  };

  const handleDeleteCard = async (token: string) => {
    const res = await fetch(`/api/cards/${token}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg(`Deleted card ${token}.`);
      await loadOverview();
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="glass-panel rounded-2xl px-6 py-4 text-sm text-slate-300">
          Checking administrator session...
        </div>
      </main>
    );
  }

  if (!overview) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="glass-panel rounded-3xl p-8 max-w-md w-full space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#e8c468]/15 border border-[#e8c468]/40 flex items-center justify-center text-[#e8c468]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl text-[#fff1c2]">Admin Dashboard</h1>
              <p className="text-xs text-slate-400">Protected by server-side session auth</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#e8c468] mb-1.5">
              Administrator Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter ADMIN_PASSWORD"
              className="w-full rounded-xl bg-black/40 border border-white/15 px-4 py-3 text-sm text-white outline-none focus:border-[#e8c468]"
            />
          </div>

          {authError && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-2.5 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <button type="submit" className="gold-btn w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
            Sign In to Admin Studio
          </button>

          <Link href="/" className="block text-center text-xs text-slate-400 hover:text-white">
            ← Back to Christmas Wonderland 3D
          </Link>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#fff1c2] to-[#ad8027] flex items-center justify-center text-[#140c03]">
            <TreePine className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-[#fff1c2]">Wonderland Admin</h1>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Authenticated Session
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/" className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold">
            View Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-2.5 text-xs text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* ANALYTICS SUMMARY */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Generated Cards", val: overview.totalCards },
          { label: "Total Card Views", val: overview.totalViews },
          { label: "Total Card Shares", val: overview.totalShares },
          { label: "Cards Created Today", val: overview.cardsToday }
        ].map(stat => (
          <div key={stat.label} className="glass-panel rounded-2xl p-5">
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-[#e8c468]" /> {stat.label}
            </p>
            <p className="font-display text-3xl font-bold text-white mt-2">{stat.val}</p>
          </div>
        ))}
      </section>

      {/* PRICING & NEW TEMPLATE */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSavePricing} className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-[#fff1c2]">Pricing Controls (INR)</h2>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300">
              Payments: {overview.pricing.paymentsConfigured ? "Configured" : "Locked (Keys Unset)"}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs space-y-1">
              <span className="text-slate-300">Free (₹)</span>
              <input
                type="number"
                min={0}
                value={pricingDraft.free}
                onChange={e => setPricingDraft(p => ({ ...p, free: Number(e.target.value) }))}
                className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs space-y-1">
              <span className="text-slate-300">Premium (₹)</span>
              <input
                type="number"
                min={0}
                value={pricingDraft.premium}
                onChange={e => setPricingDraft(p => ({ ...p, premium: Number(e.target.value) }))}
                className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs space-y-1">
              <span className="text-slate-300">Premium Plus (₹)</span>
              <input
                type="number"
                min={0}
                value={pricingDraft.premiumPlus}
                onChange={e => setPricingDraft(p => ({ ...p, premiumPlus: Number(e.target.value) }))}
                className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </label>
          </div>
          <button type="submit" className="gold-btn px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer">
            Save Pricing
          </button>
        </form>

        <form onSubmit={handleAddTemplate} className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl text-[#fff1c2]">Add New Template</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newTplName}
              onChange={e => setNewTplName(e.target.value)}
              placeholder="Template Name"
              className="rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <select
              value={newTplTier}
              onChange={e => setNewTplTier(e.target.value as TemplateConfig["tier"])}
              className="rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white"
            >
              <option value="free">Tier: Free</option>
              <option value="premium">Tier: Premium</option>
              <option value="premium_plus">Tier: Premium Plus</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#e8c468]" /> Add Template
          </button>
        </form>
      </section>

      {/* TEMPLATES MANAGER */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl text-[#fff1c2]">Manage Christmas Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {overview.templates.map(tpl => (
            <div key={tpl.id} className="rounded-xl bg-black/30 border border-white/10 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm text-white">{tpl.name}</p>
                <p className="text-[11px] text-slate-400">
                  {tpl.category} · Tier: {tpl.tier}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => toggleTemplateFlag(tpl, { featured: !tpl.featured })}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                    tpl.featured ? "border-[#e8c468] text-[#e8c468] bg-[#e8c468]/15" : "border-white/15 text-slate-400"
                  }`}
                >
                  {tpl.featured ? "Featured" : "Standard"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleTemplateFlag(tpl, { enabled: !tpl.enabled })}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                    tpl.enabled ? "border-emerald-400/50 text-emerald-300 bg-emerald-500/15" : "border-rose-400/50 text-rose-300"
                  }`}
                >
                  {tpl.enabled ? "Enabled" : "Disabled"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RECENT CARDS */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl text-[#fff1c2]">Recent Generated Cards</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-white/10">
              <tr>
                <th className="py-2 pr-4">Recipient</th>
                <th className="py-2 pr-4">Sender</th>
                <th className="py-2 pr-4">Template</th>
                <th className="py-2 pr-4">Views / Shares</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {overview.recentCards.map(c => (
                <tr key={c.token}>
                  <td className="py-2.5 pr-4 font-semibold text-white">{c.recipientName}</td>
                  <td className="py-2.5 pr-4 text-slate-300">{c.senderName}</td>
                  <td className="py-2.5 pr-4 text-[#e8c468]">{c.templateId}</td>
                  <td className="py-2.5 pr-4 text-slate-300">{c.views} / {c.shares}</td>
                  <td className="py-2.5 flex items-center gap-3">
                    <Link href={`/card/${c.token}`} target="_blank" className="text-[#fff1c2] underline">
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteCard(c.token)}
                      className="text-rose-300 hover:text-rose-200 cursor-pointer"
                      aria-label={`Delete card ${c.token}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {overview.recentCards.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    No greeting cards created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
