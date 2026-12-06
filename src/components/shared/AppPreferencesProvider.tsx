"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale, ThemePreference } from "@/types/database";

interface AppPreferencesContextValue {
  locale: Locale;
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemePreference) => void;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

function applyThemeClass(preference: ThemePreference): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved: "light" | "dark" =
    preference === "system" ? (prefersDark ? "dark" : "light") : preference;

  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.dataset.themePreference = preference;
  return resolved;
}

export function AppPreferencesProvider({
  initialLocale,
  initialTheme,
  children,
}: {
  initialLocale: Locale;
  initialTheme: ThemePreference;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [theme, setThemeState] = useState<ThemePreference>(initialTheme);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() =>
    initialTheme === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setResolvedTheme(applyThemeClass(theme));
    });
    if (theme !== "system") {
      return () => window.cancelAnimationFrame(raf);
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => {
      setResolvedTheme(applyThemeClass("system"));
    };
    mediaQuery.addEventListener("change", listener);
    return () => {
      window.cancelAnimationFrame(raf);
      mediaQuery.removeEventListener("change", listener);
    };
  }, [theme]);

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    document.cookie = `cgsoft_locale=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = nextLocale;
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextLocale === "hi") {
        url.searchParams.set("lang", "hi");
      } else {
        url.searchParams.set("lang", "en");
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
    router.refresh();
  };

  const setTheme = (nextTheme: ThemePreference) => {
    setThemeState(nextTheme);
    document.cookie = `cgsoft_theme=${nextTheme}; path=/; max-age=31536000; SameSite=Lax`;
    setResolvedTheme(applyThemeClass(nextTheme));
  };

  return (
    <AppPreferencesContext.Provider
      value={{ locale, theme, resolvedTheme, setLocale, setTheme }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return ctx;
}
