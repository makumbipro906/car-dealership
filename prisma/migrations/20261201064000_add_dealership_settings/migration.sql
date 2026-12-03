CREATE TABLE IF NOT EXISTS "dealership_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "settings_json" TEXT NOT NULL,
    "updated_by" TEXT NOT NULL,
    "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "dealership_settings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "dealership_settings_singleton_check" CHECK ("id" = 1)
);
