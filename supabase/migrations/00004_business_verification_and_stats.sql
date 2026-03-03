-- Migration: Business Verification, Stats RPC, and Slug
-- Adds verification workflow, Brreg cache, admin review, slug, and stats

-- ============================================================
-- 1. Verification status enum
-- ============================================================
CREATE TYPE verification_status AS ENUM ('none', 'pending', 'verified', 'rejected');

-- ============================================================
-- 2. New columns on businesses table
-- ============================================================

-- Verification status
ALTER TABLE businesses
  ADD COLUMN verification_status verification_status NOT NULL DEFAULT 'none';

-- Brreg cache columns
ALTER TABLE businesses
  ADD COLUMN brreg_company_name TEXT,
  ADD COLUMN brreg_address TEXT,
  ADD COLUMN brreg_postal_code TEXT,
  ADD COLUMN brreg_city TEXT,
  ADD COLUMN brreg_org_form TEXT,
  ADD COLUMN brreg_fetched_at TIMESTAMPTZ;

-- Admin review columns
ALTER TABLE businesses
  ADD COLUMN verified_at TIMESTAMPTZ,
  ADD COLUMN verified_by UUID REFERENCES profiles(id),
  ADD COLUMN rejection_reason TEXT;

-- Slug column
ALTER TABLE businesses
  ADD COLUMN slug TEXT;

-- ============================================================
-- 3. Constraints and indexes
-- ============================================================

-- Unique org_number for non-null values
CREATE UNIQUE INDEX businesses_org_number_unique
  ON businesses (org_number)
  WHERE org_number IS NOT NULL;

-- Unique slug
CREATE UNIQUE INDEX businesses_slug_idx
  ON businesses (slug)
  WHERE slug IS NOT NULL;

-- Pending verifications index (for admin queue)
CREATE INDEX idx_businesses_verification_pending
  ON businesses (verification_status)
  WHERE verification_status = 'pending';

-- ============================================================
-- 4. Sync trigger: is_verified = (verification_status = 'verified')
-- ============================================================
CREATE OR REPLACE FUNCTION sync_is_verified()
RETURNS TRIGGER AS $$
BEGIN
  NEW.is_verified = (NEW.verification_status = 'verified');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_businesses_is_verified
  BEFORE INSERT OR UPDATE OF verification_status ON businesses
  FOR EACH ROW EXECUTE FUNCTION sync_is_verified();

-- ============================================================
-- 5. Backfill slugs from existing company names
-- ============================================================
UPDATE businesses
SET slug = lower(
  regexp_replace(
    regexp_replace(
      translate(
        normalize(company_name, NFD),
        'áàâãäåæçéèêëíìîïñóòôõöøúùûüýÿðþ',
        'aaaaaaeceeeeiiiinooooooeuuuuyydp'
      ),
      '[^a-z0-9]+', '-', 'gi'
    ),
    '(^-|-$)', '', 'g'
  )
)
WHERE slug IS NULL AND company_name IS NOT NULL;

-- ============================================================
-- 6. Notification type for verification
-- ============================================================
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'verification';

-- ============================================================
-- 7. Stats RPC: get_business_stats
-- ============================================================
CREATE OR REPLACE FUNCTION get_business_stats(p_business_id UUID)
RETURNS TABLE (
  jobs_completed BIGINT,
  avg_response_hours DOUBLE PRECISION
)
LANGUAGE plpgsql STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT
    -- Jobs completed: bids accepted on completed jobs
    (
      SELECT COUNT(*)
      FROM bids b
      JOIN jobs j ON j.id = b.job_id
      WHERE b.business_id = p_business_id
        AND b.status = 'accepted'
        AND j.status = 'completed'
    ) AS jobs_completed,
    -- Average response time: hours between job creation and first bid
    (
      SELECT COALESCE(
        AVG(EXTRACT(EPOCH FROM (b.created_at - j.created_at)) / 3600),
        0
      )
      FROM bids b
      JOIN jobs j ON j.id = b.job_id
      WHERE b.business_id = p_business_id
        AND b.created_at = (
          SELECT MIN(b2.created_at)
          FROM bids b2
          WHERE b2.job_id = b.job_id AND b2.business_id = p_business_id
        )
    ) AS avg_response_hours;
END;
$$;
