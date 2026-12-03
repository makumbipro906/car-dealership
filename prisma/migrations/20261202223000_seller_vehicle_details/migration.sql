ALTER TABLE "vehicle_submissions"
ADD COLUMN "vehicle_details" JSONB NOT NULL DEFAULT '{}'::jsonb;
