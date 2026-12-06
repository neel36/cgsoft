import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import {
  getHomepageSectionsData,
  getPublishedFaqs,
  getPublishedServices,
  getRequestPreferences,
  getSeoConfig,
  getServiceBySlug,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  buildServiceWhatsAppMessage,
  buildWhatsAppUrl,
  formatServicePrice,
  localized,
  localizedArray,
} from "@/lib/i18n/locale";
import { buildPageMetadata, buildServiceJsonLd } from "@/lib/seo/metadata";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { JsonLd } from "@/components/shared/JsonLd";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CallButton } from "@/components/public/CallButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [settings, seo, service] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("services"),
    getServiceBySlug(slug),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  if (!service) {
    return buildPageMetadata(seo, settings, locale);
  }

  const title =
    localized(service as unknown as Record<string, unknown>, "seo_title", locale) ||
    `${localized(service as unknown as Record<string, unknown>, "title", locale)} | ${settings.business_name}`;
  const description =
    localized(service as unknown as Record<string, unknown>, "seo_description", locale) ||
    localized(service as unknown as Record<string, unknown>, "short_description", locale);

  return buildPageMetadata(seo, settings, locale, {
    title,
    description,
    keywords: service.seo_keywords,
    path: `/services/${service.slug}`,
    ogImage: service.cover_image_url,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, service, allServices, sectionsData] = await Promise.all([
    getSiteSettings(),
    getServiceBySlug(slug),
    getPublishedServices(),
    getHomepageSectionsData(),
  ]);

  if (!service) {
    notFound();
  }

  const [specificFaqs, generalFaqs] = await Promise.all([
    getPublishedFaqs(service.id),
    getPublishedFaqs(),
  ]);
  const faqs = specificFaqs.length > 0 ? specificFaqs : generalFaqs.slice(0, 4);

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  const title = localized(service as unknown as Record<string, unknown>, "title", locale);
  const shortIntro = localized(
    service as unknown as Record<string, unknown>,
    "short_description",
    locale
  );
  const fullDesc = localized(
    service as unknown as Record<string, unknown>,
    "full_description",
    locale
  );
  const features = localizedArray(
    service as unknown as Record<string, unknown>,
    "features",
    locale
  );
  const benefits = localizedArray(
    service as unknown as Record<string, unknown>,
    "benefits",
    locale
  );
  const subServices = localizedArray(
    service as unknown as Record<string, unknown>,
    "sub_services",
    locale
  );
  const deliverables = localizedArray(
    service as unknown as Record<string, unknown>,
    "deliverables",
    locale
  );
  const relatedServices = allServices
    .filter((s) => s.id !== service.id)
    .slice(0, 3);

  const price = formatServicePrice(service, locale);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    buildServiceWhatsAppMessage(title, locale)
  );

  return (
    <div className="space-y-14 pb-16">
      <JsonLd data={buildServiceJsonLd(service, settings, locale)} />

      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-50/80 via-[#F8FAFC] to-purple-50/60 dark:from-[#0E152B] dark:via-[#0B1020] dark:to-[#111936]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              items={[
                { label: dict.nav.services, href: "/services" },
                { label: title },
              ]}
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{dict.common.backToServices}</span>
            </Link>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className={service.cover_image_url ? "lg:col-span-7 space-y-5" : "lg:col-span-9 space-y-5"}>
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl brand-gradient text-white shadow-md">
                  <DynamicIcon name={service.icon_name} className="h-7 w-7" />
                </div>
                <div>
                  {service.is_primary_focus && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-cyan-500/15 px-3 py-0.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                      <Sparkles className="h-3 w-3" />
                      {dict.common.primaryFocus}
                    </span>
                  )}
                  <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                    {title}
                  </h1>
                </div>
              </div>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                {shortIntro}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#quote-form"
                  className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-3 text-sm font-semibold text-white shadow-sm"
                >
                  <span>{locale === "hi" ? "कोटेशन प्राप्त करें" : "Get a Quote"}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                {settings.whatsapp_enabled && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {locale === "hi" ? "व्हाट्सएप पूछताछ" : "WhatsApp Enquiry"}
                    </span>
                  </a>
                )}

                <CallButton phone={settings.phone} className="py-3" />
              </div>
            </div>

            {service.cover_image_url && (
              <div className="lg:col-span-5">
                <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md">
                  <Image
                    src={service.cover_image_url}
                    alt={title}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-10">
          {/* Detailed Description */}
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
              {locale === "hi" ? "विस्तृत विवरण" : "Detailed Overview"}
            </h2>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
              {fullDesc}
            </p>
          </section>

          {/* Pricing Card */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {dict.sections.servicePricing}
              </p>
              <p className="mt-1 text-xl font-bold text-[#2563EB] dark:text-[#22D3EE]">
                {price.text}
              </p>
            </div>
            {settings.whatsapp_enabled && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{dict.common.chatOnWhatsApp}</span>
              </a>
            )}
          </section>

          {/* Sub-services */}
          {subServices.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "शामिल उप-सेवाएं" : "Sub-Services Included"}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {subServices.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                    <span className="text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Features */}
          {features.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                {dict.sections.keyCapabilities}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {features.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Benefits */}
          {benefits.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                {locale === "hi" ? "व्यावसायिक लाभ" : "Key Benefits"}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {benefits.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E152B] p-4"
                  >
                    <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-[#6D28D9] dark:text-[#22D3EE]" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Deliverables */}
          {deliverables.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                {dict.sections.deliverables}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {deliverables.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4"
                  >
                    <Layers className="h-5 w-5 shrink-0 text-[#6D28D9] dark:text-[#22D3EE]" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Working Process */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
              {localized(
                sectionsData.workingProcess as unknown as Record<string, unknown>,
                "title",
                locale
              )}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {sectionsData.workingProcess.steps.map((step) => (
                <div
                  key={step.step}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-4 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md brand-gradient text-[11px] font-bold text-white">
                      {step.step}
                    </span>
                    <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                      {localized(
                        step as unknown as Record<string, unknown>,
                        "title",
                        locale
                      )}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {localized(
                      step as unknown as Record<string, unknown>,
                      "desc",
                      locale
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          {faqs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                {dict.sections.faqTitle}
              </h2>
              <FaqAccordion faqs={faqs} locale={locale} />
            </section>
          )}
        </div>

        <div id="quote-form" className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
              {dict.contactForm.title}
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-600 dark:text-slate-300">
              {dict.contactForm.subtitle}
            </p>
            <EnquiryForm
              services={allServices}
              settings={settings}
              defaultServiceSlug={service.slug}
              sourcePage={`/services/${service.slug}`}
            />
          </div>
        </div>
      </div>

      {/* Related Services */}
      {relatedServices.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 border-t border-slate-200 dark:border-slate-800 pt-12">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            {locale === "hi" ? "अन्य संबंधित सेवाएं" : "Related Services"}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedServices.map((rel) => (
              <Link
                key={rel.id}
                href={`/services/${rel.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors space-y-2"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
                  <DynamicIcon name={rel.icon_name} className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#2563EB]">
                  {localized(rel as unknown as Record<string, unknown>, "title", locale)}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {localized(
                    rel as unknown as Record<string, unknown>,
                    "short_description",
                    locale
                  )}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
