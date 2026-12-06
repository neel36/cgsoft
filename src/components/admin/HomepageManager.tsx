"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  saveHomepageSectionsAction,
  updateSiteSettingsAction,
} from "@/lib/actions/admin";
import { ALLOWED_ICON_NAMES } from "@/components/shared/DynamicIcon";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { useToast } from "@/components/ui/Toast";
import type {
  HomepageSectionKey,
  ProcessStepItem,
  SiteSettings,
  WhyChooseItem,
} from "@/types/database";

const SECTION_LABELS: Record<HomepageSectionKey, string> = {
  hero: "A. Hero Section",
  services: "B. Core Services (7 Categories)",
  why_choose: "C. Why Choose CGSOFT SOLUTIONS",
  about: "D. About Company",
  process: "E. Our Working Process (5 Steps)",
  portfolio: "F. Portfolio / Recent Projects",
  testimonials: "G. Customer Testimonials",
  blog: "H. Latest Blog Articles",
  faq: "I. Frequently Asked Questions",
  cta: "J. Bottom CTA Banner",
};

const DEFAULT_ORDER: HomepageSectionKey[] = [
  "hero",
  "services",
  "why_choose",
  "about",
  "process",
  "portfolio",
  "testimonials",
  "blog",
  "faq",
  "cta",
];

interface HomepageSectionsInput {
  whyChoose: {
    title_en: string;
    title_hi: string;
    subtitle_en: string;
    subtitle_hi: string;
    items: WhyChooseItem[];
  };
  workingProcess: {
    title_en: string;
    title_hi: string;
    subtitle_en: string;
    subtitle_hi: string;
    steps: ProcessStepItem[];
  };
}

export function HomepageManager({
  initialSettings,
  initialSections,
}: {
  initialSettings: SiteSettings;
  initialSections: HomepageSectionsInput;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSettings>({
    ...initialSettings,
    section_order:
      Array.isArray(initialSettings.section_order) &&
      initialSettings.section_order.length > 0
        ? initialSettings.section_order
        : DEFAULT_ORDER,
  });
  const [sections, setSections] = useState<HomepageSectionsInput>(initialSections);
  const [saving, setSaving] = useState(false);

  const order = form.section_order ?? DEFAULT_ORDER;

  const moveSection = (index: number, delta: -1 | 1) => {
    const next = [...order];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setForm({ ...form, section_order: next });
  };

  const getVisibility = (key: HomepageSectionKey): boolean => {
    switch (key) {
      case "hero":
        return form.show_hero_section !== false;
      case "services":
        return form.show_services_section !== false;
      case "why_choose":
        return form.show_why_choose_section !== false;
      case "about":
        return form.show_about_section !== false;
      case "process":
        return form.show_process_section !== false;
      case "portfolio":
        return form.show_portfolio_section;
      case "testimonials":
        return form.show_testimonials_section;
      case "blog":
        return form.show_blog_section;
      case "faq":
        return form.show_faq_section;
      case "cta":
        return form.show_cta_section !== false;
    }
  };

  const setVisibility = (key: HomepageSectionKey, value: boolean) => {
    switch (key) {
      case "hero":
        setForm({ ...form, show_hero_section: value });
        break;
      case "services":
        setForm({ ...form, show_services_section: value });
        break;
      case "why_choose":
        setForm({ ...form, show_why_choose_section: value });
        break;
      case "about":
        setForm({ ...form, show_about_section: value });
        break;
      case "process":
        setForm({ ...form, show_process_section: value });
        break;
      case "portfolio":
        setForm({ ...form, show_portfolio_section: value });
        break;
      case "testimonials":
        setForm({ ...form, show_testimonials_section: value });
        break;
      case "blog":
        setForm({ ...form, show_blog_section: value });
        break;
      case "faq":
        setForm({ ...form, show_faq_section: value });
        break;
      case "cta":
        setForm({ ...form, show_cta_section: value });
        break;
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const [settingsRes, sectionsRes] = await Promise.all([
      updateSiteSettingsAction(form),
      saveHomepageSectionsAction({
        whyChooseTitleEn: sections.whyChoose.title_en,
        whyChooseTitleHi: sections.whyChoose.title_hi,
        whyChooseSubtitleEn: sections.whyChoose.subtitle_en,
        whyChooseSubtitleHi: sections.whyChoose.subtitle_hi,
        whyChooseItems: sections.whyChoose.items,
        workingProcessTitleEn: sections.workingProcess.title_en,
        workingProcessTitleHi: sections.workingProcess.title_hi,
        workingProcessSubtitleEn: sections.workingProcess.subtitle_en,
        workingProcessSubtitleHi: sections.workingProcess.subtitle_hi,
        workingProcessSteps: sections.workingProcess.steps,
      }),
    ]);

    setSaving(false);

    if (!settingsRes.ok || !sectionsRes.ok) {
      showToast({
        variant: "error",
        title: "Save failed",
        description: settingsRes.error || sectionsRes.error,
      });
      return;
    }

    showToast({
      variant: "success",
      title: "Homepage updated",
      description: "Hero, sections, order, visibility, CTA, and footer saved.",
    });
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Homepage Management</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage Hero content, About copy, Why Choose Us, Working Process, visibility, section order, CTA, and Footer content using structured forms.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2.5 text-sm font-semibold text-white"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save All Homepage Changes</span>
        </button>
      </div>

      {/* A. Hero Section */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">A. Hero Content, Buttons & Image</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Badge (EN)</label>
            <input
              required
              value={form.hero_badge_en}
              onChange={(e) => setForm({ ...form, hero_badge_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Badge (HI)</label>
            <input
              required
              value={form.hero_badge_hi}
              onChange={(e) => setForm({ ...form, hero_badge_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Headline (EN)</label>
            <input
              required
              value={form.hero_title_en}
              onChange={(e) => setForm({ ...form, hero_title_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Headline (HI)</label>
            <input
              required
              value={form.hero_title_hi}
              onChange={(e) => setForm({ ...form, hero_title_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Subheadline (EN)</label>
            <textarea
              rows={2}
              required
              value={form.hero_subtitle_en}
              onChange={(e) => setForm({ ...form, hero_subtitle_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Subheadline (HI)</label>
            <textarea
              rows={2}
              required
              value={form.hero_subtitle_hi}
              onChange={(e) => setForm({ ...form, hero_subtitle_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Explore CTA Label (EN)</label>
            <input
              required
              value={form.hero_cta_secondary_en}
              onChange={(e) => setForm({ ...form, hero_cta_secondary_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Explore CTA Link</label>
            <input
              value={form.hero_cta_secondary_href || "/services"}
              onChange={(e) => setForm({ ...form, hero_cta_secondary_href: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Consultation CTA Label (EN)</label>
            <input
              required
              value={form.hero_cta_primary_en}
              onChange={(e) => setForm({ ...form, hero_cta_primary_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Consultation CTA Link</label>
            <input
              value={form.hero_cta_primary_href || "/contact"}
              onChange={(e) => setForm({ ...form, hero_cta_primary_href: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <MediaPickerInput
          label="Hero Visual / Banner Image"
          value={form.hero_image_url || ""}
          onChange={(url) => setForm({ ...form, hero_image_url: url })}
          folder="branding"
        />
      </section>

      {/* B. About Company */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">B. About Company Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">About Heading (EN)</label>
            <input
              required
              value={form.about_title_en}
              onChange={(e) => setForm({ ...form, about_title_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">About Heading (HI)</label>
            <input
              required
              value={form.about_title_hi}
              onChange={(e) => setForm({ ...form, about_title_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">About Description (EN)</label>
            <textarea
              rows={3}
              required
              value={form.about_body_en}
              onChange={(e) => setForm({ ...form, about_body_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">About Description (HI)</label>
            <textarea
              rows={3}
              required
              value={form.about_body_hi}
              onChange={(e) => setForm({ ...form, about_body_hi: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* C. Why Choose Us */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">C. Why Choose CGSOFT SOLUTIONS</h2>
          <button
            type="button"
            onClick={() =>
              setSections({
                ...sections,
                whyChoose: {
                  ...sections.whyChoose,
                  items: [
                    ...sections.whyChoose.items,
                    {
                      icon: "Sparkles",
                      title_en: "New Value Point",
                      title_hi: "नया मुख्य बिंदु",
                      desc_en: "Describe the customer advantage clearly.",
                      desc_hi: "ग्राहक लाभ का स्पष्ट विवरण लिखें।",
                    },
                  ],
                },
              })
            }
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Reason</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Section Heading (EN)</label>
            <input
              required
              value={sections.whyChoose.title_en}
              onChange={(e) =>
                setSections({
                  ...sections,
                  whyChoose: { ...sections.whyChoose, title_en: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Section Heading (HI)</label>
            <input
              required
              value={sections.whyChoose.title_hi}
              onChange={(e) =>
                setSections({
                  ...sections,
                  whyChoose: { ...sections.whyChoose, title_hi: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Section Subtitle (EN)</label>
            <input
              required
              value={sections.whyChoose.subtitle_en}
              onChange={(e) =>
                setSections({
                  ...sections,
                  whyChoose: { ...sections.whyChoose, subtitle_en: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Section Subtitle (HI)</label>
            <input
              required
              value={sections.whyChoose.subtitle_hi}
              onChange={(e) =>
                setSections({
                  ...sections,
                  whyChoose: { ...sections.whyChoose, subtitle_hi: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-3">
          {sections.whyChoose.items.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1020]/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Card #{idx + 1}
                </span>
                {sections.whyChoose.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSections({
                        ...sections,
                        whyChoose: {
                          ...sections.whyChoose,
                          items: sections.whyChoose.items.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="text-xs text-red-600 inline-flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Icon</label>
                  <select
                    value={item.icon}
                    onChange={(e) => {
                      const next = [...sections.whyChoose.items];
                      next[idx] = { ...item, icon: e.target.value };
                      setSections({
                        ...sections,
                        whyChoose: { ...sections.whyChoose, items: next },
                      });
                    }}
                    className={inputClass}
                  >
                    {ALLOWED_ICON_NAMES.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Title (EN)</label>
                  <input
                    required
                    value={item.title_en}
                    onChange={(e) => {
                      const next = [...sections.whyChoose.items];
                      next[idx] = { ...item, title_en: e.target.value };
                      setSections({
                        ...sections,
                        whyChoose: { ...sections.whyChoose, items: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Title (HI)</label>
                  <input
                    required
                    value={item.title_hi}
                    onChange={(e) => {
                      const next = [...sections.whyChoose.items];
                      next[idx] = { ...item, title_hi: e.target.value };
                      setSections({
                        ...sections,
                        whyChoose: { ...sections.whyChoose, items: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Description (EN)</label>
                  <input
                    required
                    value={item.desc_en}
                    onChange={(e) => {
                      const next = [...sections.whyChoose.items];
                      next[idx] = { ...item, desc_en: e.target.value };
                      setSections({
                        ...sections,
                        whyChoose: { ...sections.whyChoose, items: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Description (HI)</label>
                  <input
                    required
                    value={item.desc_hi}
                    onChange={(e) => {
                      const next = [...sections.whyChoose.items];
                      next[idx] = { ...item, desc_hi: e.target.value };
                      setSections({
                        ...sections,
                        whyChoose: { ...sections.whyChoose, items: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* D. Working Process */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">D. Our Working Process Steps</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Process Heading (EN)</label>
            <input
              required
              value={sections.workingProcess.title_en}
              onChange={(e) =>
                setSections({
                  ...sections,
                  workingProcess: { ...sections.workingProcess, title_en: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Process Heading (HI)</label>
            <input
              required
              value={sections.workingProcess.title_hi}
              onChange={(e) =>
                setSections({
                  ...sections,
                  workingProcess: { ...sections.workingProcess, title_hi: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-3">
          {sections.workingProcess.steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1020]/60 p-4 space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Step Label</label>
                  <input
                    required
                    value={step.step}
                    onChange={(e) => {
                      const next = [...sections.workingProcess.steps];
                      next[idx] = { ...step, step: e.target.value };
                      setSections({
                        ...sections,
                        workingProcess: { ...sections.workingProcess, steps: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Title (EN)</label>
                  <input
                    required
                    value={step.title_en}
                    onChange={(e) => {
                      const next = [...sections.workingProcess.steps];
                      next[idx] = { ...step, title_en: e.target.value };
                      setSections({
                        ...sections,
                        workingProcess: { ...sections.workingProcess, steps: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Title (HI)</label>
                  <input
                    required
                    value={step.title_hi}
                    onChange={(e) => {
                      const next = [...sections.workingProcess.steps];
                      next[idx] = { ...step, title_hi: e.target.value };
                      setSections({
                        ...sections,
                        workingProcess: { ...sections.workingProcess, steps: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Description (EN)</label>
                  <input
                    required
                    value={step.desc_en}
                    onChange={(e) => {
                      const next = [...sections.workingProcess.steps];
                      next[idx] = { ...step, desc_en: e.target.value };
                      setSections({
                        ...sections,
                        workingProcess: { ...sections.workingProcess, steps: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Description (HI)</label>
                  <input
                    required
                    value={step.desc_hi}
                    onChange={(e) => {
                      const next = [...sections.workingProcess.steps];
                      next[idx] = { ...step, desc_hi: e.target.value };
                      setSections({
                        ...sections,
                        workingProcess: { ...sections.workingProcess, steps: next },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* E. CTA & Footer Content */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">E. Bottom CTA Section & Footer Content</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">CTA Heading (EN)</label>
            <input
              required
              value={form.cta_title_en}
              onChange={(e) => setForm({ ...form, cta_title_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">CTA Heading (HI)</label>
            <input
              required
              value={form.cta_title_hi}
              onChange={(e) => setForm({ ...form, cta_title_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">CTA Subtitle (EN)</label>
            <textarea
              rows={2}
              required
              value={form.cta_subtitle_en}
              onChange={(e) => setForm({ ...form, cta_subtitle_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">CTA Subtitle (HI)</label>
            <textarea
              rows={2}
              required
              value={form.cta_subtitle_hi}
              onChange={(e) => setForm({ ...form, cta_subtitle_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Summary (EN)</label>
            <textarea
              rows={2}
              value={form.footer_description_en || ""}
              onChange={(e) => setForm({ ...form, footer_description_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Summary (HI)</label>
            <textarea
              rows={2}
              value={form.footer_description_hi || ""}
              onChange={(e) => setForm({ ...form, footer_description_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Copyright (EN)</label>
            <input
              value={form.copyright_text_en || ""}
              onChange={(e) => setForm({ ...form, copyright_text_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Copyright (HI)</label>
            <input
              value={form.copyright_text_hi || ""}
              onChange={(e) => setForm({ ...form, copyright_text_hi: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* F. Visibility & Reorder */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold">F. Section Visibility & Display Ordering</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/admin/services" className="text-[#2563EB] dark:text-[#22D3EE] inline-flex items-center gap-1 font-semibold">
              <span>Services</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Link href="/admin/portfolio" className="text-[#2563EB] dark:text-[#22D3EE] inline-flex items-center gap-1 font-semibold">
              <span>Portfolio</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Link href="/admin/testimonials" className="text-[#2563EB] dark:text-[#22D3EE] inline-flex items-center gap-1 font-semibold">
              <span>Testimonials</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Link href="/admin/blog" className="text-[#2563EB] dark:text-[#22D3EE] inline-flex items-center gap-1 font-semibold">
              <span>Blog</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {order.map((key, idx) => (
            <div
              key={key}
              className="py-3 flex flex-wrap items-center justify-between gap-4"
            >
              <label className="inline-flex items-center gap-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={getVisibility(key)}
                  onChange={(e) => setVisibility(key, e.target.checked)}
                />
                <span>{SECTION_LABELS[key]}</span>
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                  aria-label={`Move ${key} up`}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === order.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 disabled:opacity-40"
                  aria-label={`Move ${key} down`}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
