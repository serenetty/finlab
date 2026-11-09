import { prisma } from '@/lib/prisma';

// These used to live in prisma/seed.ts. Importing that file runs the whole seed (and can
// disconnect Prisma or exit the process), so app code must import them from here instead.

export async function getCurrencyByCode(code: string) {
  return await prisma.currency.findUnique({
    where: { code },
  });
}

// Default currency (USD)
export async function getDefaultCurrency() {
  return await getCurrencyByCode('USD');
}
