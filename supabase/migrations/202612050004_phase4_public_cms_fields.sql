-- CGSOFT SOLUTIONS - Phase 4 Dynamic Public CMS Fields & Section Controls
-- Migration: 202612050004_phase4_public_cms_fields.sql

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS hero_image_url text,
  ADD COLUMN IF NOT EXISTS hero_cta_primary_href text NOT NULL DEFAULT '/contact',
  ADD COLUMN IF NOT EXISTS hero_cta_secondary_href text NOT NULL DEFAULT '/services',
  ADD COLUMN IF NOT EXISTS show_hero_section boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_services_section boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_why_choose_section boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_about_section boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_process_section boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_cta_section boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS section_order jsonb NOT NULL DEFAULT '["hero","services","why_choose","about","process","portfolio","testimonials","blog","faq","cta"]'::jsonb,
  ADD COLUMN IF NOT EXISTS about_approach_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_approach_hi text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_expertise_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_expertise_hi text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_why_us_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_why_us_hi text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_tech_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS about_tech_hi text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS business_hours_en text NOT NULL DEFAULT 'Monday - Saturday: 9:30 AM - 7:00 PM IST',
  ADD COLUMN IF NOT EXISTS business_hours_hi text NOT NULL DEFAULT 'सोमवार - शनिवार: सुबह 9:30 - शाम 7:00 IST',
  ADD COLUMN IF NOT EXISTS google_maps_embed_url text NOT NULL DEFAULT 'https://www.google.com/maps?q=Devri,+Janjgir-Champa,+Chhattisgarh+495687,+India&output=embed',
  ADD COLUMN IF NOT EXISTS google_maps_directions_url text NOT NULL DEFAULT 'https://www.google.com/maps/search/?api=1&query=Barbhatha+Mohalla+Main+Road,+Devri,+Janjgir-Champa,+Chhattisgarh+495687,+India',
  ADD COLUMN IF NOT EXISTS footer_description_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS footer_description_hi text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS copyright_text_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS copyright_text_hi text NOT NULL DEFAULT '';

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS project_budget text;
