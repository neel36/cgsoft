import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/defaults";
import { SettingsManager } from "@/components/admin/SettingsManager";
import type { SiteSettings, SmtpIntegrationConfig } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: settingsData }, { data: smtpData }] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
    supabase.from("integration_settings").select("*").eq("id", "smtp").maybeSingle(),
  ]);

  const settings = (settingsData as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS;

  const initialSmtp: SmtpIntegrationConfig = {
    id: "smtp",
    smtp_host: smtpData?.smtp_host || process.env.SMTP_HOST || "",
    smtp_port: Number(smtpData?.smtp_port || process.env.SMTP_PORT || 587),
    smtp_username: smtpData?.smtp_username || process.env.SMTP_USER || "",
    has_password: Boolean(smtpData?.smtp_password_encrypted || process.env.SMTP_PASS),
    smtp_sender_email:
      smtpData?.smtp_sender_email || process.env.SMTP_FROM || settings.email,
    smtp_sender_name: smtpData?.smtp_sender_name || settings.business_name,
    enquiry_notify_email:
      smtpData?.enquiry_notify_email ||
      process.env.ENQUIRY_NOTIFY_EMAIL ||
      settings.email,
    updated_at: smtpData?.updated_at,
  };

  return <SettingsManager initialSettings={settings} initialSmtp={initialSmtp} />;
}
