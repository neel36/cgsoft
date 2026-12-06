import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/defaults";
import { buildOrganizationJsonLd } from "@/lib/seo/metadata";

describe("Phase 12 Vercel, Canonical Domain, Git Hygiene & Deliverables", () => {
  it("configures vercel.json with Next.js build, non-www to www canonical redirect, and cache rules", () => {
    const vercelPath = resolve(process.cwd(), "vercel.json");
    expect(existsSync(vercelPath)).toBe(true);
    const config = JSON.parse(readFileSync(vercelPath, "utf8"));

    expect(config.framework).toBe("nextjs");
    expect(config.buildCommand).toBe("npm run build");
    expect(config.redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/(.*)",
          destination: "https://www.cgsoft.in/$1",
          permanent: true,
        }),
      ])
    );
    expect(config.headers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/(admin|api/admin)(.*)",
        }),
      ])
    );
  });

  it("ignores secret env files and Vercel artifacts in .gitignore", () => {
    const gitignore = readFileSync(resolve(process.cwd(), ".gitignore"), "utf8");
    expect(gitignore).toContain(".env*");
    expect(gitignore).toContain(".vercel");
    expect(gitignore).toContain("/node_modules");
    expect(gitignore).toContain("/.next/");
  });

  it("aligns .env.example keys with application runtime without committing secret values", () => {
    const envExample = readFileSync(resolve(process.cwd(), ".env.example"), "utf8");
    expect(envExample).toContain("NEXT_PUBLIC_SITE_URL=https://www.cgsoft.in");
    expect(envExample).toContain("SUPABASE_SERVICE_ROLE_KEY=\n");
    expect(envExample).toContain("SETTINGS_ENCRYPTION_KEY=\n");
    expect(envExample).toContain("SMTP_PASS=\n");
    expect(envExample).toContain("SMTP_FROM=\n");
    expect(envExample).toContain("ENQUIRY_NOTIFY_EMAIL=contact@cgsoft.in");
  });

  it("outputs canonical https://www.cgsoft.in URLs in robots.txt and sitemap.xml", async () => {
    const r = robots();
    expect(r.sitemap).toBe("https://www.cgsoft.in/sitemap.xml");

    const sm = await sitemap();
    expect(sm.length).toBeGreaterThanOrEqual(15);
    expect(sm.every((entry) => entry.url.startsWith("https://www.cgsoft.in"))).toBe(true);
  });

  it("includes all required Phase 12 documentation deliverables", () => {
    const docs = [
      "README.md",
      "docs/ARCHITECTURE.md",
      "docs/DEVELOPMENT_PLAN.md",
      "docs/ENVIRONMENT_SETUP.md",
      "docs/DATABASE.md",
      "docs/DEPLOYMENT.md",
      "docs/BACKUP_STRATEGY.md",
      "docs/ADMIN_USER_GUIDE.md",
      "docs/TESTING_REPORT.md",
      "docs/SECURITY_AUDIT.md",
      "docs/PERFORMANCE_REPORT.md",
      "docs/CHANGELOG.md",
      "supabase/seed.sql",
      "scripts/bootstrap-admin.mjs",
      "scripts/verify-supabase.mjs",
    ];
    for (const rel of docs) {
      expect(existsSync(resolve(process.cwd(), rel))).toBe(true);
    }
  });

  it("installs official logo and circular icon assets and resolves canonical JSON-LD URLs", () => {
    const assets = [
      "public/images/cgsoft-logo.png",
      "public/icons/cgsoft-icon.png",
      "src/app/icon.png",
      "src/app/apple-icon.png",
    ];
    for (const rel of assets) {
      expect(existsSync(resolve(process.cwd(), rel))).toBe(true);
    }
    expect(DEFAULT_SITE_SETTINGS.logo_url).toBe("/images/cgsoft-logo.png");
    expect(DEFAULT_SITE_SETTINGS.favicon_url).toBe("/icons/cgsoft-icon.png");

    const jsonLd = buildOrganizationJsonLd(DEFAULT_SITE_SETTINGS);
    expect(jsonLd.logo).toBe("https://www.cgsoft.in/images/cgsoft-logo.png");
  });
});
