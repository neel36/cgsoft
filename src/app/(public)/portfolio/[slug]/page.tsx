import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, ExternalLink } from "lucide-react";
import {
  getPortfolioBySlug,
  getPublishedServices,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localized } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { SafeRichText } from "@/components/common/SafeRichText";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [settings, seo, project] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("portfolio"),
    getPortfolioBySlug(slug),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  if (!project) {
    return buildPageMetadata(seo, settings, locale);
  }

  return buildPageMetadata(seo, settings, locale, {
    title:
      localized(project as unknown as Record<string, unknown>, "seo_title", locale) ||
      `${localized(project as unknown as Record<string, unknown>, "title", locale)} | ${settings.business_name}`,
    description:
      localized(project as unknown as Record<string, unknown>, "seo_description", locale) ||
      localized(project as unknown as Record<string, unknown>, "summary", locale),
    path: `/portfolio/${project.slug}`,
    ogImage: project.cover_image_url,
  });
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, project, services] = await Promise.all([
    getSiteSettings(),
    getPortfolioBySlug(slug),
    getPublishedServices(),
  ]);

  if (!project) {
    notFound();
  }

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);
  const title = localized(project as unknown as Record<string, unknown>, "title", locale);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: dict.nav.portfolio, href: "/portfolio" },
            { label: title },
          ]}
        />
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{dict.nav.portfolio}</span>
        </Link>
      </div>

      <header className="space-y-3">
        <span className="inline-flex rounded-full bg-blue-50 dark:bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
          {localized(project as unknown as Record<string, unknown>, "category", locale)}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          {title}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {localized(project as unknown as Record<string, unknown>, "summary", locale)}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
          {project.client_name && <span>Client: {project.client_name}</span>}
          {project.completion_date && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {project.completion_date}
            </span>
          )}
        </div>
      </header>

      {project.cover_image_url && (
        <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <Image
            src={project.cover_image_url}
            alt={title}
            fill
            className="object-cover"
          />
        </div>
      )}

      <SafeRichText
        content={localized(
          project as unknown as Record<string, unknown>,
          "description",
          locale
        )}
      />

      {Array.isArray(project.gallery_urls) && project.gallery_urls.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {locale === "hi" ? "प्रोजेक्ट गैलरी" : "Project Gallery"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {project.gallery_urls.map((imgUrl, idx) => (
              <div
                key={idx}
                className="relative h-56 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
              >
                <Image
                  src={imgUrl}
                  alt={`${title} - ${idx + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {Array.isArray(project.tech_stack) && project.tech_stack.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-slate-200 dark:border-slate-800 pt-6">
          {project.tech_stack.map((tech) => (
            <span
              key={tech}
              className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {project.project_url && (
        <div>
          <a
            href={project.project_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2.5 text-sm font-semibold text-white"
          >
            <span>{dict.common.learnMore}</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      )}

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {locale === "hi"
              ? "ऐसा ही प्रोजेक्ट बनवाना चाहते हैं?"
              : "Interested in a Similar Project?"}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {dict.contactForm.subtitle}
          </p>
        </div>
        <EnquiryForm
          services={services}
          settings={settings}
          sourcePage={`/portfolio/${project.slug}`}
        />
      </section>
    </article>
  );
}
