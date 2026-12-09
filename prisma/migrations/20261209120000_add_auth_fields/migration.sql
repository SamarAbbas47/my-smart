-- AddAuthFields: credentials for Auth.js (rules.md F1/F3)
-- Applied directly via pg pooler 2026-12-09 (DIRECT_URL was unreachable, see status.md blocker).

ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "email" TEXT;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "password_hash" TEXT;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "email_verified_at" TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_email_key') THEN
    ALTER TABLE "profiles" ADD CONSTRAINT "profiles_email_key" UNIQUE ("email");
  END IF;
END
$$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_verification_tokens" (
    "token" TEXT NOT NULL,
    "profile_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "created_at" TIMESTAMPTZ DEFAULT now(),

    CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("token")
);

-- AddForeignKey
ALTER TABLE "email_verification_tokens" ADD CONSTRAINT "email_verification_tokens_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;