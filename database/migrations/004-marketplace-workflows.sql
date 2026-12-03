PRAGMA foreign_keys = ON;

BEGIN;

ALTER TABLE vehicles ADD COLUMN is_sample INTEGER NOT NULL DEFAULT 1
  CHECK (is_sample IN (0, 1));

ALTER TABLE vehicle_viewing_requests ADD COLUMN user_id TEXT;
ALTER TABLE trade_in_requests ADD COLUMN user_id TEXT;

CREATE TABLE IF NOT EXISTS vehicle_submissions (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  intent TEXT NOT NULL CHECK (intent IN ('sell', 'trade')),
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'contacted', 'accepted', 'declined')),
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  make TEXT NOT NULL CHECK (length(trim(make)) > 0),
  model TEXT NOT NULL CHECK (length(trim(model)) > 0),
  year INTEGER NOT NULL CHECK (year BETWEEN 1886 AND 2100),
  mileage_km INTEGER CHECK (mileage_km IS NULL OR mileage_km >= 0),
  asking_price_ugx INTEGER CHECK (asking_price_ugx IS NULL OR asking_price_ugx >= 0),
  condition_notes TEXT NOT NULL,
  desired_vehicle TEXT,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  whatsapp_phone TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_submission_images (
  id INTEGER PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES vehicle_submissions(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_searches (
  id INTEGER PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  query_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, name)
);

CREATE INDEX IF NOT EXISTS vehicle_submissions_owner_created_idx
  ON vehicle_submissions(owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS vehicle_submissions_status_created_idx
  ON vehicle_submissions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS vehicle_submission_images_submission_idx
  ON vehicle_submission_images(submission_id);
CREATE INDEX IF NOT EXISTS vehicle_viewing_requests_user_created_idx
  ON vehicle_viewing_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS trade_in_requests_user_created_idx
  ON trade_in_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS saved_searches_user_created_idx
  ON saved_searches(user_id, created_at DESC);

INSERT OR IGNORE INTO workflow_statuses (scope, name, slug, sort_order, is_terminal)
VALUES
  ('viewing', 'Requested', 'requested', 1, 0),
  ('viewing', 'Confirmed', 'confirmed', 2, 0),
  ('viewing', 'Completed', 'completed', 3, 1),
  ('viewing', 'Cancelled', 'cancelled', 4, 1);

INSERT OR IGNORE INTO vehicle_availability_statuses (name, slug, is_available, sort_order, is_active)
VALUES
  ('Reserved', 'reserved', 0, 2, 1),
  ('Sold', 'sold', 0, 3, 1);

PRAGMA user_version = 4;

COMMIT;
