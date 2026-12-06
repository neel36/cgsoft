"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings2, ShieldCheck, X } from "lucide-react";
import { useAppPreferences } from "@/components/shared/AppPreferencesProvider";
import type { SiteSettings } from "@/types/database";

export const CONSENT_STORAGE_KEY = "cgsoft_cookie_consent_v2";
export const CONSENT_UPDATED_EVENT = "cgsoft-consent-updated";

export interface CookieConsentPreferences {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

export function readCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(analytics: boolean): CookieConsentPreferences {
  const record: CookieConsentPreferences = {
    essential: true,
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: record }));
  } catch {
    // ignore storage failure
  }
  return record;
}

export function CookieNotice({ settings }: { settings: SiteSettings }) {
  const { locale } = useAppPreferences();
  const [bannerOpen, setBannerOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    if (settings.cookie_notice_enabled === false) {
      return;
    }

    const timer = window.setTimeout(() => {
      const existing = readCookieConsent();
      if (!existing) {
        setBannerOpen(true);
      } else {
        setAnalyticsEnabled(existing.analytics);
      }
    }, 350);

    const openPrefsListener = () => {
      const existing = readCookieConsent();
      setAnalyticsEnabled(Boolean(existing?.analytics));
      setPrefsOpen(true);
    };

    window.addEventListener("cgsoft-open-cookie-prefs", openPrefsListener);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("cgsoft-open-cookie-prefs", openPrefsListener);
    };
  }, [settings.cookie_notice_enabled]);

  if (settings.cookie_notice_enabled === false) return null;

  const customMessage =
    locale === "hi"
      ? settings.cookie_notice_message_hi
      : settings.cookie_notice_message_en;

  const defaultMessage =
    locale === "hi"
      ? "हम भाषा और थीम प्राथमिकताओं को सहेजने के लिए आवश्यक कुकीज़ का उपयोग करते हैं। एनालिटिक्स कुकीज़ केवल आपकी सहमति से ही लोड होती हैं।"
      : "We use essential cookies to remember your language and theme preferences. Optional analytics cookies are only loaded if you consent.";

  const acceptAll = () => {
    saveCookieConsent(true);
    setAnalyticsEnabled(true);
    setBannerOpen(false);
    setPrefsOpen(false);
  };

  const rejectNonEssential = () => {
    saveCookieConsent(false);
    setAnalyticsEnabled(false);
    setBannerOpen(false);
    setPrefsOpen(false);
  };

  const saveCustom = () => {
    saveCookieConsent(analyticsEnabled);
    setBannerOpen(false);
    setPrefsOpen(false);
  };

  return (
    <>
      {bannerOpen && !prefsOpen && (
        <div
          role="region"
          aria-label={locale === "hi" ? "कुकी सूचना" : "Cookie Notice"}
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-lg z-30 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111936] p-4 shadow-xl"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#22D3EE] mt-0.5" />
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <p className="leading-relaxed">{customMessage || defaultMessage}</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={acceptAll}
                  className="rounded-lg brand-gradient px-3 py-1.5 font-semibold text-white"
                >
                  {locale === "hi" ? "सभी स्वीकार करें" : "Accept All"}
                </button>
                <button
                  type="button"
                  onClick={rejectNonEssential}
                  className="rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-1.5 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {locale === "hi" ? "केवल आवश्यक" : "Reject Non-Essential"}
                </button>
                <button
                  type="button"
                  onClick={() => setPrefsOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  <span>{locale === "hi" ? "प्राथमिकताएं" : "Preferences"}</span>
                </button>
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-slate-500 hover:underline ml-auto"
                >
                  {locale === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {prefsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={locale === "hi" ? "कुकी प्राथमिकताएं" : "Cookie Preferences"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "कुकी प्राथमिकताएं प्रबंधित करें" : "Manage Cookie Preferences"}
              </h2>
              <button
                type="button"
                onClick={() => setPrefsOpen(false)}
                aria-label="Close preferences"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {locale === "hi" ? "आवश्यक कुकीज़" : "Essential Cookies"}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {locale === "hi"
                      ? "भाषा (EN/HI), थीम और सुरक्षित सत्र के लिए आवश्यक।"
                      : "Required for language (EN/HI), theme selection, and security."}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                  {locale === "hi" ? "सदैव सक्रिय" : "Always Active"}
                </span>
              </div>

              <label className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-3 cursor-pointer">
                <div>
                  <p className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {locale === "hi" ? "वैकल्पिक एनालिटिक्स" : "Optional Analytics"}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {locale === "hi"
                      ? "केवल सहमति मिलने पर ही Google Analytics लोड करता है।"
                      : "Loads analytics only when enabled and configured."}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1"
                />
              </label>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={rejectNonEssential}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold"
              >
                {locale === "hi" ? "अस्वीकार करें" : "Reject Non-Essential"}
              </button>
              <button
                type="button"
                onClick={saveCustom}
                className="rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white"
              >
                {locale === "hi" ? "सहेजें" : "Save Preferences"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
