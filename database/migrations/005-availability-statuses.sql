PRAGMA foreign_keys = ON;

BEGIN;

INSERT OR IGNORE INTO vehicle_availability_statuses (name, slug, is_available, sort_order, is_active)
VALUES
  ('Reserved', 'reserved', 0, 2, 1),
  ('Sold', 'sold', 0, 3, 1);

PRAGMA user_version = 5;

COMMIT;
