import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  formatServicePrice,
  localized,
  localizedArray,
  normalizeLocale,
} from "@/lib/i18n/locale";

describe("i18n & pricing helpers", () => {
  it("normalizes supported locales", () => {
    expect(normalizeLocale("hi")).toBe("hi");
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("fr")).toBe("en");
    expect(normalizeLocale(null)).toBe("en");
  });

  it("resolves localized text and falls back to English", () => {
    const record = { title_en: "AI Automation", title_hi: "एआई ऑटोमेशन", empty_hi: "" };
    expect(localized(record, "title", "en")).toBe("AI Automation");
    expect(localized(record, "title", "hi")).toBe("एआई ऑटोमेशन");
    expect(localized(record, "empty", "hi")).toBe("");
  });

  it("resolves localized arrays", () => {
    const record = {
      features_en: ["Fast", "Secure"],
      features_hi: ["तेज़", "सुरक्षित"],
    };
    expect(localizedArray(record, "features", "hi")).toEqual(["तेज़", "सुरक्षित"]);
  });

  it("displays Contact for Pricing when no price is configured", () => {
    const emptyPrice = {
      price_amount: null,
      price_currency: "INR",
      price_unit_en: null,
      price_unit_hi: null,
      price_label_en: null,
      price_label_hi: null,
    };

    expect(formatServicePrice(emptyPrice, "en")).toEqual({
      text: "Contact for Pricing",
      isConfigured: false,
    });
    expect(formatServicePrice(emptyPrice, "hi")).toEqual({
      text: "मूल्य के लिए संपर्क करें",
      isConfigured: false,
    });
  });

  it("formats configured numeric pricing with unit", () => {
    const configured = {
      price_amount: 15000,
      price_currency: "INR",
      price_unit_en: "project",
      price_unit_hi: "प्रोजेक्ट",
      price_label_en: null,
      price_label_hi: null,
    };

    const en = formatServicePrice(configured, "en");
    expect(en.isConfigured).toBe(true);
    expect(en.text).toContain("15,000");
    expect(en.text).toContain("/ project");
  });

  it("builds valid WhatsApp deep links", () => {
    const url = buildWhatsAppUrl("+91 9993030065", "Hello CGSOFT");
    expect(url).toBe("https://wa.me/919993030065?text=Hello%20CGSOFT");
  });
});
