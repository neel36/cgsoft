import { describe, expect, it } from "vitest";
import { DEFAULT_SERVICES, DEFAULT_SITE_SETTINGS } from "@/lib/cms/defaults";

describe("CGSOFT SOLUTIONS content policy compliance", () => {
  it("contains exact verified business profile details", () => {
    expect(DEFAULT_SITE_SETTINGS.business_name).toBe("CGSOFT SOLUTIONS");
    expect(DEFAULT_SITE_SETTINGS.tagline_en).toBe("SMART DIGITAL. SMARTER BUSINESS.");
    expect(DEFAULT_SITE_SETTINGS.email).toBe("contact@cgsoft.in");
    expect(DEFAULT_SITE_SETTINGS.phone).toBe("+91 9993030065");
    expect(DEFAULT_SITE_SETTINGS.website_url).toBe("https://www.cgsoft.in");
    expect(DEFAULT_SITE_SETTINGS.postal_code).toBe("495687");
    expect(DEFAULT_SITE_SETTINGS.city_en).toBe("Janjgir-Champa");
    expect(DEFAULT_SITE_SETTINGS.state_en).toBe("Chhattisgarh");
  });

  it("includes all 7 required service categories with AI Automation & Digital Marketing as primary focus", () => {
    expect(DEFAULT_SERVICES).toHaveLength(7);

    const primary = DEFAULT_SERVICES.filter((s) => s.is_primary_focus).map((s) => s.slug);
    expect(primary).toEqual(["ai-automation", "digital-marketing"]);

    const slugs = DEFAULT_SERVICES.map((s) => s.slug);
    expect(slugs).toEqual([
      "ai-automation",
      "digital-marketing",
      "website-designing-development",
      "android-app-development",
      "graphic-designing-branding",
      "business-digital-solutions",
      "online-computer-works",
    ]);
  });

  it("defaults all 7 services to null pricing so Contact for Pricing is shown", () => {
    for (const service of DEFAULT_SERVICES) {
      expect(service.price_amount).toBeNull();
      expect(service.price_label_en).toBeNull();
      expect(service.price_label_hi).toBeNull();
    }
  });
});
