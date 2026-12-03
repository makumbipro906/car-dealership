CREATE TABLE IF NOT EXISTS "staff_accounts" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "user_id" TEXT,
    "full_name" TEXT,
    "role" TEXT NOT NULL DEFAULT 'sales',
    "is_active" INTEGER NOT NULL DEFAULT 1,
    "created_by" TEXT,
    "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,

    CONSTRAINT "staff_accounts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "staff_accounts_email_key" ON "staff_accounts"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "staff_accounts_email_lower_idx" ON "staff_accounts"(lower("email"));
