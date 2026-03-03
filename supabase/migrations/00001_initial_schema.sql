-- Taskly Database Schema
-- Norwegian marketplace for handyman services

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('consumer', 'business', 'admin');
CREATE TYPE job_status AS ENUM ('draft', 'open', 'in_progress', 'completed', 'cancelled');
CREATE TYPE bid_status AS ENUM ('pending', 'accepted', 'rejected', 'withdrawn');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE notification_type AS ENUM ('new_bid', 'message', 'bid_accepted', 'review', 'payment');

-- ============================================================
-- TABLES
-- ============================================================

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'consumer',
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Businesses
CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  company_name TEXT NOT NULL,
  org_number TEXT,
  description TEXT,
  city TEXT,
  postal_code TEXT,
  address TEXT,
  stripe_account_id TEXT,
  stripe_onboarded BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  avg_rating NUMERIC(3,2) NOT NULL DEFAULT 0,
  total_reviews INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Business <-> Categories (many-to-many)
CREATE TABLE business_categories (
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (business_id, category_id)
);

-- Jobs
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consumer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  city TEXT,
  postal_code TEXT,
  address TEXT,
  budget_min NUMERIC(12,2),
  budget_max NUMERIC(12,2),
  status job_status NOT NULL DEFAULT 'draft',
  deadline DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Job images
CREATE TABLE job_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Bids
CREATE TABLE bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  description TEXT,
  estimated_days INTEGER,
  status bid_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(job_id, business_id)
);

-- Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE UNIQUE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Conversations
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  consumer_id UUID NOT NULL REFERENCES profiles(id),
  business_id UUID NOT NULL REFERENCES businesses(id),
  last_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(job_id, consumer_id, business_id)
);

-- Messages
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  data JSONB,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id),
  bid_id UUID NOT NULL REFERENCES bids(id),
  payer_id UUID NOT NULL REFERENCES profiles(id),
  payee_id UUID NOT NULL REFERENCES profiles(id),
  amount NUMERIC(12,2) NOT NULL,
  platform_fee NUMERIC(12,2) NOT NULL,
  stripe_payment_intent_id TEXT,
  stripe_transfer_id TEXT,
  status payment_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_jobs_status_category ON jobs(status, category_id);
CREATE INDEX idx_jobs_consumer ON jobs(consumer_id);
CREATE INDEX idx_bids_job ON bids(job_id);
CREATE INDEX idx_bids_business ON bids(business_id);
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at);
CREATE INDEX idx_businesses_city ON businesses(city);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_conversations_consumer ON conversations(consumer_id);
CREATE INDEX idx_conversations_business ON conversations(business_id);
CREATE INDEX idx_reviews_business ON reviews(business_id);
CREATE INDEX idx_jobs_city ON jobs(city);

-- Full-text search indexes
ALTER TABLE jobs ADD COLUMN fts tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('norwegian', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('norwegian', coalesce(description, '')), 'B')
  ) STORED;

CREATE INDEX idx_jobs_fts ON jobs USING gin(fts);

ALTER TABLE businesses ADD COLUMN fts tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('norwegian', coalesce(company_name, '')), 'A') ||
    setweight(to_tsvector('norwegian', coalesce(description, '')), 'B')
  ) STORED;

CREATE INDEX idx_businesses_fts ON businesses USING gin(fts);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Profiles: everyone can read, users can update their own
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Businesses: everyone can read, owner can update
CREATE POLICY "businesses_select" ON businesses FOR SELECT USING (true);
CREATE POLICY "businesses_insert" ON businesses FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "businesses_update" ON businesses FOR UPDATE USING (auth.uid() = profile_id);

-- Categories: everyone can read
CREATE POLICY "categories_select" ON categories FOR SELECT USING (true);
-- Admin insert/update/delete handled via service_role

-- Business categories: everyone can read, business owner can manage
CREATE POLICY "business_categories_select" ON business_categories FOR SELECT USING (true);
CREATE POLICY "business_categories_insert" ON business_categories FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  );
CREATE POLICY "business_categories_delete" ON business_categories FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  );

-- Jobs: anyone can read open jobs, consumer owns their jobs
CREATE POLICY "jobs_select" ON jobs FOR SELECT USING (
  status = 'open' OR consumer_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM bids b
    JOIN businesses bus ON b.business_id = bus.id
    WHERE b.job_id = jobs.id AND bus.profile_id = auth.uid()
  )
);
CREATE POLICY "jobs_insert" ON jobs FOR INSERT WITH CHECK (auth.uid() = consumer_id);
CREATE POLICY "jobs_update" ON jobs FOR UPDATE USING (auth.uid() = consumer_id);
CREATE POLICY "jobs_delete" ON jobs FOR DELETE USING (auth.uid() = consumer_id AND status = 'draft');

-- Job images: follows job access
CREATE POLICY "job_images_select" ON job_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM jobs WHERE id = job_id AND (
    status = 'open' OR consumer_id = auth.uid()
  ))
);
CREATE POLICY "job_images_insert" ON job_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM jobs WHERE id = job_id AND consumer_id = auth.uid())
);
CREATE POLICY "job_images_delete" ON job_images FOR DELETE USING (
  EXISTS (SELECT 1 FROM jobs WHERE id = job_id AND consumer_id = auth.uid())
);

-- Bids: consumer sees bids on their jobs, business sees their own bids
CREATE POLICY "bids_select" ON bids FOR SELECT USING (
  EXISTS (SELECT 1 FROM jobs WHERE id = job_id AND consumer_id = auth.uid())
  OR EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);
CREATE POLICY "bids_insert" ON bids FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);
CREATE POLICY "bids_update" ON bids FOR UPDATE USING (
  EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  OR EXISTS (SELECT 1 FROM jobs WHERE id = job_id AND consumer_id = auth.uid())
);

-- Reviews: everyone can read, job owner can write
CREATE POLICY "reviews_select" ON reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- Conversations: only participants can access
CREATE POLICY "conversations_select" ON conversations FOR SELECT USING (
  consumer_id = auth.uid()
  OR EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);
CREATE POLICY "conversations_insert" ON conversations FOR INSERT WITH CHECK (
  consumer_id = auth.uid()
  OR EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
);

-- Messages: only conversation participants
CREATE POLICY "messages_select" ON messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM conversations c WHERE c.id = conversation_id AND (
      c.consumer_id = auth.uid()
      OR EXISTS (SELECT 1 FROM businesses WHERE id = c.business_id AND profile_id = auth.uid())
    )
  )
);
CREATE POLICY "messages_insert" ON messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM conversations c WHERE c.id = conversation_id AND (
      c.consumer_id = auth.uid()
      OR EXISTS (SELECT 1 FROM businesses WHERE id = c.business_id AND profile_id = auth.uid())
    )
  )
);
CREATE POLICY "messages_update" ON messages FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM conversations c WHERE c.id = conversation_id AND (
      c.consumer_id = auth.uid()
      OR EXISTS (SELECT 1 FROM businesses WHERE id = c.business_id AND profile_id = auth.uid())
    )
  )
);

-- Notifications: users can only see and update their own
CREATE POLICY "notifications_select" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "notifications_update" ON notifications FOR UPDATE USING (user_id = auth.uid());

-- Payments: payer and payee can see their payments
CREATE POLICY "payments_select" ON payments FOR SELECT USING (
  payer_id = auth.uid() OR payee_id = auth.uid()
);

-- ============================================================
-- TRIGGERS & FUNCTIONS
-- ============================================================

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'consumer'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_businesses_updated_at
  BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Update business avg_rating on new review
CREATE OR REPLACE FUNCTION update_business_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE businesses
  SET
    avg_rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE business_id = NEW.business_id),
    total_reviews = (SELECT COUNT(*) FROM reviews WHERE business_id = NEW.business_id)
  WHERE id = NEW.business_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_created
  AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_business_rating();

-- Update conversation.last_message_at on new message
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET last_message_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_message_created
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_last_message();

-- Create notification on new bid
CREATE OR REPLACE FUNCTION notify_new_bid()
RETURNS TRIGGER AS $$
DECLARE
  v_job jobs%ROWTYPE;
  v_business businesses%ROWTYPE;
BEGIN
  SELECT * INTO v_job FROM jobs WHERE id = NEW.job_id;
  SELECT * INTO v_business FROM businesses WHERE id = NEW.business_id;

  INSERT INTO notifications (user_id, type, title, body, data)
  VALUES (
    v_job.consumer_id,
    'new_bid',
    'Nytt anbud mottatt',
    v_business.company_name || ' har gitt anbud på "' || v_job.title || '"',
    jsonb_build_object('job_id', NEW.job_id, 'bid_id', NEW.id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_bid_created
  AFTER INSERT ON bids
  FOR EACH ROW EXECUTE FUNCTION notify_new_bid();

-- Create notification on new message
CREATE OR REPLACE FUNCTION notify_new_message()
RETURNS TRIGGER AS $$
DECLARE
  v_conversation conversations%ROWTYPE;
  v_recipient_id UUID;
BEGIN
  SELECT * INTO v_conversation FROM conversations WHERE id = NEW.conversation_id;

  -- Determine the recipient (the other participant)
  IF NEW.sender_id = v_conversation.consumer_id THEN
    SELECT profile_id INTO v_recipient_id FROM businesses WHERE id = v_conversation.business_id;
  ELSE
    v_recipient_id := v_conversation.consumer_id;
  END IF;

  INSERT INTO notifications (user_id, type, title, body, data)
  VALUES (
    v_recipient_id,
    'message',
    'Ny melding',
    LEFT(NEW.content, 100),
    jsonb_build_object('conversation_id', NEW.conversation_id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_message_created_notify
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION notify_new_message();

-- ============================================================
-- SEED DATA: Categories
-- ============================================================

INSERT INTO categories (name, slug, description, icon, sort_order) VALUES
  ('Rørlegger', 'rorlegger', 'Rørleggerarbeid, VVS og sanitær', 'Wrench', 1),
  ('Elektriker', 'elektriker', 'Elektrisk arbeid og installasjon', 'Zap', 2),
  ('Maler', 'maler', 'Maling innvendig og utvendig', 'Paintbrush', 3),
  ('Snekker', 'snekker', 'Snekkerarbeid og tømrer', 'Hammer', 4),
  ('Takarbeid', 'takarbeid', 'Taklegging, reparasjon og vedlikehold', 'Home', 5),
  ('Hage & Uteområde', 'hage', 'Hagearbeid, beplantning og uteområder', 'Trees', 6),
  ('Gulvlegger', 'gulvlegger', 'Gulvlegging, parkett og fliser', 'Square', 7),
  ('Murerarbeid', 'murerarbeid', 'Muring, pussing og betongarbeid', 'Blocks', 8),
  ('Rengjøring', 'rengjoring', 'Profesjonell rengjøring', 'Sparkles', 9),
  ('Flytting', 'flytting', 'Flyttehjelp og transport', 'Truck', 10),
  ('Oppussing', 'oppussing', 'Totalrenovering og oppussing', 'HardHat', 11),
  ('Vinduer & Dører', 'vinduer-dorer', 'Montering og utskifting av vinduer og dører', 'DoorOpen', 12);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

INSERT INTO storage.buckets (id, name, public) VALUES ('job-images', 'job-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- Storage policies
CREATE POLICY "job_images_public_read" ON storage.objects FOR SELECT
  USING (bucket_id = 'job-images');

CREATE POLICY "job_images_auth_upload" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'job-images' AND auth.role() = 'authenticated');

CREATE POLICY "job_images_owner_delete" ON storage.objects FOR DELETE
  USING (bucket_id = 'job-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "avatars_public_read" ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "avatars_auth_upload" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "avatars_owner_delete" ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================================
-- REALTIME
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
