-- Add BankID/Vipps identity verification fields to businesses table.
-- These store the result of automated identity verification via Criipto + BRREG role matching.

ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS verified_role TEXT,
  ADD COLUMN IF NOT EXISTS verified_person_name TEXT,
  ADD COLUMN IF NOT EXISTS verification_method TEXT,
  ADD COLUMN IF NOT EXISTS bankid_unique_id TEXT;

-- Index for looking up by BankID unique ID (audit trail, duplicate prevention)
CREATE INDEX IF NOT EXISTS idx_businesses_bankid_unique_id
  ON businesses (bankid_unique_id)
  WHERE bankid_unique_id IS NOT NULL;
