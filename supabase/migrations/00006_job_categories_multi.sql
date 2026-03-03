-- Allow jobs to have multiple categories via junction table
-- Keep category_id on jobs as the "primary" category for backwards compat

CREATE TABLE job_categories (
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (job_id, category_id)
);

CREATE INDEX idx_job_categories_category ON job_categories(category_id);

-- Backfill existing jobs into junction table
INSERT INTO job_categories (job_id, category_id)
SELECT id, category_id FROM jobs WHERE category_id IS NOT NULL;
