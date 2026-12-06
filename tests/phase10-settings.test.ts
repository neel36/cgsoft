import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  canEncryptSecrets,
  decryptSecret,
  encryptSecret,
} from "@/lib/security/crypto";
import {
  siteSettingsSchema,
  smtpIntegrationSchema,
  testEmailSchema,
} from "@/lib/validations/schemas";
import {
  buildServiceWhatsAppMessage,
  buildWhatsAppUrl,
  localized,
} from "@/lib/i18n/locale";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/defaults";

describe("Phase 10 Secret Encryption & SMTP Validation", () => {
  const testKey = "test-settings-encryption-key-2026";

  it("encrypts and decrypts SMTP secrets with AES-256-GCM", () => {
    expect(canEncryptSecrets(testKey)).toBe(true);
    const plaintext = "app-pass-s3cr3t-cgsoft";
    const encrypted = encryptSecret(plaintext, testKey);

    expect(encrypted).not.toContain(plaintext);
    expect(encrypted.split(":")).toHaveLength(3);
    expect(decryptSecret(encrypted, testKey)).toBe(plaintext);
  });

  it("returns null when decrypting with wrong key or malformed ciphertext", () => {
    const encrypted = encryptSecret("secret-value", testKey);
    expect(decryptSecret(encrypted, "wrong-key")).toBeNull();
    expect(decryptSecret("not-a-valid-payload", testKey)).toBeNull();
  });

  it("validates SMTP integration payloads and test email addresses", () => {
    const validSmtp = smtpIntegrationSchema.safeParse({
      smtp_host: "smtp.example.com",
      smtp_port: 587,
      smtp_username: "noreply@cgsoft.in",
      smtp_password: "",
      smtp_sender_email: "noreply@cgsoft.in",
      smtp_sender_name: "CGSOFT SOLUTIONS",
      enquiry_notify_email: "contact@cgsoft.in",
    });
    expect(validSmtp.success).toBe(true);

    const invalidSmtp = smtpIntegrationSchema.safeParse({
      smtp_host: "",
      smtp_port: 99999,
      smtp_username: "bad",
      smtp_password: "",
      smtp_sender_email: "not-an-email",
      smtp_sender_name: "CGSOFT",
      enquiry_notify_email: "invalid",
    });
    expect(invalidSmtp.success).toBe(false);

    expect(testEmailSchema.safeParse({ recipient: "contact@cgsoft.in" }).success).toBe(true);
    expect(testEmailSchema.safeParse({ recipient: "bad-email" }).success).toBe(false);
  });
});

describe("Phase 10 Brand Colors, GA4, Business Hours & Cookie Schema", () => {
  const basePayload = {
    ...DEFAULT_SITE_SETTINGS,
    ga4_measurement_id: "G-CGSOFT1234",
    other_analytics_id: "",
    holiday_notice_en: "",
    holiday_notice_hi: "",
  };

  it("accepts valid brand hex colors, GA4 IDs, and business hours", () => {
    const parsed = siteSettingsSchema.safeParse(basePayload);
    expect(parsed.success).toBe(true);
  });

  it("rejects malformed hex colors and invalid GA4 measurement IDs", () => {
    const badColor = siteSettingsSchema.safeParse({
      ...basePayload,
      primary_color: "blue",
    });
    expect(badColor.success).toBe(false);

    const badGa4 = siteSettingsSchema.safeParse({
      ...basePayload,
      ga4_measurement_id: "UA-123456-1",
    });
    expect(badGa4.success).toBe(false);
  });

  it("prepopulates verified CGSOFT SOLUTIONS defaults", () => {
    expect(DEFAULT_SITE_SETTINGS.business_name).toBe("CGSOFT SOLUTIONS");
    expect(DEFAULT_SITE_SETTINGS.phone).toBe("+91 9993030065");
    expect(DEFAULT_SITE_SETTINGS.whatsapp_number).toBe("+919993030065");
    expect(DEFAULT_SITE_SETTINGS.email).toBe("contact@cgsoft.in");
    expect(DEFAULT_SITE_SETTINGS.primary_color).toBe("#2563EB");
    expect(DEFAULT_SITE_SETTINGS.secondary_color).toBe("#6D28D9");
    expect(DEFAULT_SITE_SETTINGS.accent_color).toBe("#22D3EE");
    expect(DEFAULT_SITE_SETTINGS.working_days_en).toBe("Monday - Saturday");
    expect(DEFAULT_SITE_SETTINGS.opening_time).toBe("09:30 AM");
    expect(DEFAULT_SITE_SETTINGS.closing_time).toBe("07:00 PM");
    expect(DEFAULT_SITE_SETTINGS.weekly_off_en).toBe("Sunday");
    expect(DEFAULT_SITE_SETTINGS.cookie_notice_enabled).toBe(true);
  });
});

describe("Phase 10 Language Fallback, WhatsApp Helpers & Documentation", () => {
  it("falls back cleanly to default language when Hindi translation is unavailable", () => {
    const record = {
      title_en: "AI Automation Services",
      title_hi: "",
    };
    expect(localized(record, "title", "hi")).toBe("AI Automation Services");
    expect(localized(record, "title", "hi", "en")).toBe("AI Automation Services");

    const localizedHi = {
      title_en: "AI Automation Services",
      title_hi: "एआई ऑटोमेशन सेवाएँ",
    };
    expect(localized(localizedHi, "title", "hi")).toBe("एआई ऑटोमेशन सेवाएँ");
  });

  it("builds contextual bilingual WhatsApp links for +91 9993030065", () => {
    const msgEn = buildServiceWhatsAppMessage("AI Chatbots", "en");
    const url = buildWhatsAppUrl(DEFAULT_SITE_SETTINGS.whatsapp_number, msgEn);
    expect(url).toContain("https://wa.me/919993030065?text=");
    expect(decodeURIComponent(url)).toContain("AI Chatbots");
  });

  it("includes Phase 10 SQL migration and honest Backup Strategy documentation", () => {
    const migrationPath = resolve(
      process.cwd(),
      "supabase/migrations/202612050009_phase10_settings_integrations.sql"
    );
    expect(existsSync(migrationPath)).toBe(true);
    const migrationSql = readFileSync(migrationPath, "utf8");
    expect(migrationSql).toContain("integration_settings");
    expect(migrationSql).toContain("primary_color");
    expect(migrationSql).toContain("ga4_measurement_id");
    expect(migrationSql).toContain("working_days_en");
    expect(migrationSql).toContain("cookie_notice_enabled");
    expect(migrationSql).toContain("is_admin()");

    const backupDocPath = resolve(process.cwd(), "docs/BACKUP_STRATEGY.md");
    expect(existsSync(backupDocPath)).toBe(true);
    const backupDoc = readFileSync(backupDocPath, "utf8");
    expect(backupDoc).toContain("Database Backup");
    expect(backupDoc).toContain("Media Library Backup");
    expect(backupDoc).toContain("Recovery Process");
    expect(backupDoc).toContain("Migration & Seed Backup");
    expect(backupDoc).toContain("Recommended Backup Schedule");
  });
});
