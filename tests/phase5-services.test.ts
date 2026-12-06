import { describe, expect, it } from "vitest";
import { DEFAULT_SERVICE_CATEGORIES, DEFAULT_SERVICES } from "@/lib/cms/defaults";
import { buildServiceWhatsAppMessage, formatServicePrice } from "@/lib/i18n/locale";
import { serviceCategorySchema, serviceSchema } from "@/lib/validations/schemas";

describe("Phase 5 Complete Services Module", () => {
  it("contains all 7 service categories and exact sub-services", () => {
    expect(DEFAULT_SERVICE_CATEGORIES).toHaveLength(7);
    expect(DEFAULT_SERVICES).toHaveLength(7);

    const bySlug = Object.fromEntries(DEFAULT_SERVICES.map((s) => [s.slug, s]));
    expect(bySlug["ai-automation"].sub_services_en).toEqual([
      "AI Chatbots",
      "Customer Support Automation",
      "WhatsApp Automation",
      "Workflow Automation",
      "Lead Management Automation",
      "AI-Powered Business Solutions",
      "Custom AI Integrations",
    ]);
    expect(bySlug["digital-marketing"].sub_services_en).toEqual([
      "Social Media Marketing",
      "Search Engine Optimization",
      "Google Business Profile Optimization",
      "Online Advertising",
      "Lead Generation",
      "Brand Promotion",
      "Digital Growth Strategies",
    ]);
    expect(bySlug["website-designing-development"].sub_services_en).toHaveLength(7);
    expect(bySlug["android-app-development"].sub_services_en).toHaveLength(6);
    expect(bySlug["graphic-designing-branding"].sub_services_en).toHaveLength(7);
    expect(bySlug["business-digital-solutions"].sub_services_en).toHaveLength(6);
    expect(bySlug["online-computer-works"].sub_services_en).toHaveLength(12);
  });

  it("supports all 4 pricing modes cleanly", () => {
    const base = {
      price_currency: "INR",
      price_unit_en: "project",
      price_unit_hi: "प्रोजेक्ट",
      price_label_en: null,
      price_label_hi: null,
    };

    expect(
      formatServicePrice({ ...base, pricing_mode: "contact_for_pricing", price_amount: 5000 }, "en").text
    ).toBe("Contact for Pricing");

    expect(
      formatServicePrice({ ...base, pricing_mode: "starting", price_amount: 10000 }, "en").text
    ).toContain("Starting at");

    expect(
      formatServicePrice({ ...base, pricing_mode: "fixed", price_amount: 12000 }, "en").text
    ).toContain("12,000");

    expect(
      formatServicePrice({ ...base, pricing_mode: "custom_quotation", price_amount: null }, "en").text
    ).toBe("Custom Quotation");
  });

  it("generates contextual WhatsApp enquiry message for a service", () => {
    const msg = buildServiceWhatsAppMessage("AI Automation Services", "en");
    expect(msg).toBe(
      "Hello CGSOFT SOLUTIONS, I am interested in AI Automation Services. Please share more details."
    );
  });

  it("validates serviceCategorySchema and extended serviceSchema", () => {
    expect(
      serviceCategorySchema.safeParse({
        slug: "ai-automation",
        name_en: "AI Automation Services",
        name_hi: "एआई ऑटोमेशन सेवाएं",
        status: "published",
      }).success
    ).toBe(true);

    expect(
      serviceSchema.safeParse({
        slug: "ai-automation",
        title_en: "AI Automation Services",
        title_hi: "एआई ऑटोमेशन सेवाएं",
        short_description_en: "AI Chatbots and workflow automation for businesses.",
        short_description_hi: "व्यवसायों के लिए एआई चैटबॉट्स और वर्कफ़्लो ऑटोमेशन।",
        full_description_en: "Comprehensive AI automation solutions for business operations.",
        full_description_hi: "व्यावसायिक संचालन के लिए संपूर्ण एआई ऑटोमेशन समाधान।",
        pricing_mode: "starting",
        price_amount: 15000,
        sub_services_en: ["AI Chatbots"],
        benefits_en: ["Save time"],
      }).success
    ).toBe(true);
  });
});
