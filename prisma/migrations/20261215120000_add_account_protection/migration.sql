ALTER TABLE "users" ADD COLUMN "auth_version" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "password_reset_tokens" ADD COLUMN "issued_email" TEXT;

CREATE TABLE "auth_rate_buckets" (
    "key" TEXT NOT NULL,
    "window_id" UUID NOT NULL,
    "admissions" INTEGER NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "auth_rate_buckets_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "auth_rate_buckets_expires_at_idx" ON "auth_rate_buckets"("expires_at");
