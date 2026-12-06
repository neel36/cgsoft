"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Globe, Loader2, Save, Sparkles } from "lucide-react";
import { upsertSeoConfigAction } from "@/lib/actions/admin";
import { TARGET_SEO_SUGGESTIONS } from "@/lib/cms/defaults";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { useToast } from "@/components/ui/Toast";
import type { SeoConfig } from "@/types/database";

export function SeoManager({ initialConfigs }: { initialConfigs: SeoConfig[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [selectedKey, setSelectedKey] = useState(initialConfigs[0]?.page_key || "home");
  const current =
    initialConfigs.find((c) => c.page_key === selectedKey) || initialConfigs[0];

  const [form, setForm] = useState<SeoConfig>(current);
  const [saving, setSaving] = useState(false);

  const selectPage = (key: string) => {
    setSelectedKey(key);
    const found = initialConfigs.find((c) => c.page_key === key);
    if (found) setForm(found);
  };

  const appendKeyword = (kw: string) => {
    const existing = (form.keywords || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!existing.includes(kw)) {
      setForm({
        ...form,
        keywords: [...existing, kw].join(", "),
        focus_keyword: form.focus_keyword || kw,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const isDbUuid = Boolean(
      form.id && !form.id.startsWith("default-") && /^[0-9a-f-]{36}$/i.test(form.id)
    );
    const res = await upsertSeoConfigAction({
      ...form,
      id: isDbUuid ? form.id : undefined,
      keywords: form.keywords || "",
      focus_keyword: form.focus_keyword || "",
      og_title_en: form.og_title_en || "",
      og_title_hi: form.og_title_hi || "",
      og_description_en: form.og_description_en || "",
      og_description_hi: form.og_description_hi || "",
      og_image_url: form.og_image_url || "",
      canonical_url: form.canonical_url || "",
    });
    setSaving(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Save failed", description: res.error });
      return;
    }
    showToast({
      variant: "success",
      title: "SEO Metadata Saved",
      description: `${form.route_path} revalidated (sitemap updated).`,
    });
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">SEO & Local SEO Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Configure meta titles, descriptions, focus keywords, canonical URLs, Open Graph previews, and indexing rules.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Link href="/admin/services" className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-semibold hover:border-[#2563EB]">
            Service SEO →
          </Link>
          <Link href="/admin/portfolio" className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-semibold hover:border-[#2563EB]">
            Portfolio SEO →
          </Link>
          <Link href="/admin/blog" className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-semibold hover:border-[#2563EB]">
            Blog SEO →
          </Link>
          <Link href="/admin/pages" className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-semibold hover:border-[#2563EB]">
            Pages SEO →
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {initialConfigs.map((cfg) => (
          <button
            key={cfg.page_key}
            type="button"
            onClick={() => selectPage(cfg.page_key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize ${
              selectedKey === cfg.page_key
                ? "brand-gradient text-white"
                : "border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {cfg.page_key} ({cfg.route_path})
          </button>
        ))}
      </div>

      {form && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Route URL Slug</label>
              <input
                required
                value={form.route_path}
                onChange={(e) => setForm({ ...form, route_path: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Focus Keyword</label>
              <input
                value={form.focus_keyword || ""}
                onChange={(e) => setForm({ ...form, focus_keyword: e.target.value })}
                placeholder="e.g. AI Automation Services in Chhattisgarh"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">SEO Title (EN) *</label>
              <input
                required
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">SEO Title (HI) *</label>
              <input
                required
                value={form.title_hi}
                onChange={(e) => setForm({ ...form, title_hi: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Meta Description (EN) *</label>
              <textarea
                required
                rows={3}
                value={form.description_en}
                onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Meta Description (HI) *</label>
              <textarea
                required
                rows={3}
                value={form.description_hi}
                onChange={(e) => setForm({ ...form, description_hi: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Target Keywords (comma separated)</label>
              <input
                value={form.keywords || ""}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Canonical URL</label>
              <input
                value={form.canonical_url || ""}
                onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          {/* Open Graph Fields */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Open Graph & Social Sharing Overrides
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Open Graph Title (EN)</label>
                <input
                  value={form.og_title_en || ""}
                  onChange={(e) => setForm({ ...form, og_title_en: e.target.value })}
                  placeholder="Defaults to SEO Title if empty"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Open Graph Title (HI)</label>
                <input
                  value={form.og_title_hi || ""}
                  onChange={(e) => setForm({ ...form, og_title_hi: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Open Graph Description (EN)</label>
                <textarea
                  rows={2}
                  value={form.og_description_en || ""}
                  onChange={(e) =>
                    setForm({ ...form, og_description_en: e.target.value })
                  }
                  placeholder="Defaults to Meta Description if empty"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Open Graph Description (HI)</label>
                <textarea
                  rows={2}
                  value={form.og_description_hi || ""}
                  onChange={(e) =>
                    setForm({ ...form, og_description_hi: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <MediaPickerInput
              label="Open Graph Social Image (1200x630 recommended)"
              value={form.og_image_url || ""}
              onChange={(url) => setForm({ ...form, og_image_url: url })}
              folder="branding"
            />
          </div>

          {/* Keyword Suggestions (Targeting Suggestions Only) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1020]/70 p-4 space-y-2.5">
            <p className="text-xs font-bold flex items-center gap-1.5 text-[#2563EB] dark:text-[#22D3EE]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Primary & Local SEO Keyword Targeting Suggestions (click to add)</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[...TARGET_SEO_SUGGESTIONS.primary, ...TARGET_SEO_SUGGESTIONS.local].map(
                (kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => appendKeyword(kw)}
                    className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111936] px-2.5 py-1 text-[11px] font-medium hover:border-[#2563EB]"
                  >
                    + {kw}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Search Snippet Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 bg-white dark:bg-[#0B1020]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Globe className="h-3 w-3" />
              Search Result Preview
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 truncate">
              {form.canonical_url || `https://www.cgsoft.in${form.route_path}`}
            </p>
            <p className="text-base font-semibold text-blue-700 dark:text-blue-400 truncate">
              {form.title_en}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
              {form.description_en}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.no_index}
                onChange={(e) => setForm({ ...form, no_index: e.target.checked })}
              />
              <span>Discourage search indexing (noindex, nofollow — also excludes from sitemap.xml)</span>
            </label>

            <div className="flex items-center gap-3">
              <Link
                href="/sitemap.xml"
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#2563EB]"
              >
                <span>View sitemap.xml</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2.5 text-sm font-semibold text-white"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save SEO Config</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
