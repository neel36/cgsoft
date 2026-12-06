import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isProtectedSystemPage } from "@/lib/auth/rbac";
import {
  getPublishedCustomPageBySlug,
  getRequestPreferences,
  getSiteSettings,
} from "@/lib/cms/queries";
import { buildWhatsAppUrl, localized } from "@/lib/i18n/locale";
import { SafeRichText } from "@/components/common/SafeRichText";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CtaSection } from "@/components/sections/CtaSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (isProtectedSystemPage(slug)) {
    notFound();
  }

  const [page, settings] = await Promise.all([
    getPublishedCustomPageBySlug(slug),
    getSiteSettings(),
  ]);

  if (!page) {
    notFound();
  }

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  const title =
    (locale === "hi" ? page.seo_title_hi : page.seo_title_en) ||
    localized(page as unknown as Record<string, unknown>, "title", locale);
  const description =
    (locale === "hi" ? page.seo_description_hi : page.seo_description_en) ||
    localized(page as unknown as Record<string, unknown>, "subtitle", locale) ||
    settings.tagline_en;

  return {
    title: `${title} | ${settings.business_name}`,
    description,
    keywords: page.seo_keywords || undefined,
    openGraph: page.featured_image_url
      ? { images: [{ url: page.featured_image_url }] }
      : undefined,
  };
}

export default async function CustomCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (isProtectedSystemPage(slug)) {
    notFound();
  }

  const [page, settings] = await Promise.all([
    getPublishedCustomPageBySlug(slug),
    getSiteSettings(),
  ]);

  if (!page) {
    notFound();
  }

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  const title = localized(page as unknown as Record<string, unknown>, "title", locale);
  const subtitle = localized(page as unknown as Record<string, unknown>, "subtitle", locale);
  const content = localized(page as unknown as Record<string, unknown>, "content", locale);

  const ctaTitle = localized(settings as unknown as Record<string, unknown>, "cta_title", locale);
  const ctaSubtitle = localized(settings as unknown as Record<string, unknown>, "cta_subtitle", locale);
  const ctaPrimaryLabel = localized(settings as unknown as Record<string, unknown>, "hero_cta_primary", locale);
  const whatsappHref = settings.whatsapp_enabled
    ? buildWhatsAppUrl(
        settings.whatsapp_number,
        localized(settings as unknown as Record<string, unknown>, "whatsapp_default_message", locale)
      )
    : undefined;

  return (
    <div>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <Breadcrumbs items={[{ label: title }]} />

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {page.featured_image_url && (
          <div className="relative h-64 sm:h-80 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800">
            <Image
              src={page.featured_image_url}
              alt={title}
              fill
              className="object-cover"
            />
          </div>
        )}

        <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 sm:p-10 shadow-sm">
          <SafeRichText content={content} />
        </article>
      </section>

      <CtaSection
        title={ctaTitle}
        subtitle={ctaSubtitle}
        primaryLabel={ctaPrimaryLabel}
        primaryHref={settings.hero_cta_primary_href || "/contact"}
        whatsappHref={whatsappHref}
        whatsappLabel={locale === "hi" ? "व्हाट्सएप पर बात करें" : "WhatsApp Us"}
        phone={settings.phone}
      />
    </div>
  );
}
