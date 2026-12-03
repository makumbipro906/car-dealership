ALTER TABLE "vehicle_submissions"
  ADD COLUMN "photo_use_consent" BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN "assigned_to" TEXT,
  ADD COLUMN "offer_price_ugx" INTEGER,
  ADD COLUMN "internal_notes" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "seller_message" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "verification_checklist" JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE "vehicle_submissions"
SET "status" = 'seller_accepted'
WHERE "status" = 'accepted';

ALTER TABLE "vehicle_submissions"
  DROP CONSTRAINT IF EXISTS "vehicle_submissions_status_check";

ALTER TABLE "vehicle_submissions"
  ADD CONSTRAINT "vehicle_submissions_status_check"
  CHECK ("status" IN (
    'pending_review',
    'contacted',
    'offer_sent',
    'seller_accepted',
    'seller_declined',
    'listing_in_progress',
    'listed',
    'declined'
  ));

ALTER TABLE "vehicles"
  ADD COLUMN "source_submission_id" TEXT UNIQUE
  REFERENCES "vehicle_submissions"("id") ON DELETE SET NULL;

CREATE TABLE "vehicle_submission_events" (
  "id" BIGSERIAL NOT NULL,
  "submission_id" TEXT NOT NULL,
  "actor_email" TEXT NOT NULL,
  "event_type" TEXT NOT NULL,
  "from_status" TEXT,
  "to_status" TEXT,
  "notes" TEXT,
  "metadata" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
  CONSTRAINT "vehicle_submission_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "vehicle_submission_events_submission_id_fkey"
    FOREIGN KEY ("submission_id") REFERENCES "vehicle_submissions"("id") ON DELETE CASCADE
);

CREATE INDEX "vehicle_submission_events_submission_created_idx"
  ON "vehicle_submission_events"("submission_id", "created_at");

REVOKE ALL PRIVILEGES ON TABLE "vehicle_submission_events" FROM PUBLIC, anon, authenticated;
ALTER TABLE "vehicle_submission_events" ENABLE ROW LEVEL SECURITY;
