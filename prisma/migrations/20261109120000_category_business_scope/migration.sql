/*
  Restores per-business categories. `businessId` was dropped from `categories`
  in 20250824183853_change_schema, but the API still scopes every category
  query by business.

  Warnings:
  - Existing categories are assigned to the business that owns the earliest
    transaction using them.
  - Categories that no transaction uses cannot be attributed to a business
    and are DELETED.
  - The unique constraint on (name, businessId) fails if a business already
    has two categories with the same name.
*/

-- AlterTable: add as nullable first so existing rows can be backfilled
ALTER TABLE "public"."categories" ADD COLUMN "businessId" TEXT;

-- Backfill from the accounts of the transactions that use each category
UPDATE "public"."categories" AS c
SET "businessId" = owner."businessId"
FROM (
    SELECT DISTINCT ON (t."categoryId") t."categoryId", a."businessId"
    FROM "public"."transactions" AS t
    INNER JOIN "public"."accounts" AS a ON a."id" = t."accountId"
    WHERE t."categoryId" IS NOT NULL
    ORDER BY t."categoryId", t."createdAt"
) AS owner
WHERE c."id" = owner."categoryId";

-- Remove categories that could not be attributed to any business
DELETE FROM "public"."categories" WHERE "businessId" IS NULL;

-- AlterTable
ALTER TABLE "public"."categories" ALTER COLUMN "businessId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "categories_businessId_idx" ON "public"."categories"("businessId");

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_businessId_key" ON "public"."categories"("name", "businessId");

-- AddForeignKey
ALTER TABLE "public"."categories" ADD CONSTRAINT "categories_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "public"."businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
