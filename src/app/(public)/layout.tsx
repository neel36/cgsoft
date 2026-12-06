import {
  getNavigationMenus,
  getPublishedServices,
  getRequestPreferences,
  getSiteSettings,
} from "@/lib/cms/queries";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { WhatsAppFloat } from "@/components/public/WhatsAppFloat";
import { CookieNotice } from "@/components/public/CookieNotice";
import { ConsentAnalytics } from "@/components/public/ConsentAnalytics";
import { JsonLd } from "@/components/shared/JsonLd";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, services, menus] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
    getNavigationMenus(),
  ]);
  const { locale } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {locale === "hi" ? "मुख्य सामग्री पर जाएं" : "Skip to main content"}
      </a>
      <JsonLd data={buildOrganizationJsonLd(settings)} />
      <JsonLd data={buildWebSiteJsonLd(settings)} />
      <Navbar settings={settings} menus={menus} services={services} />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer settings={settings} services={services} menus={menus} locale={locale} />
      <WhatsAppFloat settings={settings} />
      <CookieNotice settings={settings} />
      <ConsentAnalytics ga4MeasurementId={settings.ga4_measurement_id} />
    </div>
  );
}
