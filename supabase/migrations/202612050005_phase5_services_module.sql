-- CGSOFT SOLUTIONS - Phase 5 Complete Services Module
-- Migration: 202612050005_phase5_services_module.sql

ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS benefits_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS benefits_hi jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS sub_services_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS sub_services_hi jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pricing_mode text NOT NULL DEFAULT 'contact_for_pricing'
    CHECK (pricing_mode IN ('fixed', 'starting', 'custom_quotation', 'contact_for_pricing'));

UPDATE public.services
SET pricing_mode = CASE
  WHEN price_amount IS NOT NULL THEN 'starting'
  WHEN price_label_en IS NOT NULL AND length(trim(price_label_en)) > 0 THEN 'custom_quotation'
  ELSE 'contact_for_pricing'
END
WHERE pricing_mode = 'contact_for_pricing';
