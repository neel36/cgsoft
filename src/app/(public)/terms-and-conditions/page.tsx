import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getLegalPageByKey,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { localized } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LegalPageTemplate } from "@/components/sections/LegalPageTemplate";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo, page] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("terms-and-conditions"),
    getLegalPageByKey("terms-and-conditions"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale, {
    title: page
      ? `${localized(page as unknown as Record<string, unknown>, "title", locale)} | ${settings.business_name}`
      : undefined,
    path: "/terms-and-conditions",
  });
}

export default async function TermsPage() {
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    getLegalPageByKey("terms-and-conditions"),
  ]);
  if (!page) notFound();

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  return (
    <LegalPageTemplate
      title={localized(page as unknown as Record<string, unknown>, "title", locale)}
      subtitle={localized(page as unknown as Record<string, unknown>, "subtitle", locale)}
      content={localized(page as unknown as Record<string, unknown>, "content", locale)}
      settings={settings}
    />
  );
}
