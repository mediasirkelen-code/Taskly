-- Smart Matching: pgvector embeddings, bookmarks, matching RPCs
-- Depends on 00001_initial_schema.sql

-- ============================================================
-- EXTENSIONS
-- ============================================================

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- ============================================================
-- NEW ENUMS
-- ============================================================

CREATE TYPE availability_status AS ENUM ('available', 'busy', 'unavailable');
CREATE TYPE embedding_target AS ENUM ('job', 'business');

-- Add job_match to notification_type
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'job_match';

-- ============================================================
-- NEW COLUMNS
-- ============================================================

-- Job embeddings
ALTER TABLE jobs ADD COLUMN embedding vector(1536);
ALTER TABLE jobs ADD COLUMN embedding_updated_at TIMESTAMPTZ;

-- Business embeddings + availability
ALTER TABLE businesses ADD COLUMN embedding vector(1536);
ALTER TABLE businesses ADD COLUMN embedding_updated_at TIMESTAMPTZ;
ALTER TABLE businesses ADD COLUMN availability availability_status NOT NULL DEFAULT 'available';

-- ============================================================
-- INDEXES (HNSW for cosine similarity)
-- ============================================================

CREATE INDEX idx_jobs_embedding ON jobs
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

CREATE INDEX idx_businesses_embedding ON businesses
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

-- ============================================================
-- JOB BOOKMARKS TABLE
-- ============================================================

CREATE TABLE job_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, job_id)
);

CREATE INDEX idx_job_bookmarks_business ON job_bookmarks(business_id);
CREATE INDEX idx_job_bookmarks_job ON job_bookmarks(job_id);

ALTER TABLE job_bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bookmarks_select" ON job_bookmarks FOR SELECT USING (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);
CREATE POLICY "bookmarks_insert" ON job_bookmarks FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);
CREATE POLICY "bookmarks_delete" ON job_bookmarks FOR DELETE USING (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);

-- ============================================================
-- EMBEDDING QUEUE TABLE
-- ============================================================

CREATE TABLE embedding_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type embedding_target NOT NULL,
  target_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_embedding_queue_status ON embedding_queue(status, created_at);
CREATE INDEX idx_embedding_queue_target ON embedding_queue(target_type, target_id);

ALTER TABLE embedding_queue ENABLE ROW LEVEL SECURITY;

-- Only service role can access embedding queue (no user-facing policy)
-- Accessed via service client in API routes

-- ============================================================
-- TRIGGERS: Auto-queue embeddings
-- ============================================================

-- Queue embedding when a job is inserted or relevant fields updated
CREATE OR REPLACE FUNCTION queue_job_embedding()
RETURNS TRIGGER AS $$
BEGIN
  -- On INSERT, always queue
  IF TG_OP = 'INSERT' AND NEW.status = 'open' THEN
    INSERT INTO embedding_queue (target_type, target_id)
    VALUES ('job', NEW.id)
    ON CONFLICT DO NOTHING;
  END IF;

  -- On UPDATE, re-queue if content changed
  IF TG_OP = 'UPDATE' AND (
    NEW.title IS DISTINCT FROM OLD.title OR
    NEW.description IS DISTINCT FROM OLD.description OR
    NEW.category_id IS DISTINCT FROM OLD.category_id OR
    NEW.city IS DISTINCT FROM OLD.city OR
    NEW.budget_min IS DISTINCT FROM OLD.budget_min OR
    NEW.budget_max IS DISTINCT FROM OLD.budget_max
  ) THEN
    INSERT INTO embedding_queue (target_type, target_id, status, attempts)
    VALUES ('job', NEW.id, 'pending', 0)
    ON CONFLICT (id) DO NOTHING;

    -- Also insert a fresh row (dedup by checking existing pending)
    DELETE FROM embedding_queue
    WHERE target_type = 'job' AND target_id = NEW.id AND status IN ('pending', 'completed');

    INSERT INTO embedding_queue (target_type, target_id)
    VALUES ('job', NEW.id);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_job_change_queue_embedding
  AFTER INSERT OR UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION queue_job_embedding();

-- Queue embedding when a business profile is updated
CREATE OR REPLACE FUNCTION queue_business_embedding()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO embedding_queue (target_type, target_id)
    VALUES ('business', NEW.id);
  END IF;

  IF TG_OP = 'UPDATE' AND (
    NEW.company_name IS DISTINCT FROM OLD.company_name OR
    NEW.description IS DISTINCT FROM OLD.description OR
    NEW.city IS DISTINCT FROM OLD.city OR
    NEW.postal_code IS DISTINCT FROM OLD.postal_code
  ) THEN
    DELETE FROM embedding_queue
    WHERE target_type = 'business' AND target_id = NEW.id AND status IN ('pending', 'completed');

    INSERT INTO embedding_queue (target_type, target_id)
    VALUES ('business', NEW.id);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_business_change_queue_embedding
  AFTER INSERT OR UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION queue_business_embedding();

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
      -- 20% Location proximity
      + CASE
          WHEN j.city IS NOT NULL AND v_business.city IS NOT NULL AND lower(j.city) = lower(v_business.city) THEN 0.20
          WHEN j.postal_code IS NOT NULL AND v_business.postal_code IS NOT NULL
               AND left(j.postal_code, 2) = left(v_business.postal_code, 2) THEN 0.12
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
      -- 20% Location proximity
      + CASE
          WHEN v_job.city IS NOT NULL AND bus.city IS NOT NULL AND lower(v_job.city) = lower(bus.city) THEN 0.20
          WHEN v_job.postal_code IS NOT NULL AND bus.postal_code IS NOT NULL
               AND left(v_job.postal_code, 2) = left(bus.postal_code, 2) THEN 0.12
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
