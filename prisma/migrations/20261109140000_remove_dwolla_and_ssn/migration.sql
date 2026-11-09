/*
  Removes Dwolla and the Social Security numbers collected only for it.

  Warnings:
  - Permanently deletes every stored SSN (`users.ssn`). That is the intent: the app no
    longer needs them, and keeping them is a liability.
  - Deletes the Dwolla customer and funding-source references. Customers in Dwolla
    itself are not deactivated; do that from the Dwolla dashboard if any were real.

  Generated with `prisma migrate diff`.
*/

-- AlterTable
ALTER TABLE "public"."accounts" DROP COLUMN "fundingSourceUrl";

-- AlterTable
ALTER TABLE "public"."users" DROP COLUMN "dwollaCustomerId",
DROP COLUMN "dwollaCustomerUrl",
DROP COLUMN "ssn";
