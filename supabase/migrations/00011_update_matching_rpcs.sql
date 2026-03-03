-- Update matching RPCs to use business_service_areas for location scoring
-- instead of simple city / postal-prefix matching.
-- Depends on: 00002_smart_matching.sql, 00009_postal_codes.sql, 00010_business_service_areas.sql

-- ============================================================
-- RPC: Match jobs to a business (multi-factor scoring)
-- ============================================================

CREATE OR REPLACE FUNCTION match_jobs_to_business(
  p_business_id UUID,
  p_limit INTEGER DEFAULT 20,
  p_category_id UUID DEFAULT NULL,
  p_city TEXT DEFAULT NULL
)
RETURNS TABLE (
  job_id UUID,
  title TEXT,
  description TEXT,
  budget_min NUMERIC,
  budget_max NUMERIC,
  city TEXT,
  postal_code TEXT,
  deadline DATE,
  status job_status,
  created_at TIMESTAMPTZ,
  consumer_id UUID,
  category_id UUID,
  category_name TEXT,
  category_slug TEXT,
  consumer_name TEXT,
  consumer_avatar TEXT,
  bid_count BIGINT,
  is_bookmarked BOOLEAN,
  total_score DOUBLE PRECISION
)
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  v_business businesses%ROWTYPE;
  v_business_categories UUID[];
BEGIN
  -- Fetch business data
  SELECT * INTO v_business FROM businesses WHERE id = p_business_id;
  IF NOT FOUND THEN RETURN; END IF;

  -- Fetch business category IDs
  SELECT array_agg(bc.category_id) INTO v_business_categories
  FROM business_categories bc WHERE bc.business_id = p_business_id;

  RETURN QUERY
  SELECT
    j.id AS job_id,
    j.title,
    j.description,
    j.budget_min,
    j.budget_max,
    j.city,
    j.postal_code,
    j.deadline,
    j.status,
    j.created_at,
    j.consumer_id,
    j.category_id,
    c.name AS category_name,
    c.slug AS category_slug,
    p.full_name AS consumer_name,
    p.avatar_url AS consumer_avatar,
    (SELECT COUNT(*) FROM bids b WHERE b.job_id = j.id) AS bid_count,
    EXISTS(SELECT 1 FROM job_bookmarks jb WHERE jb.job_id = j.id AND jb.business_id = p_business_id) AS is_bookmarked,
    (
      -- 35% Semantic similarity (cosine)
      COALESCE(
        CASE WHEN j.embedding IS NOT NULL AND v_business.embedding IS NOT NULL
          THEN (1 - (j.embedding <=> v_business.embedding)) * 0.35
          ELSE 0
        END, 0
      )
      -- 25% Category match
      + CASE WHEN j.category_id = ANY(v_business_categories) THEN 0.25 ELSE 0 END
      -- 20% Location proximity (service areas)
      + CASE
          -- Exact: job postal code in business service areas
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            WHERE bsa.business_id = p_business_id AND bsa.postal_code = j.postal_code
          ) THEN 0.20
          -- Same municipality
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = j.postal_code
            WHERE bsa.business_id = p_business_id
              AND pc_bsa.municipality = pc_job.municipality
          ) THEN 0.12
          -- Fallback: old city match for businesses without service areas
          WHEN j.city IS NOT NULL AND v_business.city IS NOT NULL
               AND lower(j.city) = lower(v_business.city) THEN 0.12
          ELSE 0
        END
      -- 10% Recency (exponential decay over 30 days)
      + GREATEST(0, (1 - EXTRACT(EPOCH FROM (now() - j.created_at)) / (30 * 86400))) * 0.10
      -- 10% Budget fit (reserved, give base score)
      + 0.05
    ) AS total_score
  FROM jobs j
  JOIN categories c ON c.id = j.category_id
  JOIN profiles p ON p.id = j.consumer_id
  WHERE j.status = 'open'
    -- Exclude jobs the business already bid on
    AND NOT EXISTS (SELECT 1 FROM bids b WHERE b.job_id = j.id AND b.business_id = p_business_id)
    -- Optional filters
    AND (p_category_id IS NULL OR j.category_id = p_category_id)
    AND (p_city IS NULL OR lower(j.city) = lower(p_city))
  ORDER BY total_score DESC
  LIMIT p_limit;
END;
$$;

-- ============================================================
-- RPC: Match businesses to a job (for consumer side / notifications)
-- ============================================================

CREATE OR REPLACE FUNCTION match_businesses_to_job(
  p_job_id UUID,
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  business_id UUID,
  profile_id UUID,
  company_name TEXT,
  city TEXT,
  avg_rating NUMERIC,
  total_score DOUBLE PRECISION
)
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  v_job jobs%ROWTYPE;
BEGIN
  SELECT * INTO v_job FROM jobs WHERE id = p_job_id;
  IF NOT FOUND THEN RETURN; END IF;

  RETURN QUERY
  SELECT
    bus.id AS business_id,
    bus.profile_id,
    bus.company_name,
    bus.city,
    bus.avg_rating,
    (
      -- 30% Semantic similarity
      COALESCE(
        CASE WHEN v_job.embedding IS NOT NULL AND bus.embedding IS NOT NULL
          THEN (1 - (v_job.embedding <=> bus.embedding)) * 0.30
          ELSE 0
        END, 0
      )
      -- 20% Category match
      + CASE WHEN EXISTS(
          SELECT 1 FROM business_categories bc WHERE bc.business_id = bus.id AND bc.category_id = v_job.category_id
        ) THEN 0.20 ELSE 0 END
      -- 20% Location proximity (service areas)
      + CASE
          -- Exact: job postal code in business service areas
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            WHERE bsa.business_id = bus.id AND bsa.postal_code = v_job.postal_code
          ) THEN 0.20
          -- Same municipality
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = v_job.postal_code
            WHERE bsa.business_id = bus.id
              AND pc_bsa.municipality = pc_job.municipality
          ) THEN 0.12
          -- Fallback: old city match for businesses without service areas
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
    AND NOT EXISTS (SELECT 1 FROM bids b WHERE b.job_id = p_job_id AND b.business_id = bus.id)
  ORDER BY total_score DESC
  LIMIT p_limit;
END;
$$;
