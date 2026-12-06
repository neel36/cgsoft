import type { Metadata } from "next";
import "./globals.css";
import { getRequestPreferences, getSiteSettings } from "@/lib/cms/queries";
import { getSiteUrl } from "@/lib/supabase/env";
import { AppPreferencesProvider } from "@/components/shared/AppPreferencesProvider";
import { ToastProvider } from "@/components/ui/Toast";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.business_name} | ${settings.tagline_en}`,
      template: `%s | ${settings.business_name}`,
    },
    description: settings.intro_en,
    ...(settings.google_site_verification
      ? { verification: { google: settings.google_site_verification } }
      : {}),
    icons: {
      icon: settings.favicon_url || "/icons/cgsoft-icon.png",
      apple: settings.favicon_url || "/icons/cgsoft-icon.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const { locale, theme } = await getRequestPreferences(
    settings.default_locale,
    settings.default_theme
  );

  const initialHtmlClass = theme === "dark" ? "dark" : theme === "light" ? "light" : "";
  const brandCssVars = {
    ...(settings.primary_color ? { "--brand-primary": settings.primary_color } : {}),
    ...(settings.secondary_color ? { "--brand-secondary": settings.secondary_color } : {}),
    ...(settings.accent_color ? { "--brand-accent": settings.accent_color } : {}),
  } as React.CSSProperties;

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      style={brandCssVars}
      className={`${initialHtmlClass} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )cgsoft_theme=([^;]+)/);var p=m?decodeURIComponent(m[1]):"${theme}";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(d?"dark":"light");}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1020] dark:text-[#F8FAFC] transition-colors duration-200">
        <AppPreferencesProvider initialLocale={locale} initialTheme={theme}>
          <ToastProvider>{children}</ToastProvider>
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
