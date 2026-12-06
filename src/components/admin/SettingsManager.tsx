"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Save, Send } from "lucide-react";
import {
  saveSmtpIntegrationAction,
  sendTestEmailAction,
  updateSiteSettingsAction,
} from "@/lib/actions/admin";
import { MediaPickerInput } from "@/components/admin/MediaPickerInput";
import { useToast } from "@/components/ui/Toast";
import type {
  Locale,
  SiteSettings,
  SmtpIntegrationConfig,
  ThemePreference,
} from "@/types/database";

export function SettingsManager({
  initialSettings,
  initialSmtp,
}: {
  initialSettings: SiteSettings;
  initialSmtp?: SmtpIntegrationConfig;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [smtp, setSmtp] = useState({
    smtp_host: initialSmtp?.smtp_host || "",
    smtp_port: initialSmtp?.smtp_port || 587,
    smtp_username: initialSmtp?.smtp_username || "",
    smtp_password: "",
    has_password: Boolean(initialSmtp?.has_password),
    smtp_sender_email: initialSmtp?.smtp_sender_email || initialSettings.email,
    smtp_sender_name: initialSmtp?.smtp_sender_name || initialSettings.business_name,
    enquiry_notify_email: initialSmtp?.enquiry_notify_email || initialSettings.email,
  });
  const [testRecipient, setTestRecipient] = useState(initialSettings.email);
  const [saving, setSaving] = useState(false);
  const [smtpBusy, setSmtpBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSaveSmtp = async () => {
    setSmtpBusy(true);
    const res = await saveSmtpIntegrationAction({
      smtp_host: smtp.smtp_host,
      smtp_port: smtp.smtp_port,
      smtp_username: smtp.smtp_username,
      smtp_password: smtp.smtp_password,
      smtp_sender_email: smtp.smtp_sender_email,
      smtp_sender_name: smtp.smtp_sender_name,
      enquiry_notify_email: smtp.enquiry_notify_email,
    });
    setSmtpBusy(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "SMTP save failed", description: res.error });
      return;
    }
    setSmtp((prev) => ({
      ...prev,
      smtp_password: "",
      has_password: prev.has_password || Boolean(prev.smtp_password),
    }));
    showToast({ variant: "success", title: "SMTP settings saved securely" });
    router.refresh();
  };

  const handleSendTestEmail = async () => {
    setSmtpBusy(true);
    const res = await sendTestEmailAction({ recipient: testRecipient });
    setSmtpBusy(false);
    if (!res.ok) {
      showToast({ variant: "error", title: "Test email failed", description: res.error });
      return;
    }
    showToast({
      variant: "success",
      title: "Test email sent",
      description: `Delivered to ${testRecipient}`,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const res = await updateSiteSettingsAction(form);
    setSaving(false);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Failed to save settings" });
      return;
    }

    setMessage({
      type: "ok",
      text: "Website configuration saved and public pages revalidated.",
    });
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3.5 py-2 text-sm";

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Website Configuration</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage business profile, contact details, bilingual homepage/about copy, branding, and section visibility.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2.5 text-sm font-semibold text-white"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save All Settings</span>
        </button>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            message.type === "ok"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Business Profile */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">Business Profile & Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Name</label>
            <input
              required
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Type</label>
            <input
              required
              value={form.business_type}
              onChange={(e) => setForm({ ...form, business_type: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tagline (EN)</label>
            <input
              required
              value={form.tagline_en}
              onChange={(e) => setForm({ ...form, tagline_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tagline (HI)</label>
            <input
              required
              value={form.tagline_hi}
              onChange={(e) => setForm({ ...form, tagline_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Website URL</label>
            <input
              required
              type="url"
              value={form.website_url}
              onChange={(e) => setForm({ ...form, website_url: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Phone</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp Number</label>
            <input
              required
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Introduction (EN)</label>
            <textarea
              required
              rows={3}
              value={form.intro_en}
              onChange={(e) => setForm({ ...form, intro_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Introduction (HI)</label>
            <textarea
              required
              rows={3}
              value={form.intro_hi}
              onChange={(e) => setForm({ ...form, intro_hi: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Address */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">Office Address</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Address Line 1 (EN)</label>
            <input
              required
              value={form.address_line1_en}
              onChange={(e) => setForm({ ...form, address_line1_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Address Line 2 (EN)</label>
            <input
              value={form.address_line2_en}
              onChange={(e) => setForm({ ...form, address_line2_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Postal Code</label>
            <input
              required
              value={form.postal_code}
              onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">City (EN)</label>
            <input
              required
              value={form.city_en}
              onChange={(e) => setForm({ ...form, city_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">State (EN)</label>
            <input
              required
              value={form.state_en}
              onChange={(e) => setForm({ ...form, state_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Country (EN)</label>
            <input
              required
              value={form.country_en}
              onChange={(e) => setForm({ ...form, country_en: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Address Line 1 (HI)</label>
            <input
              required
              value={form.address_line1_hi}
              onChange={(e) => setForm({ ...form, address_line1_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">City (HI)</label>
            <input
              required
              value={form.city_hi}
              onChange={(e) => setForm({ ...form, city_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">State (HI)</label>
            <input
              required
              value={form.state_hi}
              onChange={(e) => setForm({ ...form, state_hi: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Hero, About & CTA Copy */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">Hero, About & CTA Content</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Title (EN)</label>
            <input
              required
              value={form.hero_title_en}
              onChange={(e) => setForm({ ...form, hero_title_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Title (HI)</label>
            <input
              required
              value={form.hero_title_hi}
              onChange={(e) => setForm({ ...form, hero_title_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Subtitle (EN)</label>
            <textarea
              rows={2}
              value={form.hero_subtitle_en}
              onChange={(e) => setForm({ ...form, hero_subtitle_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Subtitle (HI)</label>
            <textarea
              rows={2}
              value={form.hero_subtitle_hi}
              onChange={(e) => setForm({ ...form, hero_subtitle_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">About Body (EN)</label>
            <textarea
              rows={3}
              value={form.about_body_en}
              onChange={(e) => setForm({ ...form, about_body_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">About Body (HI)</label>
            <textarea
              rows={3}
              value={form.about_body_hi}
              onChange={(e) => setForm({ ...form, about_body_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Our Approach (EN)</label>
            <textarea
              rows={2}
              value={form.about_approach_en || ""}
              onChange={(e) => setForm({ ...form, about_approach_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Our Approach (HI)</label>
            <textarea
              rows={2}
              value={form.about_approach_hi || ""}
              onChange={(e) => setForm({ ...form, about_approach_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Hours (EN)</label>
            <input
              value={form.business_hours_en || ""}
              onChange={(e) => setForm({ ...form, business_hours_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Hours (HI)</label>
            <input
              value={form.business_hours_hi || ""}
              onChange={(e) => setForm({ ...form, business_hours_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Introduction (EN)</label>
            <textarea
              rows={2}
              value={form.footer_description_en || ""}
              onChange={(e) => setForm({ ...form, footer_description_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Introduction (HI)</label>
            <textarea
              rows={2}
              value={form.footer_description_hi || ""}
              onChange={(e) => setForm({ ...form, footer_description_hi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Copyright Text (EN)</label>
            <input
              value={form.copyright_text_en || ""}
              onChange={(e) => setForm({ ...form, copyright_text_en: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Google Maps Embed URL</label>
            <input
              value={form.google_maps_embed_url || ""}
              onChange={(e) => setForm({ ...form, google_maps_embed_url: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Google Search Console Verification Token
            </label>
            <input
              value={form.google_site_verification || ""}
              onChange={(e) =>
                setForm({ ...form, google_site_verification: e.target.value })
              }
              placeholder="Paste meta content token (e.g. abc123xyz)"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Google Business Profile URL
            </label>
            <input
              value={form.google_business_profile_url || ""}
              onChange={(e) =>
                setForm({ ...form, google_business_profile_url: e.target.value })
              }
              placeholder="https://g.page/r/..."
              className={inputClass}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1020]/70 p-4 text-xs space-y-1">
          <p className="font-bold text-[#2563EB] dark:text-[#22D3EE]">
            Active Local SEO NAP Summary
          </p>
          <p className="font-semibold">{form.business_name}</p>
          <p className="text-slate-600 dark:text-slate-300">
            {[
              form.address_line1_en,
              form.address_line2_en,
              form.city_en,
              form.state_en,
              form.postal_code,
              form.country_en,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            Phone: {form.phone} • Email: {form.email}
          </p>
        </div>
      </section>

      {/* Branding, Defaults & Toggles */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-5">
        <h2 className="text-base font-bold">Branding, Preferences & Feature Toggles</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <MediaPickerInput
            label="Logo URL"
            value={form.logo_url || ""}
            onChange={(url) => setForm({ ...form, logo_url: url })}
            folder="branding"
          />
          <MediaPickerInput
            label="Favicon URL"
            value={form.favicon_url || ""}
            onChange={(url) => setForm({ ...form, favicon_url: url })}
            folder="branding"
          />
          <div>
            <label className="mb-1 block text-xs font-semibold">Default Theme</label>
            <select
              value={form.default_theme}
              onChange={(e) =>
                setForm({ ...form, default_theme: e.target.value as ThemePreference })
              }
              className={inputClass}
            >
              <option value="system">System Default</option>
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Default Language</label>
            <select
              value={form.default_locale}
              onChange={(e) =>
                setForm({ ...form, default_locale: e.target.value as Locale })
              }
              className={inputClass}
            >
              <option value="en">English (en)</option>
              <option value="hi">Hindi (hi)</option>
            </select>
          </div>
        </div>

        {/* Brand Color Palette */}
        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Primary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.primary_color || "#2563EB"}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="h-9 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
              />
              <input
                value={form.primary_color || "#2563EB"}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Secondary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.secondary_color || "#6D28D9"}
                onChange={(e) => setForm({ ...form, secondary_color: e.target.value })}
                className="h-9 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
              />
              <input
                value={form.secondary_color || "#6D28D9"}
                onChange={(e) => setForm({ ...form, secondary_color: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.accent_color || "#22D3EE"}
                onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                className="h-9 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
              />
              <input
                value={form.accent_color || "#22D3EE"}
                onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp Default Message (EN)</label>
            <input
              value={form.whatsapp_default_message_en}
              onChange={(e) =>
                setForm({ ...form, whatsapp_default_message_en: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp Default Message (HI)</label>
            <input
              value={form.whatsapp_default_message_hi}
              onChange={(e) =>
                setForm({ ...form, whatsapp_default_message_hi: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.whatsapp_enabled}
              onChange={(e) => setForm({ ...form, whatsapp_enabled: e.target.checked })}
            />
            <span>Enable WhatsApp Integration</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.show_portfolio_section}
              onChange={(e) =>
                setForm({ ...form, show_portfolio_section: e.target.checked })
              }
            />
            <span>Show Portfolio Section (when populated)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.show_testimonials_section}
              onChange={(e) =>
                setForm({ ...form, show_testimonials_section: e.target.checked })
              }
            />
            <span>Show Testimonials Section (when populated)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.show_blog_section}
              onChange={(e) => setForm({ ...form, show_blog_section: e.target.checked })}
            />
            <span>Show Blog Section</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.show_faq_section}
              onChange={(e) => setForm({ ...form, show_faq_section: e.target.checked })}
            />
            <span>Show FAQ Section</span>
          </label>
        </div>
      </section>

      {/* Structured Business Hours & Holiday Notice */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">Business Hours & Holiday Notice</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Working Days (EN)</label>
            <input
              value={form.working_days_en || ""}
              onChange={(e) => setForm({ ...form, working_days_en: e.target.value })}
              placeholder="Monday - Saturday"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Working Days (HI)</label>
            <input
              value={form.working_days_hi || ""}
              onChange={(e) => setForm({ ...form, working_days_hi: e.target.value })}
              placeholder="सोमवार - शनिवार"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Opening Time</label>
            <input
              value={form.opening_time || ""}
              onChange={(e) => setForm({ ...form, opening_time: e.target.value })}
              placeholder="09:30 AM"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Closing Time</label>
            <input
              value={form.closing_time || ""}
              onChange={(e) => setForm({ ...form, closing_time: e.target.value })}
              placeholder="07:00 PM"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Weekly Off (EN)</label>
            <input
              value={form.weekly_off_en || ""}
              onChange={(e) => setForm({ ...form, weekly_off_en: e.target.value })}
              placeholder="Sunday"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Weekly Off (HI)</label>
            <input
              value={form.weekly_off_hi || ""}
              onChange={(e) => setForm({ ...form, weekly_off_hi: e.target.value })}
              placeholder="रविवार"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Holiday / Closed Notice (EN)</label>
            <input
              value={form.holiday_notice_en || ""}
              onChange={(e) => setForm({ ...form, holiday_notice_en: e.target.value })}
              placeholder="Leave empty when open normally"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Holiday / Closed Notice (HI)</label>
            <input
              value={form.holiday_notice_hi || ""}
              onChange={(e) => setForm({ ...form, holiday_notice_hi: e.target.value })}
              placeholder="सामान्य कार्य दिवस पर खाली छोड़ें"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Social Media Links */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold">Social Media Accounts</h2>
          <p className="text-xs text-slate-500">
            Configure verified company social profile URLs. Empty fields stay hidden on the public website.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(["facebook", "instagram", "youtube", "linkedin", "x", "github"] as const).map(
            (key) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-semibold capitalize">
                  {key === "github" ? "GitHub / Other URL" : `${key} URL`}
                </label>
                <input
                  type="url"
                  value={form.social_links?.[key] || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      social_links: {
                        ...(form.social_links || {}),
                        [key]: e.target.value,
                      },
                    })
                  }
                  placeholder={`https://...`}
                  className={inputClass}
                />
              </div>
            )
          )}
        </div>
      </section>

      {/* Analytics & Consent Cookie Notice */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4">
        <h2 className="text-base font-bold">Analytics & Cookie Consent Configuration</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Google Analytics 4 Measurement ID
            </label>
            <input
              value={form.ga4_measurement_id || ""}
              onChange={(e) => setForm({ ...form, ga4_measurement_id: e.target.value })}
              placeholder="G-XXXXXXXXXX (loads only after visitor consent)"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Other Approved Analytics ID (Optional)
            </label>
            <input
              value={form.other_analytics_id || ""}
              onChange={(e) => setForm({ ...form, other_analytics_id: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Cookie Notice Message (EN)</label>
            <textarea
              rows={2}
              value={form.cookie_notice_message_en || ""}
              onChange={(e) =>
                setForm({ ...form, cookie_notice_message_en: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Cookie Notice Message (HI)</label>
            <textarea
              rows={2}
              value={form.cookie_notice_message_hi || ""}
              onChange={(e) =>
                setForm({ ...form, cookie_notice_message_hi: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={form.cookie_notice_enabled !== false}
            onChange={(e) =>
              setForm({ ...form, cookie_notice_enabled: e.target.checked })
            }
          />
          <span>Display Cookie Consent Notice on Public Website</span>
        </label>
      </section>

      {/* Email / SMTP Integration Settings */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
              <span>Email / SMTP Integration</span>
            </h2>
            <p className="text-xs text-slate-500">
              Credentials are stored encrypted in Admin-only storage or read from secure environment variables.
            </p>
          </div>
          <Link
            href="/admin/activity-logs"
            className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
          >
            View Audit Trail →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">SMTP Host</label>
            <input
              value={smtp.smtp_host}
              onChange={(e) => setSmtp({ ...smtp, smtp_host: e.target.value })}
              placeholder="smtp.zoho.in or smtp.gmail.com"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">SMTP Port</label>
            <input
              type="number"
              value={smtp.smtp_port}
              onChange={(e) => setSmtp({ ...smtp, smtp_port: Number(e.target.value) || 587 })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">SMTP Username</label>
            <input
              value={smtp.smtp_username}
              onChange={(e) => setSmtp({ ...smtp, smtp_username: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              SMTP Password {smtp.has_password ? "(Configured — leave blank to keep)" : ""}
            </label>
            <input
              type="password"
              autoComplete="new-password"
              value={smtp.smtp_password}
              onChange={(e) => setSmtp({ ...smtp, smtp_password: e.target.value })}
              placeholder={smtp.has_password ? "••••••••••••" : "Enter SMTP password"}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Sender Email</label>
            <input
              type="email"
              value={smtp.smtp_sender_email}
              onChange={(e) => setSmtp({ ...smtp, smtp_sender_email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Sender Name</label>
            <input
              value={smtp.smtp_sender_name}
              onChange={(e) => setSmtp({ ...smtp, smtp_sender_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Enquiry Notification Recipient
            </label>
            <input
              type="email"
              value={smtp.enquiry_notify_email}
              onChange={(e) =>
                setSmtp({ ...smtp, enquiry_notify_email: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
          <button
            type="button"
            disabled={smtpBusy}
            onClick={handleSaveSmtp}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {smtpBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Save SMTP Settings</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="email"
              aria-label="Test email recipient"
              value={testRecipient}
              onChange={(e) => setTestRecipient(e.target.value)}
              placeholder="recipient@cgsoft.in"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] px-3 py-2 text-xs"
            />
            <button
              type="button"
              disabled={smtpBusy}
              onClick={handleSendTestEmail}
              className="inline-flex items-center gap-1.5 rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send Test Email</span>
            </button>
          </div>
        </div>
      </section>
    </form>
  );
}
