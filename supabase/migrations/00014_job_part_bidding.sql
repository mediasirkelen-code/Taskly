-- Per-part bidding support: status aggregation trigger

-- Function to aggregate parent job status from part statuses
CREATE OR REPLACE FUNCTION update_job_status_from_parts()
RETURNS TRIGGER AS $$
DECLARE
  v_job_id UUID;
  v_total INTEGER;
  v_completed INTEGER;
  v_cancelled INTEGER;
  v_in_progress INTEGER;
BEGIN
  -- Get the job_id from either NEW or OLD
  v_job_id := COALESCE(NEW.job_id, OLD.job_id);

  -- Only applies to multi-part jobs
  IF NOT EXISTS (SELECT 1 FROM jobs WHERE id = v_job_id AND is_multi_part = true) THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  -- Count part statuses
  SELECT
    COUNT(*),
    COUNT(*) FILTER (WHERE status = 'completed'),
    COUNT(*) FILTER (WHERE status = 'cancelled'),
    COUNT(*) FILTER (WHERE status = 'in_progress')
  INTO v_total, v_completed, v_cancelled, v_in_progress
  FROM job_parts
  WHERE job_id = v_job_id;

  -- Determine parent status
  IF v_total = v_cancelled THEN
    UPDATE jobs SET status = 'cancelled', updated_at = now() WHERE id = v_job_id;
  ELSIF v_total = v_completed + v_cancelled THEN
    UPDATE jobs SET status = 'completed', updated_at = now() WHERE id = v_job_id;
  ELSIF v_in_progress > 0 OR v_completed > 0 THEN
    UPDATE jobs SET status = 'in_progress', updated_at = now() WHERE id = v_job_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger on job_parts status changes
DROP TRIGGER IF EXISTS trg_job_parts_status_sync ON job_parts;
CREATE TRIGGER trg_job_parts_status_sync
  AFTER UPDATE OF status ON job_parts
  FOR EACH ROW
  EXECUTE FUNCTION update_job_status_from_parts();
