import { describe, expect, it } from "vitest";
import {
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_WHY_CHOOSE_ITEMS,
} from "@/lib/cms/defaults";
import { enquirySubmissionSchema } from "@/lib/validations/schemas";

describe("Phase 4 Public Website & Dynamic Homepage Defaults", () => {
  it("contains exact Phase 4 hero and CTA copy", () => {
    expect(DEFAULT_SITE_SETTINGS.hero_title_en).toBe(
      "Transform Your Business with AI, Automation & Digital Innovation."
    );
    expect(DEFAULT_SITE_SETTINGS.hero_subtitle_en).toBe(
      "We help businesses grow smarter with AI-powered automation, result-driven digital marketing and innovative technology solutions."
    );
    expect(DEFAULT_SITE_SETTINGS.cta_title_en).toBe("Ready to Grow Your Business?");
  });

  it("includes all 6 Why Choose Us items and 5 Working Process steps", () => {
    expect(DEFAULT_WHY_CHOOSE_ITEMS).toHaveLength(6);
    expect(DEFAULT_WHY_CHOOSE_ITEMS.map((i) => i.title_en)).toEqual([
      "Smart & Innovative Solutions",
      "AI-Driven Business Automation",
      "Customer-Focused Approach",
      "Affordable & Scalable Solutions",
      "Modern Technology",
      "Dedicated Customer Support",
    ]);

    expect(DEFAULT_PROCESS_STEPS).toHaveLength(5);
    expect(DEFAULT_PROCESS_STEPS.map((s) => s.title_en)).toEqual([
      "Understand Requirements",
      "Plan & Strategize",
      "Design & Develop",
      "Test & Implement",
      "Support & Improve",
    ]);
  });

  it("includes header and legal footer navigation defaults", () => {
    const header = DEFAULT_NAVIGATION_MENUS.filter((m) => m.menu_location === "header");
    const legal = DEFAULT_NAVIGATION_MENUS.filter((m) => m.menu_location === "footer_legal");
    expect(header.map((h) => h.href)).toEqual([
      "/",
      "/about",
      "/services",
      "/portfolio",
      "/blog",
      "/contact",
    ]);
    expect(legal.map((l) => l.href)).toContain("/privacy-policy");
    expect(legal.map((l) => l.href)).toContain("/terms-and-conditions");
  });

  it("accepts optional project_budget on enquiry submissions", () => {
    const parsed = enquirySubmissionSchema.safeParse({
      full_name: "Rohan Patel",
      email: "rohan@example.com",
      phone: "+91 9993030065",
      company_name: "Patel Traders",
      service_interest: "AI Automation Services",
      project_budget: "₹25,000 - ₹50,000",
      message: "Need AI workflow automation and business website.",
    });
    expect(parsed.success).toBe(true);
  });
});
