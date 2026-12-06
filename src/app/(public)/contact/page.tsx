import type { Metadata } from "next";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  getPublishedServices,
  getRequestPreferences,
  getSeoConfig,
  getSiteSettings,
} from "@/lib/cms/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildWhatsAppUrl, localized } from "@/lib/i18n/locale";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoConfig("contact"),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  return buildPageMetadata(seo, settings, locale);
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const sourcePage = type === "quote" ? "/contact?type=quote" : "/contact";
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );
  const dict = getDictionary(locale);

  const addressParts =
    locale === "hi"
      ? [
          settings.address_line1_hi,
          settings.address_line2_hi,
          settings.state_hi,
          settings.postal_code,
          settings.country_hi,
        ]
      : [
          settings.address_line1_en,
          settings.address_line2_en,
          settings.state_en,
          settings.postal_code,
          settings.country_en,
        ];

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    localized(
      settings as unknown as Record<string, unknown>,
      "whatsapp_default_message",
      locale
    )
  );

  const socialEntries = Object.entries(settings.social_links || {}).filter(
    ([, url]) => typeof url === "string" && url.trim().length > 0
  );

  const workingDays =
    (locale === "hi" ? settings.working_days_hi : settings.working_days_en) ||
    (locale === "hi" ? "सोमवार - शनिवार" : "Monday - Saturday");
  const weeklyOff =
    (locale === "hi" ? settings.weekly_off_hi : settings.weekly_off_en) ||
    (locale === "hi" ? "रविवार" : "Sunday");
  const opening = settings.opening_time || "09:30 AM";
  const closing = settings.closing_time || "07:00 PM";
  const holidayNotice =
    locale === "hi" ? settings.holiday_notice_hi : settings.holiday_notice_en;

  const businessHours =
    (locale === "hi" ? settings.business_hours_hi : settings.business_hours_en) ||
    `${workingDays}: ${opening} - ${closing} IST`;

  const directionsUrl =
    settings.google_maps_directions_url ||
    "https://www.google.com/maps/search/?api=1&query=Barbhatha+Mohalla+Main+Road,+Devri,+Janjgir-Champa,+Chhattisgarh+495687,+India";

  const embedUrl =
    settings.google_maps_embed_url ||
    "https://www.google.com/maps?q=Devri,+Janjgir-Champa,+Chhattisgarh+495687,+India&output=embed";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs items={[{ label: dict.nav.contact }]} />

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB] dark:text-[#22D3EE]">
              {settings.business_name}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              {dict.nav.contact}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {dict.contactForm.subtitle}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {dict.common.visitUs}
                </p>
                <p className="text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                  {addressParts.filter(Boolean).join(", ")}
                </p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
                >
                  <span>
                    {locale === "hi"
                      ? "Google Maps पर दिशा-निर्देश देखें"
                      : "Get Google Maps Directions"}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {dict.common.callUs}
                </p>
                <p className="mt-1 text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                  {settings.phone}
                </p>
              </div>
            </a>

            <a
              href={`mailto:${settings.email}`}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 hover:border-[#2563EB] dark:hover:border-[#22D3EE] transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {dict.common.emailUs}
                </p>
                <p className="mt-1 text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                  {settings.email}
                </p>
              </div>
            </a>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-[#22D3EE]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {locale === "hi" ? "कार्य समय" : "Business Hours"}
                </p>
                <p className="mt-1 text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                  {businessHours}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {locale === "hi" ? `साप्ताहिक अवकाश: ${weeklyOff}` : `Weekly Off: ${weeklyOff}`}
                </p>
                {holidayNotice && (
                  <p className="mt-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                    {holidayNotice}
                  </p>
                )}
              </div>
            </div>

            {settings.whatsapp_enabled && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
                <span>{dict.common.chatOnWhatsApp}</span>
              </a>
            )}

            {socialEntries.length > 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-5 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {locale === "hi" ? "सोशल मीडिया" : "Social Media"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {socialEntries.map(([name, url]) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold capitalize hover:border-[#2563EB] dark:hover:border-[#22D3EE]"
                    >
                      {name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div
            id="quote-form"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-6 sm:p-8 shadow-sm"
          >
            <h2 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC] mb-6">
              {type === "quote"
                ? locale === "hi"
                  ? "मुफ्त कोटेशन प्राप्त करें"
                  : "Request a Free Quote"
                : dict.contactForm.title}
            </h2>
            <EnquiryForm
              services={services}
              settings={settings}
              sourcePage={sourcePage}
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936]">
            <iframe
              title={`${settings.business_name} Location Map`}
              src={embedUrl}
              className="h-72 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
