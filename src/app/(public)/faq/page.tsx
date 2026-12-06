import type { Metadata } from "next";
import {
  getPublishedFaqs,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildFaqJsonLd, buildPageMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { FaqExplorer } from "@/components/public/FaqExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("faq"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale);
}

export default async function FaqPage() {
  const [settings, faqs] = await Promise.all([
    getSiteSettings(),
    getPublishedFaqs(),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      {faqs.length > 0 && <JsonLd data={buildFaqJsonLd(faqs, locale)} />}

      <Breadcrumbs items={[{ label: dict.nav.faq }]} />

      <div className="space-y-3 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
          {dict.sections.faqEyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          {dict.sections.faqTitle}
        </h1>
      </div>

      {faqs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-10 text-center text-sm text-slate-600 dark:text-slate-300">
          {dict.sections.faqEmptyBody}
        </div>
      ) : (
        <FaqExplorer faqs={faqs} locale={locale} />
      )}
    </div>
  );
}
