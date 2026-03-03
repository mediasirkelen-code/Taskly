-- Migration: Admin Dashboard
-- Adds moderation fields to jobs, suspension fields to profiles,
-- and creates admin_audit_log and disputes tables.

-- ============================================================
-- 1. Moderation fields on jobs table
-- ============================================================
ALTER TABLE jobs
  ADD COLUMN moderation_status text DEFAULT 'pending',
  ADD COLUMN moderation_note text,
  ADD COLUMN moderated_by uuid REFERENCES profiles(id),
  ADD COLUMN moderated_at timestamptz;

-- Index for filtering jobs by moderation status
CREATE INDEX idx_jobs_moderation_status ON jobs (moderation_status);

-- ============================================================
-- 2. Suspension fields on profiles table
-- ============================================================
ALTER TABLE profiles
  ADD COLUMN is_suspended boolean DEFAULT false,
  ADD COLUMN suspended_at timestamptz,
  ADD COLUMN suspended_by uuid REFERENCES profiles(id),
  ADD COLUMN suspension_reason text;

-- Index for filtering suspended profiles
CREATE INDEX idx_profiles_is_suspended ON profiles (is_suspended) WHERE is_suspended = true;

-- ============================================================
-- 3. Admin audit log table
-- ============================================================
CREATE TABLE admin_audit_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  details jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_admin_audit_log_created_at ON admin_audit_log (created_at DESC);
CREATE INDEX idx_admin_audit_log_entity_type ON admin_audit_log (entity_type);

-- ============================================================
-- 4. Disputes table
-- ============================================================
CREATE TABLE disputes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id uuid REFERENCES jobs(id),
  payment_id uuid REFERENCES payments(id),
  opened_by uuid REFERENCES profiles(id),
  reason text NOT NULL,
  description text,
  status text DEFAULT 'open',
  resolution text,
  resolution_amount numeric,
  resolved_by uuid REFERENCES profiles(id),
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_disputes_status ON disputes (status);
CREATE INDEX idx_disputes_job_id ON disputes (job_id);
