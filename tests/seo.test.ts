import { describe, expect, it } from "vitest";
import {
  DEFAULT_FAQS,
  DEFAULT_SEO_CONFIGS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/cms/defaults";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildServiceJsonLd,
} from "@/lib/seo/metadata";

describe("SEO & Schema.org builders", () => {
  it("builds LocalBusiness JSON-LD from verified settings", () => {
    const ld = buildOrganizationJsonLd(DEFAULT_SITE_SETTINGS);
    expect(ld["@type"]).toEqual(["Organization", "LocalBusiness"]);
    expect(ld.name).toBe("CGSOFT SOLUTIONS");
    expect(ld.telephone).toBe("+91 9993030065");
    expect(ld.address.postalCode).toBe("495687");
  });

  it("builds Service JSON-LD in both English and Hindi", () => {
    const aiService = DEFAULT_SERVICES[0];
    const enLd = buildServiceJsonLd(aiService, DEFAULT_SITE_SETTINGS, "en");
    const hiLd = buildServiceJsonLd(aiService, DEFAULT_SITE_SETTINGS, "hi");
    expect(enLd.name).toBe("AI Automation Services");
    expect(hiLd.name).toBe("एआई ऑटोमेशन सेवाएं");
  });

  it("builds FAQPage JSON-LD", () => {
    const ld = buildFaqJsonLd(DEFAULT_FAQS, "en");
    expect(ld).not.toBeNull();
    expect(ld?.["@type"]).toBe("FAQPage");
    expect(ld?.mainEntity.length).toBe(DEFAULT_FAQS.length);
  });

  it("builds Next.js Metadata with canonical URL and OpenGraph", () => {
    const meta = buildPageMetadata(DEFAULT_SEO_CONFIGS.home, DEFAULT_SITE_SETTINGS, "en");
    expect(meta.title).toContain("CGSOFT SOLUTIONS");
    expect(meta.alternates?.canonical).toBe("https://www.cgsoft.in");
  });
});
