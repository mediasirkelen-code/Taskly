-- Multi-part jobs: deljobber support
-- Each job can optionally be split into multiple parts, one per category

-- Add is_multi_part flag to jobs
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_multi_part BOOLEAN NOT NULL DEFAULT false;

-- Create job_parts table
CREATE TABLE IF NOT EXISTS job_parts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id),
  description TEXT NOT NULL,
  budget_min NUMERIC(12,2),
  budget_max NUMERIC(12,2),
  status job_status NOT NULL DEFAULT 'open',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for job_parts
CREATE INDEX IF NOT EXISTS idx_job_parts_job_id ON job_parts(job_id);
CREATE INDEX IF NOT EXISTS idx_job_parts_category_id ON job_parts(category_id);

-- Enable RLS on job_parts
ALTER TABLE job_parts ENABLE ROW LEVEL SECURITY;

-- RLS policies for job_parts
CREATE POLICY "Anyone can read job parts" ON job_parts
  FOR SELECT USING (true);

CREATE POLICY "Job owner can insert parts" ON job_parts
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = job_parts.job_id AND jobs.consumer_id = auth.uid()
    )
  );

CREATE POLICY "Job owner can update parts" ON job_parts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM jobs WHERE jobs.id = job_parts.job_id AND jobs.consumer_id = auth.uid()
    )
  );

-- Add job_part_id to bids (nullable for backward compat)
ALTER TABLE bids ADD COLUMN IF NOT EXISTS job_part_id UUID REFERENCES job_parts(id) ON DELETE CASCADE;

-- Drop the old unique constraint if it exists, then add partial indexes
-- The old constraint: UNIQUE(job_id, business_id)
DO $$
BEGIN
  -- Try to drop old constraint (may not exist by name)
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'bids'::regclass
    AND contype = 'u'
    AND array_length(conkey, 1) = 2
  ) THEN
    EXECUTE (
      SELECT 'ALTER TABLE bids DROP CONSTRAINT ' || quote_ident(conname)
      FROM pg_constraint
      WHERE conrelid = 'bids'::regclass
      AND contype = 'u'
      AND array_length(conkey, 1) = 2
      LIMIT 1
    );
  END IF;
EXCEPTION WHEN OTHERS THEN
  -- Ignore if constraint doesn't exist
  NULL;
END $$;

-- Partial unique indexes for bid uniqueness
CREATE UNIQUE INDEX IF NOT EXISTS idx_bids_part_biz
  ON bids(job_part_id, business_id) WHERE job_part_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_bids_job_biz_legacy
  ON bids(job_id, business_id) WHERE job_part_id IS NULL;

-- Index for looking up bids by part
CREATE INDEX IF NOT EXISTS idx_bids_job_part_id ON bids(job_part_id) WHERE job_part_id IS NOT NULL;
