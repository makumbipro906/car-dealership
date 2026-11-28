-- Add typed listing details and Uganda district filters to the v1 catalogue.
PRAGMA foreign_keys = ON;

BEGIN;

CREATE TABLE IF NOT EXISTS vehicle_locations (
  id INTEGER PRIMARY KEY,
  district TEXT NOT NULL CHECK (length(trim(district)) > 0),
  region TEXT NOT NULL CHECK (length(trim(region)) > 0),
  country_code TEXT NOT NULL DEFAULT 'UG' CHECK (country_code = 'UG'),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (district, region)
);

ALTER TABLE vehicles ADD COLUMN location_id INTEGER REFERENCES vehicle_locations(id) ON DELETE SET NULL;
ALTER TABLE vehicles ADD COLUMN engine_capacity_cc INTEGER CHECK (engine_capacity_cc IS NULL OR engine_capacity_cc > 0);
ALTER TABLE vehicles ADD COLUMN seating_capacity INTEGER CHECK (seating_capacity IS NULL OR seating_capacity BETWEEN 1 AND 100);
ALTER TABLE vehicles ADD COLUMN exterior_color TEXT;

CREATE INDEX IF NOT EXISTS vehicles_location_idx ON vehicles(location_id);
CREATE INDEX IF NOT EXISTS vehicles_condition_idx ON vehicles(condition_id);

INSERT OR IGNORE INTO vehicle_conditions (id, name, slug, sort_order, is_active)
VALUES
  (1, 'New', 'new', 1, 1),
  (2, 'Foreign used', 'foreign-used', 2, 1),
  (3, 'Locally used', 'locally-used', 3, 1);

INSERT OR IGNORE INTO vehicle_fuel_types (id, name, slug, sort_order, is_active)
VALUES
  (3, 'Hybrid', 'hybrid', 3, 1),
  (4, 'Electric', 'electric', 4, 1);

INSERT OR IGNORE INTO vehicle_transmissions (id, name, slug, sort_order, is_active)
VALUES (2, 'Manual', 'manual', 2, 1);

INSERT OR IGNORE INTO vehicle_locations (id, district, region, country_code)
VALUES
  (1, 'Kampala', 'Central', 'UG'),
  (2, 'Wakiso', 'Central', 'UG'),
  (3, 'Mukono', 'Central', 'UG'),
  (4, 'Entebbe', 'Central', 'UG'),
  (5, 'Jinja', 'Eastern', 'UG'),
  (6, 'Mbarara', 'Western', 'UG'),
  (7, 'Gulu', 'Northern', 'UG'),
  (8, 'Mbale', 'Eastern', 'UG');

UPDATE vehicles
SET condition_id = COALESCE(condition_id, 2),
    location_id = CASE id
      WHEN 1 THEN 1
      WHEN 2 THEN 1
      WHEN 3 THEN 2
      WHEN 4 THEN 4
      ELSE location_id
    END,
    engine_capacity_cc = CASE id
      WHEN 1 THEN 2800
      WHEN 2 THEN 3000
      WHEN 3 THEN 2000
      WHEN 4 THEN 2000
      ELSE engine_capacity_cc
    END,
    seating_capacity = CASE id
      WHEN 1 THEN 7
      WHEN 2 THEN 5
      WHEN 3 THEN 5
      WHEN 4 THEN 5
      ELSE seating_capacity
    END,
    description = CASE id
      WHEN 1 THEN 'Demo listing. Confirm service history, import documents and exact specification with the seller.'
      WHEN 2 THEN 'Demo listing. Confirm service history, import documents and exact specification with the seller.'
      WHEN 3 THEN 'Demo listing. Confirm service history, import documents and exact specification with the seller.'
      WHEN 4 THEN 'Demo listing. Confirm service history, import documents and exact specification with the seller.'
      ELSE description
    END,
    exterior_color = CASE id
      WHEN 1 THEN 'Pearl white'
      WHEN 2 THEN 'Black'
      WHEN 3 THEN 'Silver'
      WHEN 4 THEN 'White'
      ELSE exterior_color
    END;

UPDATE vehicle_specification_definitions
SET value_type = CASE
  WHEN value_type IS NULL OR lower(value_type) IN ('text', 'integer', 'decimal', 'boolean') THEN lower(value_type)
  WHEN lower(value_type) IN ('number', 'numeric', 'float', 'real') THEN 'decimal'
  ELSE 'text'
END;

PRAGMA user_version = 2;
COMMIT;
