-- HR internship records -- external university candidates, tracked for
-- documentation and public reference-number verification. No FK to
-- auth.users/profiles: an intern may never hold a platform account.
-- `signature` is a tamper-evidence HMAC (see InternsService), not an
-- encrypted column -- the sensitive thing here is integrity, not secrecy.

CREATE TYPE "InternStatus" AS ENUM ('offered', 'accepted', 'active', 'completed', 'withdrawn');

CREATE TABLE "interns" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reference_number" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT,
    "position" TEXT NOT NULL,
    "university" TEXT,
    "location" TEXT,
    "supervisor_name" TEXT,
    "offer_date" DATE,
    "start_date" DATE,
    "end_date" DATE,
    "status" "InternStatus" NOT NULL DEFAULT 'offered',
    "status_note" TEXT,
    "signature" TEXT NOT NULL,
    "signature_version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "interns_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "interns_reference_number_key" ON "interns"("reference_number");
