import { describe, expect, it } from "vitest";
import {
  canAssignAdminRole,
  hasRolePermission,
  isProtectedSystemPage,
  normalizeAdminRole,
} from "@/lib/auth/rbac";
import { sanitizeActivityMetadata } from "@/lib/auth/activity";
import { assertAdminPermission, assertAdminSession } from "@/lib/auth/admin";
import {
  adminUserUpdateSchema,
  cmsPageSchema,
  homepageSectionsPayloadSchema,
  navigationMenuSchema,
} from "@/lib/validations/schemas";

describe("Phase 7 RBAC & Protected System Routes", () => {
  it("normalizes roles and enforces Owner/Admin/Editor permissions", () => {
    expect(normalizeAdminRole("owner")).toBe("owner");
    expect(normalizeAdminRole("super_admin")).toBe("owner");
    expect(normalizeAdminRole("admin")).toBe("admin");
    expect(normalizeAdminRole("editor")).toBe("editor");

    expect(hasRolePermission("owner", "users:manage")).toBe(true);
    expect(hasRolePermission("owner", "content:delete")).toBe(true);
    expect(hasRolePermission("admin", "menus:manage")).toBe(true);
    expect(hasRolePermission("admin", "seo:manage")).toBe(true);

    // Editors can author content & manage enquiries/leads, not delete or alter users/settings
    expect(hasRolePermission("editor", "content:write")).toBe(true);
    expect(hasRolePermission("editor", "enquiries:manage")).toBe(true);
    expect(hasRolePermission("editor", "content:delete")).toBe(false);
    expect(hasRolePermission("editor", "users:manage")).toBe(false);
    expect(hasRolePermission("editor", "settings:manage")).toBe(false);
    expect(hasRolePermission("editor", "seo:manage")).toBe(false);
  });

  it("restricts owner role assignment strictly to existing Owners", () => {
    expect(canAssignAdminRole("owner", "owner")).toBe(true);
    expect(canAssignAdminRole("owner", "admin")).toBe(true);
    expect(canAssignAdminRole("admin", "editor")).toBe(true);
    expect(canAssignAdminRole("admin", "owner")).toBe(false);
    expect(canAssignAdminRole("editor", "editor")).toBe(false);
  });

  it("protects core system routes from custom-page slug override or deletion", () => {
    const protectedSlugs = [
      "home",
      "about",
      "services",
      "portfolio",
      "blog",
      "contact",
      "faq",
      "privacy-policy",
      "terms-and-conditions",
      "disclaimer",
      "refund-policy",
      "admin",
      "api",
    ];
    for (const slug of protectedSlugs) {
      expect(isProtectedSystemPage(slug)).toBe(true);
    }
    expect(isProtectedSystemPage("ai-consulting-chhattisgarh")).toBe(false);
  });

  it("rejects unauthenticated server-side admin assertions", async () => {
    await expect(assertAdminSession()).rejects.toThrow("Unauthorized");
    await expect(assertAdminPermission("users:manage")).rejects.toThrow("Unauthorized");
  });
});

describe("Phase 7 Activity Log Sanitization & Schemas", () => {
  it("strips passwords, tokens, and secrets recursively from activity metadata", () => {
    const cleaned = sanitizeActivityMetadata({
      role: "owner",
      password: "SuperSecretPassword123",
      accessToken: "jwt-token-value",
      nested: {
        service_role_key: "sb_secret",
        authorization: "Bearer xyz",
        entitySlug: "ai-automation",
      },
    });

    expect(cleaned).toEqual({
      role: "owner",
      nested: {
        entitySlug: "ai-automation",
      },
    });
  });

  it("validates navigation menus, custom pages, admin users, and homepage sections", () => {
    expect(
      navigationMenuSchema.safeParse({
        menu_location: "header",
        parent_id: "",
        label_en: "AI Automation",
        label_hi: "एआई ऑटोमेशन",
        href: "/services/ai-automation",
        open_in_new_tab: false,
        display_order: 2,
        status: "published",
      }).success
    ).toBe(true);

    expect(
      cmsPageSchema.safeParse({
        slug: "chhattisgarh-solutions",
        page_key: "chhattisgarh-solutions",
        title_en: "Chhattisgarh Digital Solutions",
        title_hi: "छत्तीसगढ़ डिजिटल समाधान",
        content_en: "## Overview\n\nDedicated local technology support in Janjgir-Champa.",
        content_hi: "## अवलोकन\n\nजांजगीर-चांपा में समर्पित तकनीकी सहायता।",
        featured_image_url: "https://www.cgsoft.in/images/banner.png",
        seo_title_en: "CGSOFT Digital Solutions",
        status: "draft",
        display_order: 15,
      }).success
    ).toBe(true);

    expect(
      adminUserUpdateSchema.safeParse({
        id: "11111111-1111-4111-8111-111111111111",
        full_name: "CGSOFT Owner",
        role: "owner",
        is_active: true,
      }).success
    ).toBe(true);

    expect(
      homepageSectionsPayloadSchema.safeParse({
        whyChooseTitleEn: "Why Choose CGSOFT SOLUTIONS",
        whyChooseTitleHi: "CGSOFT SOLUTIONS क्यों चुनें",
        whyChooseSubtitleEn: "Practical digital engineering for businesses.",
        whyChooseSubtitleHi: "व्यवसायों के लिए व्यावहारिक डिजिटल समाधान।",
        whyChooseItems: [
          {
            icon: "Sparkles",
            title_en: "Smart Solutions",
            title_hi: "स्मार्ट समाधान",
            desc_en: "Built for measurable productivity.",
            desc_hi: "बेहतर उत्पादकता के लिए निर्मित।",
          },
        ],
        workingProcessTitleEn: "Our Working Process",
        workingProcessTitleHi: "हमारी कार्यप्रणाली",
        workingProcessSubtitleEn: "Five transparent delivery steps.",
        workingProcessSubtitleHi: "पांच पारदर्शी चरण।",
        workingProcessSteps: [
          {
            step: "01",
            title_en: "Understand Requirements",
            title_hi: "आवश्यकताओं को समझना",
            desc_en: "Listen closely to business goals.",
            desc_hi: "व्यावसायिक लक्ष्यों को समझना।",
          },
        ],
      }).success
    ).toBe(true);
  });
});
