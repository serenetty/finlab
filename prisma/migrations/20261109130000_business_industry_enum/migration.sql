/*
  Brings the BusinessIndustry enum in line with schema.prisma. The migrations had added
  INDIVIDUAL but never CONSTRUCTION, so onboarding a construction business failed on any
  database built from these migrations.

  - Adds CONSTRUCTION.
  - Removes INDIVIDUAL; businesses that used it are moved to OTHER first.

  Generated with `prisma migrate diff`, plus the UPDATE below.
*/

-- Move rows off the value being removed, so the type cast below can't fail
UPDATE "public"."businesses" SET "industry" = 'OTHER' WHERE "industry" = 'INDIVIDUAL';

-- AlterEnum
BEGIN;
CREATE TYPE "public"."BusinessIndustry_new" AS ENUM ('TECHNOLOGY', 'FINANCE', 'HEALTHCARE', 'RETAIL', 'MANUFACTURING', 'EDUCATION', 'HOSPITALITY', 'CONSTRUCTION', 'REAL_ESTATE', 'TRANSPORTATION', 'OTHER');
ALTER TABLE "public"."businesses" ALTER COLUMN "industry" TYPE "public"."BusinessIndustry_new" USING ("industry"::text::"public"."BusinessIndustry_new");
ALTER TYPE "public"."BusinessIndustry" RENAME TO "BusinessIndustry_old";
ALTER TYPE "public"."BusinessIndustry_new" RENAME TO "BusinessIndustry";
DROP TYPE "public"."BusinessIndustry_old";
COMMIT;
