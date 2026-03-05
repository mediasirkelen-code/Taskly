-- Phase 5: Business matching per job part + invitations

-- Job part invitations table
CREATE TABLE IF NOT EXISTS job_part_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_part_id UUID NOT NULL REFERENCES job_parts(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(job_part_id, business_id)
);

CREATE INDEX IF NOT EXISTS idx_job_part_invitations_part ON job_part_invitations(job_part_id);
CREATE INDEX IF NOT EXISTS idx_job_part_invitations_biz ON job_part_invitations(business_id);

-- Enable RLS
ALTER TABLE job_part_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read invitations" ON job_part_invitations
  FOR SELECT USING (true);

CREATE POLICY "Job owner can insert invitations" ON job_part_invitations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM job_parts jp
      JOIN jobs j ON j.id = jp.job_id
      WHERE jp.id = job_part_invitations.job_part_id
      AND j.consumer_id = auth.uid()
    )
  );

-- ============================================================
-- RPC: Match businesses to a job part (per-category matching)
-- Uses the part's category_id instead of the job's category_id
-- ============================================================

CREATE OR REPLACE FUNCTION match_businesses_to_job_part(
  p_job_part_id UUID,
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  business_id UUID,
  profile_id UUID,
  company_name TEXT,
  slug TEXT,
  city TEXT,
  avg_rating NUMERIC,
  total_reviews INTEGER,
  verification_status verification_status,
  total_score DOUBLE PRECISION
)
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  v_part job_parts%ROWTYPE;
  v_job jobs%ROWTYPE;
BEGIN
  -- Fetch part and parent job
  SELECT * INTO v_part FROM job_parts WHERE id = p_job_part_id;
  IF NOT FOUND THEN RETURN; END IF;

  SELECT * INTO v_job FROM jobs WHERE id = v_part.job_id;
  IF NOT FOUND THEN RETURN; END IF;

  RETURN QUERY
  SELECT
    bus.id AS business_id,
    bus.profile_id,
    bus.company_name,
    bus.slug,
    bus.city,
    bus.avg_rating,
    bus.total_reviews,
    bus.verification_status,
    (
      -- 30% Semantic similarity (job-level embedding)
      COALESCE(
        CASE WHEN v_job.embedding IS NOT NULL AND bus.embedding IS NOT NULL
          THEN (1 - (v_job.embedding <=> bus.embedding)) * 0.30
          ELSE 0
        END, 0
      )
      -- 20% Category match (using PART's category_id)
      + CASE WHEN EXISTS(
          SELECT 1 FROM business_categories bc
          WHERE bc.business_id = bus.id AND bc.category_id = v_part.category_id
        ) THEN 0.20 ELSE 0 END
      -- 20% Location proximity (using job's location)
      + CASE
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            WHERE bsa.business_id = bus.id AND bsa.postal_code = v_job.postal_code
          ) THEN 0.20
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = v_job.postal_code
            WHERE bsa.business_id = bus.id
              AND pc_bsa.municipality = pc_job.municipality
          ) THEN 0.12
          WHEN v_job.city IS NOT NULL AND bus.city IS NOT NULL
               AND lower(v_job.city) = lower(bus.city) THEN 0.12
          ELSE 0
        END
      -- 20% Rating
      + COALESCE(bus.avg_rating::double precision / 5.0 * 0.20, 0)
      -- 10% Availability
      + CASE WHEN bus.availability = 'available' THEN 0.10
             WHEN bus.availability = 'busy' THEN 0.05
             ELSE 0 END
    ) AS total_score
  FROM businesses bus
  WHERE bus.availability != 'unavailable'
    -- Exclude businesses already invited to this part
    AND NOT EXISTS (
      SELECT 1 FROM job_part_invitations jpi
      WHERE jpi.job_part_id = p_job_part_id AND jpi.business_id = bus.id
    )
  ORDER BY total_score DESC
  LIMIT p_limit;
END;
$$;
