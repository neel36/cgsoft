"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Languages,
  Menu,
  Monitor,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useAppPreferences } from "@/components/shared/AppPreferencesProvider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localized } from "@/lib/i18n/locale";
import type {
  NavigationMenuItem,
  Service,
  SiteSettings,
  ThemePreference,
} from "@/types/database";

export function Navbar({
  settings,
  menus,
  services,
}: {
  settings: SiteSettings;
  menus: NavigationMenuItem[];
  services: Service[];
}) {
  const pathname = usePathname();
  const { locale, theme, setLocale, setTheme } = useAppPreferences();
  const dict = getDictionary(locale);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const headerMenus = menus.filter(
    (m) => m.menu_location === "header" && !m.parent_id
  );
  const getMenuChildren = (parentId: string) =>
    menus.filter((m) => m.menu_location === "header" && m.parent_id === parentId);

  useEffect(() => {
    const onPointer = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setServicesOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServicesOpen(false);
        setOpenDropdownId(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const cycleTheme = () => {
    const order: ThemePreference[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const themeLabel =
    theme === "dark"
      ? dict.common.dark
      : theme === "light"
        ? dict.common.light
        : dict.common.system;

  const quoteLabel = locale === "hi" ? "कोटेशन प्राप्त करें" : "Get a Quote";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC]/95 dark:bg-[#0B1020]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          {settings.logo_url ? (
            <>
              <Image
                src={settings.favicon_url || "/icons/cgsoft-icon.png"}
                alt={settings.business_name}
                width={38}
                height={38}
                priority
                className="sm:hidden h-9 w-9 shrink-0 rounded-full object-contain"
              />
              <span className="sm:hidden truncate text-xs font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
                {settings.business_name}
              </span>
              <Image
                src={settings.logo_url}
                alt={settings.business_name}
                width={220}
                height={44}
                priority
                className="hidden sm:block h-10 lg:h-11 w-auto max-w-[215px] lg:max-w-[240px] shrink-0 object-contain dark:rounded-xl dark:bg-white/95 dark:px-2 dark:py-0.5"
              />
            </>
          ) : (
            <>
              <Image
                src={settings.favicon_url || "/icons/cgsoft-icon.png"}
                alt={settings.business_name}
                width={38}
                height={38}
                priority
                className="h-9 w-9 shrink-0 rounded-full object-contain"
              />
              <div className="flex flex-col min-w-0">
                <span className="truncate text-xs sm:text-base font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
                  {settings.business_name}
                </span>
                <span className="hidden sm:block truncate text-[10px] font-semibold tracking-widest uppercase text-[#2563EB] dark:text-[#22D3EE]">
                  {locale === "hi" ? settings.tagline_hi : settings.tagline_en}
                </span>
              </div>
            </>
          )}
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
          {headerMenus.map((item) => {
            const label = locale === "hi" ? item.label_hi : item.label_en;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            if (item.href === "/services") {
              return (
                <div key={item.id} ref={dropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setServicesOpen((prev) => !prev)}
                    aria-expanded={servicesOpen}
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "bg-blue-600/10 text-[#2563EB] dark:bg-cyan-400/10 dark:text-[#22D3EE]"
                        : "text-slate-700 hover:text-[#2563EB] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-[#22D3EE] dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        servicesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {servicesOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-2 shadow-xl"
                    >
                      <Link
                        href="/services"
                        role="menuitem"
                        onClick={() => setServicesOpen(false)}
                        className="block rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#22D3EE] hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {dict.common.viewAllServices}
                      </Link>
                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                      {services.map((svc) => (
                        <Link
                          key={svc.id}
                          href={`/services/${svc.slug}`}
                          role="menuitem"
                          onClick={() => setServicesOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span className="truncate">
                            {localized(
                              svc as unknown as Record<string, unknown>,
                              "title",
                              locale
                            )}
                          </span>
                          {svc.is_primary_focus && (
                            <span className="ml-2 shrink-0 rounded-full bg-blue-50 dark:bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                              {locale === "hi" ? "मुख्य" : "Focus"}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            const children = getMenuChildren(item.id);
            if (children.length > 0) {
              const isOpen = openDropdownId === item.id;
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseLeave={() => setOpenDropdownId(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdownId((prev) => (prev === item.id ? null : item.id))
                    }
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "bg-blue-600/10 text-[#2563EB] dark:bg-cyan-400/10 dark:text-[#22D3EE]"
                        : "text-slate-700 hover:text-[#2563EB] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-[#22D3EE] dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-2 w-60 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111936] p-2 shadow-xl"
                    >
                      <Link
                        href={item.href}
                        role="menuitem"
                        onClick={() => setOpenDropdownId(null)}
                        className="block rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#22D3EE] hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {label}
                      </Link>
                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                      {children.map((child) => (
                        <Link
                          key={child.id}
                          href={child.href}
                          target={child.open_in_new_tab ? "_blank" : undefined}
                          rel={child.open_in_new_tab ? "noopener noreferrer" : undefined}
                          role="menuitem"
                          onClick={() => setOpenDropdownId(null)}
                          className="block rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {locale === "hi" ? child.label_hi : child.label_en}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                target={item.open_in_new_tab ? "_blank" : undefined}
                rel={item.open_in_new_tab ? "noopener noreferrer" : undefined}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600/10 text-[#2563EB] dark:bg-cyan-400/10 dark:text-[#22D3EE]"
                    : "text-slate-700 hover:text-[#2563EB] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-[#22D3EE] dark:hover:bg-slate-800/60"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "hi" : "en")}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={dict.common.language}
            aria-label={dict.common.language}
          >
            <Languages className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#22D3EE]" />
            <span>{locale === "en" ? "हिंदी" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={`${dict.common.theme}: ${themeLabel}`}
            aria-label={`${dict.common.theme}: ${themeLabel}`}
          >
            <ThemeIcon className="h-3.5 w-3.5 text-[#6D28D9] dark:text-[#22D3EE]" />
            <span className="hidden sm:inline">{themeLabel}</span>
          </button>

          <Link
            href="/contact?type=quote#quote-form"
            className="hidden sm:inline-flex items-center rounded-xl brand-gradient px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 transition-opacity"
          >
            {quoteLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1020] px-4 py-4 space-y-1">
          {headerMenus.map((item) => {
            const label = locale === "hi" ? item.label_hi : item.label_en;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            if (item.href === "/services") {
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/services"
                      onClick={() => setMobileOpen(false)}
                      className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-blue-600/10 text-[#2563EB] dark:bg-cyan-400/10 dark:text-[#22D3EE]"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileServicesOpen((prev) => !prev)}
                      aria-label="Toggle services submenu"
                      className="rounded-lg p-2 text-slate-600 dark:text-slate-300"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          mobileServicesOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                  {mobileServicesOpen && (
                    <div className="pl-4 space-y-1 border-l border-slate-200 dark:border-slate-800 ml-3">
                      {services.map((svc) => (
                        <Link
                          key={svc.id}
                          href={`/services/${svc.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#2563EB]"
                        >
                          {localized(
                            svc as unknown as Record<string, unknown>,
                            "title",
                            locale
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-xl px-3 py-2.5 text-sm font-medium ${
                  active
                    ? "bg-blue-600/10 text-[#2563EB] dark:bg-cyan-400/10 dark:text-[#22D3EE]"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                }`}
              >
                {label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block w-full rounded-xl brand-gradient px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            {quoteLabel}
          </Link>
        </div>
      )}
    </header>
  );
}
