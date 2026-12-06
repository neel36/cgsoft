import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildWhatsAppUrl, localized } from "@/lib/i18n/locale";
import { CookiePreferencesTrigger } from "@/components/public/CookiePreferencesTrigger";
import type {
  Locale,
  NavigationMenuItem,
  Service,
  SiteSettings,
} from "@/types/database";

export function Footer({
  settings,
  services,
  menus,
  locale,
}: {
  settings: SiteSettings;
  services: Service[];
  menus: NavigationMenuItem[];
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();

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

  const socialEntries = Object.entries(settings.social_links || {}).filter(
    ([, url]) => typeof url === "string" && url.trim().length > 0
  );

  const footerIntro =
    (locale === "hi"
      ? settings.footer_description_hi
      : settings.footer_description_en) ||
    localized(settings as unknown as Record<string, unknown>, "intro", locale);

  const copyrightText =
    (locale === "hi" ? settings.copyright_text_hi : settings.copyright_text_en) ||
    `${settings.business_name}. ${dict.common.allRightsReserved}`;

  const companyMenus = menus.filter((m) => m.menu_location === "footer_company");
  const serviceMenus = menus.filter((m) => m.menu_location === "footer_services");
  const quickMenus =
    companyMenus.length > 0
      ? companyMenus
      : menus.filter((m) => m.menu_location === "header" && !m.parent_id);
  const legalMenus = menus.filter((m) => m.menu_location === "footer_legal");

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080C18] text-slate-600 dark:text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="space-y-2.5">
              {settings.logo_url ? (
                <Image
                  src={settings.logo_url}
                  alt={settings.business_name}
                  width={240}
                  height={48}
                  className="h-11 w-auto max-w-[230px] object-contain dark:rounded-xl dark:bg-white/95 dark:px-2.5 dark:py-1"
                />
              ) : (
                <div className="flex items-center gap-3">
                  <Image
                    src={settings.favicon_url || "/icons/cgsoft-icon.png"}
                    alt={settings.business_name}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-contain"
                  />
                  <p className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {settings.business_name}
                  </p>
                </div>
              )}
              <p className="text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                {localized(settings as unknown as Record<string, unknown>, "tagline", locale)}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {footerIntro}
            </p>
            {socialEntries.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socialEntries.map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium capitalize hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-[#22D3EE] dark:hover:text-[#22D3EE] transition-colors"
                  >
                    {name}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC]">
              {dict.nav.services}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {serviceMenus.length > 0
                ? serviceMenus.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        target={item.open_in_new_tab ? "_blank" : undefined}
                        rel={item.open_in_new_tab ? "noopener noreferrer" : undefined}
                        className="hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                      >
                        {locale === "hi" ? item.label_hi : item.label_en}
                      </Link>
                    </li>
                  ))
                : services.slice(0, 7).map((service) => (
                    <li key={service.id}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="hover:text-[#2563EB] dark:hover:text-[#22D3EE] transition-colors"
                      >
                        {localized(service as unknown as Record<string, unknown>, "title", locale)}
                      </Link>
                    </li>
                  ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC]">
              {locale === "hi" ? "त्वरित लिंक" : "Quick Links"}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickMenus.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="hover:text-[#2563EB] dark:hover:text-[#22D3EE]"
                  >
                    {locale === "hi" ? item.label_hi : item.label_en}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/faq" className="hover:text-[#2563EB] dark:hover:text-[#22D3EE]">
                  {dict.nav.faq}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC]">
              {dict.nav.contact}
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                <span>{addressParts.filter(Boolean).join(", ")}</span>
              </div>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-2.5 hover:text-[#2563EB] dark:hover:text-[#22D3EE]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                <span>{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-[#2563EB] dark:hover:text-[#22D3EE]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#22D3EE]" />
                <span>{settings.email}</span>
              </a>
              {settings.whatsapp_enabled && (
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp_number,
                    localized(
                      settings as unknown as Record<string, unknown>,
                      "whatsapp_default_message",
                      locale
                    )
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{dict.common.chatOnWhatsApp}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {year} {copyrightText}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {legalMenus.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="hover:text-[#2563EB] dark:hover:text-[#22D3EE]"
              >
                {locale === "hi" ? item.label_hi : item.label_en}
              </Link>
            ))}
            {settings.cookie_notice_enabled !== false && (
              <CookiePreferencesTrigger locale={locale} />
            )}
            <Link href="/admin" className="hover:text-[#2563EB] dark:hover:text-[#22D3EE]">
              {dict.common.adminPortal}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
