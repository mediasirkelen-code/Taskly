-- Business service areas — which postal codes a business covers
CREATE TABLE business_service_areas (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id  UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  postal_code  TEXT NOT NULL REFERENCES postal_codes(postal_code),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, postal_code)
);

CREATE INDEX idx_bsa_business ON business_service_areas(business_id);
CREATE INDEX idx_bsa_postal ON business_service_areas(postal_code);

-- RLS
ALTER TABLE business_service_areas ENABLE ROW LEVEL SECURITY;

-- Anyone can see service areas (needed for matching and filtering)
CREATE POLICY "bsa_select" ON business_service_areas
  FOR SELECT USING (true);

-- Businesses can manage their own service areas
CREATE POLICY "bsa_insert" ON business_service_areas
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  );

CREATE POLICY "bsa_delete" ON business_service_areas
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  );
