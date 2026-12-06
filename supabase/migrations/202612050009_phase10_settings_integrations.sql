-- CGSOFT SOLUTIONS - Phase 10 Website Settings, Brand Colors, Business Hours, Cookie Notice & Admin-Only SMTP Integrations
-- Migration: 202612050009_phase10_settings_integrations.sql

-- 1. Extend public.site_settings with brand colors, analytics, business hours & cookie notice fields
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS primary_color text NOT NULL DEFAULT '#2563EB',
  ADD COLUMN IF NOT EXISTS secondary_color text NOT NULL DEFAULT '#6D28D9',
  ADD COLUMN IF NOT EXISTS accent_color text NOT NULL DEFAULT '#22D3EE',
  ADD COLUMN IF NOT EXISTS ga4_measurement_id text,
  ADD COLUMN IF NOT EXISTS other_analytics_id text,
  ADD COLUMN IF NOT EXISTS working_days_en text NOT NULL DEFAULT 'Monday - Saturday',
  ADD COLUMN IF NOT EXISTS working_days_hi text NOT NULL DEFAULT 'सोमवार - शनिवार',
  ADD COLUMN IF NOT EXISTS opening_time text NOT NULL DEFAULT '09:30 AM',
  ADD COLUMN IF NOT EXISTS closing_time text NOT NULL DEFAULT '07:00 PM',
  ADD COLUMN IF NOT EXISTS weekly_off_en text NOT NULL DEFAULT 'Sunday',
  ADD COLUMN IF NOT EXISTS weekly_off_hi text NOT NULL DEFAULT 'रविवार',
  ADD COLUMN IF NOT EXISTS holiday_notice_en text,
  ADD COLUMN IF NOT EXISTS holiday_notice_hi text,
  ADD COLUMN IF NOT EXISTS cookie_notice_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS cookie_notice_message_en text,
  ADD COLUMN IF NOT EXISTS cookie_notice_message_hi text;

-- 2. Admin-only Integration Settings table (holds encrypted/non-public SMTP metadata; never readable by anon)
CREATE TABLE IF NOT EXISTS public.integration_settings (
  id text PRIMARY KEY,
  smtp_host text,
  smtp_port integer NOT NULL DEFAULT 587,
  smtp_username text,
  smtp_password_encrypted text,
  smtp_sender_email text,
  smtp_sender_name text NOT NULL DEFAULT 'CGSOFT SOLUTIONS',
  enquiry_notify_email text,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_integration_settings_updated_at ON public.integration_settings;
CREATE TRIGGER trg_integration_settings_updated_at
  BEFORE UPDATE ON public.integration_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.integration_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage integration_settings" ON public.integration_settings;
CREATE POLICY "Admins can manage integration_settings"
  ON public.integration_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
