"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useAppPreferences } from "@/components/shared/AppPreferencesProvider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildWhatsAppUrl, localized } from "@/lib/i18n/locale";
import type { SiteSettings } from "@/types/database";

export function WhatsAppFloat({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { locale } = useAppPreferences();
  const dict = getDictionary(locale);

  if (!settings.whatsapp_enabled) return null;

  const message = localized(
    settings as unknown as Record<string, unknown>,
    "whatsapp_default_message",
    locale
  );
  const href = buildWhatsAppUrl(settings.whatsapp_number, message);

  const trackClick = () => {
    try {
      const payload = JSON.stringify({
        source_page: pathname || "/",
        context: "floating_whatsapp",
      });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "/api/tracking/whatsapp",
          new Blob([payload], { type: "application/json" })
        );
      } else {
        void fetch("/api/tracking/whatsapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Telemetry failures must never prevent WhatsApp navigation
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackClick}
      aria-label={dict.common.chatOnWhatsApp}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700 hover:scale-105 transition-all"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">{dict.common.chatOnWhatsApp}</span>
    </a>
  );
}
