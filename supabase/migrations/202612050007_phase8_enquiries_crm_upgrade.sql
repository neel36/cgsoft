-- CGSOFT SOLUTIONS - Phase 8 Enquiry Management, 9-Stage Lead Statuses & Follow-up System
-- Migration: 202612050007_phase8_enquiries_crm_upgrade.sql

-- 1. Make email optional per Phase 8 spec (Full Name, Phone, Interested Service, Message are required)
ALTER TABLE public.enquiries
  ALTER COLUMN email DROP NOT NULL;

-- 2. Add follow-up scheduling & reminder tracking columns
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS follow_up_at timestamptz,
  ADD COLUMN IF NOT EXISTS follow_up_status text NOT NULL DEFAULT 'none'
    CHECK (follow_up_status IN ('none', 'pending', 'completed', 'rescheduled'));

CREATE INDEX IF NOT EXISTS idx_enquiries_follow_up
  ON public.enquiries (follow_up_at)
  WHERE follow_up_status IN ('pending', 'rescheduled') AND deleted_at IS NULL;

-- 3. Migrate legacy enquiry status values into the 9 canonical Phase 8 lead statuses
UPDATE public.enquiries SET status = 'contacted' WHERE status = 'in_review';
UPDATE public.enquiries SET status = 'quotation_sent' WHERE status = 'replied';
UPDATE public.enquiries SET status = 'confirmed' WHERE status = 'converted';
UPDATE public.enquiries SET status = 'cancelled' WHERE status = 'archived';

-- Drop any existing status check constraint on public.enquiries and replace with 9 Phase 8 statuses
DO $$
DECLARE
  constraint_name text;
BEGIN
  SELECT c.conname INTO constraint_name
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  JOIN pg_namespace n ON t.relnamespace = n.oid
  WHERE n.nspname = 'public'
    AND t.relname = 'enquiries'
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) LIKE '%status%'
    AND pg_get_constraintdef(c.oid) NOT LIKE '%follow_up_status%';

  IF constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.enquiries DROP CONSTRAINT %I', constraint_name);
  END IF;
END $$;

ALTER TABLE public.enquiries
  ADD CONSTRAINT enquiries_status_check
  CHECK (
    status IN (
      'new',
      'contacted',
      'interested',
      'quotation_sent',
      'negotiation',
      'confirmed',
      'in_progress',
      'completed',
      'cancelled'
    )
  );
