import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Star } from "lucide-react";
import {
  getHomepageSectionsData,
  getPublishedBlogPosts,
  getPublishedFaqs,
  getPublishedPortfolio,
  getPublishedServices,
  getPublishedTestimonials,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  buildWhatsAppUrl,
  formatServicePrice,
  localized,
  localizedArray,
} from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HeroSection } from "@/components/sections/HeroSection";
import { CtaSection } from "@/components/sections/CtaSection";
import type { HomepageSectionKey } from "@/types/database";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("home"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale);
}

const DEFAULT_ORDER: HomepageSectionKey[] = [
  "hero",
  "services",
  "why_choose",
  "about",
  "process",
  "portfolio",
  "testimonials",
  "blog",
  "faq",
  "cta",
];

export default async function HomePage() {
  const [
    settings,
    services,
    portfolio,
    testimonials,
    blogPosts,
    faqs,
    sectionsData,
  ] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
    getPublishedPortfolio(),
    getPublishedTestimonials(),
    getPublishedBlogPosts(4),
    getPublishedFaqs(),
    getHomepageSectionsData(),
  ]);

  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  const primaryServices = services.filter((s) => s.is_primary_focus);
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    localized(
      settings as unknown as Record<string, unknown>,
      "whatsapp_default_message",
      locale
    )
  );

  const order: HomepageSectionKey[] =
    Array.isArray(settings.section_order) && settings.section_order.length > 0
      ? settings.section_order
      : DEFAULT_ORDER;

  const sectionBlocks: Record<HomepageSectionKey, ReactNode> = {
    hero:
      settings.show_hero_section !== false ? (
        <HeroSection
          key="hero"
          badge={localized(
            settings as unknown as Record<string, unknown>,
            "hero_badge",
            locale
          )}
          title={localized(
            settings as unknown as Record<string, unknown>,
            "hero_title",
            locale
          )}
          subtitle={localized(
            settings as unknown as Record<string, unknown>,
            "hero_subtitle",
            locale
          )}
          primaryCta={{
            label: localized(
              settings as unknown as Record<string, unknown>,
              "hero_cta_secondary",
              locale
            ),
            href: settings.hero_cta_secondary_href || "/services",
          }}
          secondaryCta={{
            label: localized(
              settings as unknown as Record<string, unknown>,
              "hero_cta_primary",
              locale
            ),
            href: settings.hero_cta_primary_href || "/contact",
          }}
          whatsappHref={settings.whatsapp_enabled ? whatsappHref : undefined}
          whatsappLabel={locale === "hi" ? "व्हाट्सएप करें" : "WhatsApp Us"}
          rightContent={
            <div className="space-y-4">
              {settings.hero_image_url && (
                <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <Image
                    src={settings.hero_image_url}
                    alt={settings.business_name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                    priority
                  />
                </div>
              )}
              {primaryServices.map((service) => {
                const features = localizedArray(
                  service as unknown as Record<string, unknown>,
                  "features",
                  locale
                );
                const price = formatServicePrice(service, locale);
                return (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug}`}
                    className="group block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 shadow-sm hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl brand-gradient text-white shadow-sm">
                          <DynamicIcon name={service.icon_name} className="h-6 w-6" />
                        </div>
                        <div>
                          <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                            {dict.common.primaryFocus}
                          </span>
                          <h2 className="mt-1 text-lg font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#2563EB] dark:group-hover:text-[#22D3EE] transition-colors">
                            {localized(
                              service as unknown as Record<string, unknown>,
                              "title",
                              locale
                            )}
                          </h2>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 group-hover:text-[#2563EB] dark:group-hover:text-[#22D3EE] transition-all" />
                    </div>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                      {localized(
                        service as unknown as Record<string, unknown>,
                        "short_description",
                        locale
                      )}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {features[0] || ""}
                      </span>
                      <span className="text-xs font-semibold text-[#6D28D9] dark:text-[#22D3EE]">
                        {price.text}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          }
        />
      ) : null,

    services:
      settings.show_services_section !== false ? (
        <section
          key="services"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <SectionHeading
              eyebrow={dict.sections.servicesEyebrow}
              title={dict.sections.servicesTitle}
              subtitle={dict.sections.servicesSubtitle}
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline shrink-0"
            >
              <span>{dict.common.viewAllServices}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} locale={locale} />
            ))}
          </div>
        </section>
      ) : null,

    why_choose:
      settings.show_why_choose_section !== false ? (
        <section
          key="why_choose"
          className="border-y border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0E152B]"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={dict.sections.whyCgsoftEyebrow}
              title={localized(
                sectionsData.whyChoose as unknown as Record<string, unknown>,
                "title",
                locale
              )}
              subtitle={localized(
                sectionsData.whyChoose as unknown as Record<string, unknown>,
                "subtitle",
                locale
              )}
              className="mb-10"
            />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sectionsData.whyChoose.items.map((pillar, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white">
                    <DynamicIcon name={pillar.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {localized(
                      pillar as unknown as Record<string, unknown>,
                      "title",
                      locale
                    )}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {localized(
                      pillar as unknown as Record<string, unknown>,
                      "desc",
                      locale
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null,

    about:
      settings.show_about_section !== false ? (
        <section
          key="about"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
                {settings.business_name}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                {localized(
                  settings as unknown as Record<string, unknown>,
                  "about_title",
                  locale
                )}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {localized(
                  settings as unknown as Record<string, unknown>,
                  "intro",
                  locale
                )}
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95"
              >
                <span>{locale === "hi" ? "अधिक जानें" : "Learn More"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null,

    process:
      settings.show_process_section !== false ? (
        <section
          key="process"
          className="border-y border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0E152B]"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={locale === "hi" ? "5-चरणीय प्रक्रिया" : "How We Deliver"}
              title={localized(
                sectionsData.workingProcess as unknown as Record<string, unknown>,
                "title",
                locale
              )}
              subtitle={localized(
                sectionsData.workingProcess as unknown as Record<string, unknown>,
                "subtitle",
                locale
              )}
              className="mb-10"
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {sectionsData.workingProcess.steps.map((step) => (
                <div
                  key={step.step}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-3"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg brand-gradient text-xs font-bold text-white">
                    {step.step}
                  </span>
                  <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {localized(
                      step as unknown as Record<string, unknown>,
                      "title",
                      locale
                    )}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {localized(
                      step as unknown as Record<string, unknown>,
                      "desc",
                      locale
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null,

    portfolio:
      settings.show_portfolio_section && portfolio.length > 0 ? (
        <section
          key="portfolio"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="flex items-end justify-between gap-4 mb-10">
            <SectionHeading
              eyebrow={dict.sections.portfolioEyebrow}
              title={dict.sections.portfolioTitle}
            />
            <Link
              href="/portfolio"
              className="text-sm font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline shrink-0"
            >
              {dict.common.learnMore}
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {portfolio.slice(0, 3).map((project) => (
              <Link
                key={project.id}
                href={`/portfolio/${project.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] overflow-hidden hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
              >
                {project.cover_image_url && (
                  <div className="relative h-48 w-full">
                    <Image
                      src={project.cover_image_url}
                      alt={localized(
                        project as unknown as Record<string, unknown>,
                        "title",
                        locale
                      )}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-2">
                  <span className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                    {localized(
                      project as unknown as Record<string, unknown>,
                      "category",
                      locale
                    )}
                  </span>
                  <h3 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#2563EB]">
                    {localized(
                      project as unknown as Record<string, unknown>,
                      "title",
                      locale
                    )}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {localized(
                      project as unknown as Record<string, unknown>,
                      "summary",
                      locale
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null,

    testimonials:
      settings.show_testimonials_section && testimonials.length > 0 ? (
        <section
          key="testimonials"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <SectionHeading
            eyebrow={dict.sections.testimonialsEyebrow}
            title={dict.sections.testimonialsTitle}
            className="mb-10"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((item) => (
              <blockquote
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 space-y-4"
              >
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  “{localized(item as unknown as Record<string, unknown>, "quote", locale)}”
                </p>
                <footer className="text-xs">
                  <p className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {item.client_name}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {[
                      localized(
                        item as unknown as Record<string, unknown>,
                        "client_role",
                        locale
                      ),
                      item.company_name,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null,

    blog:
      settings.show_blog_section && blogPosts.length > 0 ? (
        <section
          key="blog"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="flex items-end justify-between gap-4 mb-10">
            <SectionHeading
              eyebrow={dict.sections.blogEyebrow}
              title={dict.sections.blogTitle}
            />
            <Link
              href="/blog"
              className="text-sm font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline shrink-0"
            >
              {dict.common.learnMore}
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {blogPosts.slice(0, 4).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors space-y-3"
              >
                <span className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                  {localized(post as unknown as Record<string, unknown>, "category", locale)}
                </span>
                <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#2563EB] dark:group-hover:text-[#22D3EE]">
                  {localized(post as unknown as Record<string, unknown>, "title", locale)}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                  {localized(post as unknown as Record<string, unknown>, "excerpt", locale)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null,

    faq:
      settings.show_faq_section && faqs.length > 0 ? (
        <section
          key="faq"
          className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <SectionHeading
            eyebrow={dict.sections.faqEyebrow}
            title={dict.sections.faqTitle}
            align="center"
            className="mb-10"
          />
          <FaqAccordion faqs={faqs.slice(0, 6)} locale={locale} />
        </section>
      ) : null,

    cta:
      settings.show_cta_section !== false ? (
        <CtaSection
          key="cta"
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
      ) : null,
  };

  return <>{order.map((sectionKey) => sectionBlocks[sectionKey])}</>;
}
