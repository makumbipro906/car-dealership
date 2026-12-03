-- SQLite schema for the dealership application.
-- Catalog values are intentionally not seeded: manage them as database rows.
-- The application should update updated_at when it changes a record.

PRAGMA foreign_keys = ON;

BEGIN;

CREATE TABLE IF NOT EXISTS brands (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  banner_url TEXT,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_category_groups (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_categories (
  id INTEGER PRIMARY KEY,
  group_id INTEGER NOT NULL REFERENCES vehicle_category_groups(id) ON DELETE RESTRICT,
  parent_category_id INTEGER REFERENCES vehicle_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  icon TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary_type INTEGER NOT NULL DEFAULT 0 CHECK (is_primary_type IN (0, 1)),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (parent_category_id IS NULL OR parent_category_id <> id)
);

CREATE TABLE IF NOT EXISTS brand_category_assignments (
  brand_id INTEGER NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES vehicle_categories(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (brand_id, category_id)
);

CREATE TABLE IF NOT EXISTS vehicle_fuel_types (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_transmissions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_drivetrains (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_conditions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_locations (
  id INTEGER PRIMARY KEY,
  district TEXT NOT NULL CHECK (length(trim(district)) > 0),
  region TEXT NOT NULL CHECK (length(trim(region)) > 0),
  country_code TEXT NOT NULL DEFAULT 'UG' CHECK (country_code = 'UG'),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (district, region)
);

CREATE TABLE IF NOT EXISTS vehicle_availability_statuses (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  is_available INTEGER NOT NULL DEFAULT 0 CHECK (is_available IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY,
  source_submission_id TEXT UNIQUE REFERENCES vehicle_submissions(id) ON DELETE SET NULL,
  brand_id INTEGER NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  primary_category_id INTEGER NOT NULL REFERENCES vehicle_categories(id) ON DELETE RESTRICT,
  availability_status_id INTEGER NOT NULL REFERENCES vehicle_availability_statuses(id) ON DELETE RESTRICT,
  fuel_type_id INTEGER REFERENCES vehicle_fuel_types(id) ON DELETE RESTRICT,
  transmission_id INTEGER REFERENCES vehicle_transmissions(id) ON DELETE RESTRICT,
  drivetrain_id INTEGER REFERENCES vehicle_drivetrains(id) ON DELETE RESTRICT,
  condition_id INTEGER REFERENCES vehicle_conditions(id) ON DELETE RESTRICT,
  location_id INTEGER REFERENCES vehicle_locations(id) ON DELETE SET NULL,
  slug TEXT UNIQUE,
  model_name TEXT NOT NULL CHECK (length(trim(model_name)) > 0),
  trim TEXT,
  year INTEGER NOT NULL CHECK (year BETWEEN 1886 AND 2100),
  price_ugx INTEGER NOT NULL CHECK (price_ugx >= 0),
  mileage_km INTEGER CHECK (mileage_km IS NULL OR mileage_km >= 0),
  engine_capacity_cc INTEGER CHECK (engine_capacity_cc IS NULL OR engine_capacity_cc > 0),
  seating_capacity INTEGER CHECK (seating_capacity IS NULL OR seating_capacity BETWEEN 1 AND 100),
  exterior_color TEXT,
  description TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
  is_sample INTEGER NOT NULL DEFAULT 1 CHECK (is_sample IN (0, 1)),
  listed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- A vehicle has one primary category and any number of additional categories.
CREATE TABLE IF NOT EXISTS vehicle_category_assignments (
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES vehicle_categories(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (vehicle_id, category_id)
);

CREATE TABLE IF NOT EXISTS vehicle_images (
  id INTEGER PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL CHECK (length(trim(image_url)) > 0),
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_specification_definitions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL UNIQUE,
  unit TEXT,
  value_type TEXT CHECK (value_type IS NULL OR value_type IN ('text', 'integer', 'decimal', 'boolean')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_filterable INTEGER NOT NULL DEFAULT 0 CHECK (is_filterable IN (0, 1)),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_specifications (
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  specification_id INTEGER NOT NULL REFERENCES vehicle_specification_definitions(id) ON DELETE RESTRICT,
  value_text TEXT,
  value_numeric REAL,
  PRIMARY KEY (vehicle_id, specification_id),
  CHECK (value_text IS NOT NULL OR value_numeric IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  email TEXT,
  phone TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (nullif(trim(email), '') IS NOT NULL OR nullif(trim(phone), '') IS NOT NULL)
);

-- Workflow statuses are configurable rows, scoped to the record type.
CREATE TABLE IF NOT EXISTS workflow_statuses (
  id INTEGER PRIMARY KEY,
  scope TEXT NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_terminal INTEGER NOT NULL DEFAULT 0 CHECK (is_terminal IN (0, 1)),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (scope, slug),
  UNIQUE (id, scope)
);

CREATE TABLE IF NOT EXISTS customer_inquiries (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE SET NULL,
  status_id INTEGER NOT NULL,
  status_scope TEXT NOT NULL,
  inquiry_type TEXT,
  message TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (status_id, status_scope) REFERENCES workflow_statuses(id, scope) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS vehicle_viewing_requests (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT,
  status_id INTEGER NOT NULL,
  status_scope TEXT NOT NULL,
  request_type TEXT,
  preferred_at TEXT,
  message TEXT,
  user_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (status_id, status_scope) REFERENCES workflow_statuses(id, scope) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS trade_in_requests (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  status_id INTEGER NOT NULL,
  status_scope TEXT NOT NULL,
  vehicle_make TEXT NOT NULL CHECK (length(trim(vehicle_make)) > 0),
  vehicle_model TEXT NOT NULL CHECK (length(trim(vehicle_model)) > 0),
  vehicle_year INTEGER CHECK (vehicle_year IS NULL OR vehicle_year BETWEEN 1886 AND 2100),
  mileage_km INTEGER CHECK (mileage_km IS NULL OR mileage_km >= 0),
  condition_notes TEXT,
  user_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (status_id, status_scope) REFERENCES workflow_statuses(id, scope) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS vehicle_submissions (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  intent TEXT NOT NULL CHECK (intent IN ('sell', 'trade')),
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'contacted', 'offer_sent', 'seller_accepted',
      'seller_declined', 'listing_in_progress', 'listed', 'declined')),
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) > 0),
  make TEXT NOT NULL CHECK (length(trim(make)) > 0),
  model TEXT NOT NULL CHECK (length(trim(model)) > 0),
  year INTEGER NOT NULL CHECK (year BETWEEN 1886 AND 2100),
  mileage_km INTEGER CHECK (mileage_km IS NULL OR mileage_km >= 0),
  asking_price_ugx INTEGER CHECK (asking_price_ugx IS NULL OR asking_price_ugx >= 0),
  condition_notes TEXT NOT NULL,
  vehicle_details TEXT NOT NULL DEFAULT '{}',
  desired_vehicle TEXT,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  whatsapp_phone TEXT NOT NULL,
  photo_use_consent INTEGER NOT NULL DEFAULT 0 CHECK (photo_use_consent IN (0, 1)),
  assigned_to TEXT,
  offer_price_ugx INTEGER CHECK (offer_price_ugx IS NULL OR offer_price_ugx >= 0),
  internal_notes TEXT NOT NULL DEFAULT '',
  seller_message TEXT NOT NULL DEFAULT '',
  verification_checklist TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_submission_events (
  id INTEGER PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES vehicle_submissions(id) ON DELETE CASCADE,
  actor_email TEXT NOT NULL,
  event_type TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  notes TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS vehicle_submission_events_submission_created_idx
  ON vehicle_submission_events(submission_id, created_at);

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

-- user_id is owned by the authentication layer, which is not part of this schema.
CREATE TABLE IF NOT EXISTS vehicle_favorites (
  user_id TEXT NOT NULL,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, vehicle_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS vehicle_images_one_primary_per_vehicle
  ON vehicle_images(vehicle_id)
  WHERE is_primary = 1;

CREATE UNIQUE INDEX IF NOT EXISTS brands_name_unique_idx
  ON brands(name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS brand_category_assignments_category_idx
  ON brand_category_assignments(category_id, brand_id);
CREATE INDEX IF NOT EXISTS vehicle_category_assignments_category_idx
  ON vehicle_category_assignments(category_id, vehicle_id);
CREATE INDEX IF NOT EXISTS vehicle_images_vehicle_order_idx
  ON vehicle_images(vehicle_id, sort_order);
CREATE INDEX IF NOT EXISTS vehicles_brand_idx ON vehicles(brand_id);
CREATE INDEX IF NOT EXISTS vehicles_primary_category_idx ON vehicles(primary_category_id);
CREATE INDEX IF NOT EXISTS vehicles_price_idx ON vehicles(price_ugx);
CREATE INDEX IF NOT EXISTS vehicles_year_idx ON vehicles(year);
CREATE INDEX IF NOT EXISTS vehicles_location_idx ON vehicles(location_id);
CREATE INDEX IF NOT EXISTS vehicles_condition_idx ON vehicles(condition_id);
CREATE INDEX IF NOT EXISTS vehicles_filter_idx
  ON vehicles(fuel_type_id, transmission_id, drivetrain_id, condition_id);
CREATE INDEX IF NOT EXISTS vehicles_status_published_idx
  ON vehicles(availability_status_id, is_published);
CREATE INDEX IF NOT EXISTS customer_inquiries_status_created_idx
  ON customer_inquiries(status_scope, status_id, created_at);
CREATE INDEX IF NOT EXISTS vehicle_viewing_requests_status_created_idx
  ON vehicle_viewing_requests(status_scope, status_id, created_at);
CREATE INDEX IF NOT EXISTS trade_in_requests_status_created_idx
  ON trade_in_requests(status_scope, status_id, created_at);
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

CREATE TRIGGER IF NOT EXISTS vehicles_primary_category_insert
BEFORE INSERT ON vehicles
WHEN NOT EXISTS (
  SELECT 1
  FROM vehicle_categories
  WHERE id = NEW.primary_category_id AND is_primary_type = 1
)
BEGIN
  SELECT RAISE(ABORT, 'primary_category_id must reference a primary-type category');
END;

CREATE TRIGGER IF NOT EXISTS vehicles_primary_category_update
BEFORE UPDATE OF primary_category_id ON vehicles
WHEN NOT EXISTS (
  SELECT 1
  FROM vehicle_categories
  WHERE id = NEW.primary_category_id AND is_primary_type = 1
)
BEGIN
  SELECT RAISE(ABORT, 'primary_category_id must reference a primary-type category');
END;

CREATE TRIGGER IF NOT EXISTS vehicle_category_assignment_not_primary_insert
BEFORE INSERT ON vehicle_category_assignments
WHEN NEW.category_id = (
  SELECT primary_category_id FROM vehicles WHERE id = NEW.vehicle_id
)
BEGIN
  SELECT RAISE(ABORT, 'the primary category is stored on the vehicle');
END;

CREATE TRIGGER IF NOT EXISTS vehicle_category_assignment_not_primary_update
BEFORE UPDATE OF category_id, vehicle_id ON vehicle_category_assignments
WHEN NEW.category_id = (
  SELECT primary_category_id FROM vehicles WHERE id = NEW.vehicle_id
)
BEGIN
  SELECT RAISE(ABORT, 'the primary category is stored on the vehicle');
END;

CREATE TRIGGER IF NOT EXISTS vehicle_primary_category_not_assigned_as_tag
BEFORE UPDATE OF primary_category_id ON vehicles
WHEN EXISTS (
  SELECT 1
  FROM vehicle_category_assignments
  WHERE vehicle_id = OLD.id AND category_id = NEW.primary_category_id
)
BEGIN
  SELECT RAISE(ABORT, 'remove the category assignment before making it primary');
END;

CREATE VIEW IF NOT EXISTS brand_inventory_counts AS
SELECT
  b.id AS brand_id,
  COUNT(CASE WHEN v.is_published = 1 THEN v.id END) AS published_vehicle_count,
  COUNT(CASE WHEN v.is_published = 1 AND s.is_available = 1 THEN v.id END) AS available_vehicle_count
FROM brands AS b
LEFT JOIN vehicles AS v ON v.brand_id = b.id
LEFT JOIN vehicle_availability_statuses AS s ON s.id = v.availability_status_id
GROUP BY b.id;

CREATE VIEW IF NOT EXISTS category_inventory_counts AS
WITH vehicle_category_map AS (
  SELECT
    id AS vehicle_id,
    primary_category_id AS category_id,
    availability_status_id,
    is_published
  FROM vehicles
  UNION ALL
  SELECT
    v.id AS vehicle_id,
    a.category_id,
    v.availability_status_id,
    v.is_published
  FROM vehicle_category_assignments AS a
  JOIN vehicles AS v ON v.id = a.vehicle_id
)
SELECT
  c.id AS category_id,
  COUNT(DISTINCT CASE WHEN m.is_published = 1 THEN m.vehicle_id END) AS published_vehicle_count,
  COUNT(DISTINCT CASE WHEN m.is_published = 1 AND s.is_available = 1 THEN m.vehicle_id END) AS available_vehicle_count
FROM vehicle_categories AS c
LEFT JOIN vehicle_category_map AS m ON m.category_id = c.id
LEFT JOIN vehicle_availability_statuses AS s ON s.id = m.availability_status_id
GROUP BY c.id;

COMMIT;

PRAGMA user_version = 8;
