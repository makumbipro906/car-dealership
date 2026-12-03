BEGIN;

ALTER TABLE vehicle_submissions
  ADD COLUMN vehicle_details TEXT NOT NULL DEFAULT '{}';

PRAGMA user_version = 8;

COMMIT;
