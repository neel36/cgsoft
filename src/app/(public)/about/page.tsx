import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Compass,
  Cpu,
  Layers,
  Lightbulb,
  ShieldCheck,
  Target,
} from "lucide-react";
import {
  getHomepageSectionsData,
  getPublishedServices,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildWhatsAppUrl, localized } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CtaSection } from "@/components/sections/CtaSection";
import { DynamicIcon } from "@/components/shared/DynamicIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("about"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale);
}

export default async function AboutPage() {
  const [settings, services, sectionsData] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
    getHomepageSectionsData(),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    localized(
      settings as unknown as Record<string, unknown>,
      "whatsapp_default_message",
      locale
    )
  );

  return (
    <div className="space-y-16 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <Breadcrumbs items={[{ label: dict.nav.about }]} />

        {/* 1. Company Introduction */}
        <section className="max-w-4xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
            {settings.business_name} • {settings.business_type}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            {localized(
              settings as unknown as Record<string, unknown>,
              "about_title",
              locale
            )}
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            {localized(
              settings as unknown as Record<string, unknown>,
              "about_body",
              locale
            )}
          </p>
        </section>

        {/* 2 & 3. Mission & Vision */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-8 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl brand-gradient text-white">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
              {dict.sections.aboutMission}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                settings as unknown as Record<string, unknown>,
                "mission",
                locale
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-8 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl brand-gradient text-white">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
              {dict.sections.aboutVision}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                settings as unknown as Record<string, unknown>,
                "vision",
                locale
              )}
            </p>
          </div>
        </section>

        {/* 4, 5, 6, 7. Our Approach, Expertise, Why Choose Us & Technology */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-7 space-y-3">
            <div className="flex items-center gap-3">
              <Lightbulb className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE]" />
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "हमारा दृष्टिकोण" : "Our Approach"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                settings as unknown as Record<string, unknown>,
                "about_approach",
                locale
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-7 space-y-3">
            <div className="flex items-center gap-3">
              <Layers className="h-5 w-5 text-[#6D28D9] dark:text-[#22D3EE]" />
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "हमारी विशेषज्ञता" : "Our Expertise"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                settings as unknown as Record<string, unknown>,
                "about_expertise",
                locale
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-7 space-y-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE]" />
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "हमें क्यों चुनें" : "Why Choose Us"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                settings as unknown as Record<string, unknown>,
                "about_why_us",
                locale
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-7 space-y-3">
            <div className="flex items-center gap-3">
              <Cpu className="h-5 w-5 text-[#6D28D9] dark:text-[#22D3EE]" />
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "टेक्नोलॉजी और नवाचार" : "Technology & Innovation"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(
                settings as unknown as Record<string, unknown>,
                "about_tech",
                locale
              )}
            </p>
          </div>
        </section>

        {/* Core Why Choose Us Pillars */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {localized(
              sectionsData.whyChoose as unknown as Record<string, unknown>,
              "title",
              locale
            )}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sectionsData.whyChoose.items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
                    <DynamicIcon name={item.icon} className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {localized(
                      item as unknown as Record<string, unknown>,
                      "title",
                      locale
                    )}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {localized(
                    item as unknown as Record<string, unknown>,
                    "desc",
                    locale
                  )}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Complete Services Directory */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-8 space-y-5">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {dict.sections.servicesTitle}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
              >
                <span>
                  {localized(
                    service as unknown as Record<string, unknown>,
                    "title",
                    locale
                  )}
                </span>
                <ArrowRight className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 8. CTA */}
      <CtaSection
        title={localized(
          settings as unknown as Record<string, unknown>,
          "cta_title",
          locale
        )}
        subtitle={localized(
          settings as unknown as Record<string, unknown>,
          "cta_subtitle",
          locale
        )}
        primaryLabel={locale === "hi" ? "संपर्क करें" : "Contact Us"}
        whatsappHref={settings.whatsapp_enabled ? whatsappHref : undefined}
        whatsappLabel={locale === "hi" ? "व्हाट्सएप करें" : "WhatsApp Now"}
        phone={settings.phone}
      />
    </div>
  );
}
