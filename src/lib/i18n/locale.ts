import type { Locale, Service } from "@/types/database";

export const LOCALE_COOKIE_NAME = "cgsoft_locale";
export const THEME_COOKIE_NAME = "cgsoft_theme";

export function normalizeLocale(value?: string | null): Locale {
  return value === "hi" ? "hi" : "en";
}

export function localized<T extends Record<string, unknown>>(
  record: T,
  field: string,
  locale: Locale,
  fallbackLocale: Locale = "en"
): string {
  const primary = record[`${field}_${locale}`];
  if (typeof primary === "string" && primary.trim().length > 0) {
    return primary;
  }
  const fallback = record[`${field}_${fallbackLocale}`] ?? record[`${field}_en`];
  return typeof fallback === "string" ? fallback : "";
}

export function localizedArray<T extends Record<string, unknown>>(
  record: T,
  field: string,
  locale: Locale,
  fallbackLocale: Locale = "en"
): string[] {
  const primary = record[`${field}_${locale}`];
  if (Array.isArray(primary) && primary.length > 0) {
    return primary.filter((item): item is string => typeof item === "string");
  }
  const fallback = record[`${field}_${fallbackLocale}`] ?? record[`${field}_en`];
  if (Array.isArray(fallback)) {
    return fallback.filter((item): item is string => typeof item === "string");
  }
  return [];
}

/**
 * Formats service pricing per CGSOFT Content Policy:
 * Supports fixed, starting, custom_quotation, and contact_for_pricing modes.
 * Displays "Contact for Pricing" / "मूल्य के लिए संपर्क करें" when no price is configured.
 */
export function formatServicePrice(
  service: Pick<
    Service,
    | "pricing_mode"
    | "price_amount"
    | "price_currency"
    | "price_unit_en"
    | "price_unit_hi"
    | "price_label_en"
    | "price_label_hi"
  >,
  locale: Locale
): { text: string; isConfigured: boolean } {
  const mode = service.pricing_mode;

  if (mode === "contact_for_pricing") {
    return {
      text: locale === "hi" ? "मूल्य के लिए संपर्क करें" : "Contact for Pricing",
      isConfigured: false,
    };
  }

  const customLabel =
    locale === "hi" ? service.price_label_hi || service.price_label_en : service.price_label_en;

  if (mode === "custom_quotation") {
    return {
      text:
        customLabel && customLabel.trim().length > 0
          ? customLabel.trim()
          : locale === "hi"
            ? "कस्टम कोटेशन"
            : "Custom Quotation",
      isConfigured: true,
    };
  }

  if (customLabel && customLabel.trim().length > 0) {
    return { text: customLabel.trim(), isConfigured: true };
  }

  if (
    service.price_amount !== null &&
    service.price_amount !== undefined &&
    !Number.isNaN(Number(service.price_amount))
  ) {
    const amount = Number(service.price_amount);
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: service.price_currency || "INR",
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);

    const prefix =
      mode === "starting"
        ? locale === "hi"
          ? "शुरुआती "
          : "Starting at "
        : "";
    const unit = locale === "hi" ? service.price_unit_hi || service.price_unit_en : service.price_unit_en;
    return {
      text: unit && unit.trim() ? `${prefix}${formatted} / ${unit.trim()}` : `${prefix}${formatted}`,
      isConfigured: true,
    };
  }

  return {
    text: locale === "hi" ? "मूल्य के लिए संपर्क करें" : "Contact for Pricing",
    isConfigured: false,
  };
}

export function buildServiceWhatsAppMessage(
  serviceTitle: string,
  locale: Locale
): string {
  if (locale === "hi") {
    return `नमस्ते CGSOFT SOLUTIONS, मुझे ${serviceTitle} में रुचि है। कृपया अधिक जानकारी साझा करें।`;
  }
  return `Hello CGSOFT SOLUTIONS, I am interested in ${serviceTitle}. Please share more details.`;
}

export function buildWhatsAppUrl(phoneNumber: string, message?: string): string {
  const digits = phoneNumber.replace(/[^\d]/g, "");
  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${encodedMessage}`;
}
