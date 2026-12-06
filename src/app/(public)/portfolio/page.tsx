import type { Metadata } from "next";
import {
  getPublishedPortfolio,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { PortfolioExplorer } from "@/components/public/PortfolioExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("portfolio"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale);
}

export default async function PortfolioPage() {
  const [settings, projects] = await Promise.all([
    getSiteSettings(),
    getPublishedPortfolio(),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: dict.nav.portfolio }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
          {dict.sections.portfolioEyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          {dict.sections.portfolioTitle}
        </h1>
      </div>

      <PortfolioExplorer projects={projects} locale={locale} />
    </div>
  );
}
