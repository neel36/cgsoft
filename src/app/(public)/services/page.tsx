import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  getPublishedServices,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatServicePrice, localized, localizedArray } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("services"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale);
}

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  const primary = services.filter((s) => s.is_primary_focus);
  const others = services.filter((s) => !s.is_primary_focus);
  const exploreLabel = locale === "hi" ? "सेवाएं देखें" : "Explore Services";

  const renderCard = (service: (typeof services)[number], prominent = false) => {
    const title = localized(
      service as unknown as Record<string, unknown>,
      "title",
      locale
    );
    const subServices = localizedArray(
      service as unknown as Record<string, unknown>,
      "sub_services",
      locale
    ).slice(0, prominent ? 7 : 4);
    const price = formatServicePrice(service, locale);

    return (
      <div
        key={service.id}
        className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-[#111936] overflow-hidden shadow-sm transition-colors ${
          prominent
            ? "border-blue-200 dark:border-cyan-500/30 hover:border-[#2563EB] dark:hover:border-[#22D3EE]"
            : "border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 dark:hover:border-[#22D3EE]/60"
        }`}
      >
        <div>
          {service.cover_image_url ? (
            <div className="relative h-44 w-full">
              <Image
                src={service.cover_image_url}
                alt={title}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className={`px-6 pt-6 pb-4 ${
                prominent
                  ? "bg-gradient-to-br from-blue-50/90 to-purple-50/70 dark:from-blue-950/40 dark:to-purple-950/30 border-b border-slate-100 dark:border-slate-800"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl brand-gradient text-white shadow-sm">
                  <DynamicIcon name={service.icon_name} className="h-6 w-6" />
                </div>
                {service.is_primary_focus && (
                  <span className="rounded-full bg-blue-100 dark:bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {dict.common.primaryFocus}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="p-6 space-y-3">
            {service.cover_image_url && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white">
                  <DynamicIcon name={service.icon_name} className="h-5 w-5" />
                </div>
                {service.is_primary_focus && (
                  <span className="rounded-full bg-blue-50 dark:bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {dict.common.primaryFocus}
                  </span>
                )}
              </div>
            )}

            <h3 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
              {title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                service as unknown as Record<string, unknown>,
                "short_description",
                locale
              )}
            </p>

            {subServices.length > 0 && (
              <ul className="pt-2 space-y-1.5">
                {subServices.map((sub, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                    <span>{sub}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="px-6 py-4 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-[#6D28D9] dark:text-[#22D3EE]">
            {price.text}
          </span>
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl brand-gradient px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
          >
            <span>{exploreLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <Breadcrumbs items={[{ label: dict.nav.services }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
          {dict.sections.servicesEyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          {dict.sections.servicesTitle}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {dict.sections.servicesSubtitle}
        </p>
      </div>

      {primary.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {dict.sections.primaryFocusTitle}
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {primary.map((s) => renderCard(s, true))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {dict.sections.additionalServicesTitle}
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => renderCard(s, false))}
          </div>
        </section>
      )}
    </div>
  );
}
