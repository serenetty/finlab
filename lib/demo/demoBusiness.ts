import { randomUUID } from 'node:crypto';
import { BusinessIndustry } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { encryptId } from '@/lib/utils';
import { generateSalt, hashPassword } from '@/app/(auth)/_lib/utils/passwordHasher';
import { generate } from '@/lib/simulator/generate';
import { PROFILES, type ProfileId } from '@/lib/simulator/profiles';
import { DEMO_HISTORY_MONTHS, DEMO_VISITOR_EMAIL_DOMAIN } from '@/constants/demo';
import { SESSION_EXPIRATION_SECONDS } from '@/constants/session';

// Simulated bank shared by all demo accounts (no Plaid involved)
const DEMO_BANK = { code: 'DEMO-NORTHWIND', name: 'Northwind Bank' };

const INDUSTRY_BY_PROFILE: Record<ProfileId, BusinessIndustry> = {
  freelancer: BusinessIndustry.TECHNOLOGY,
  student: BusinessIndustry.EDUCATION,
  smallBusiness: BusinessIndustry.TECHNOLOGY,
};

export type CreateDemoBusinessOptions = {
  profileId: ProfileId;
  email: string;
  password: string;
  businessName: string;
  /** Random by default; pass a fixed seed for reproducible data */
  seed?: number;
};

export type CreatedDemoBusiness = {
  userId: string;
  businessId: string;
  roleType: string;
  transactionCount: number;
};

/**
 * Creates a business, its owner, accounts, categories and a simulated transaction history.
 * Requires the reference data from `pnpm db:seed` (USD currency, US country, OWNER role).
 */
export async function createDemoBusiness(options: CreateDemoBusinessOptions): Promise<CreatedDemoBusiness> {
  const [usd, us, owner] = await Promise.all([
    prisma.currency.findUnique({ where: { code: 'USD' } }),
    prisma.country.findUnique({ where: { code: 'US' } }),
    prisma.userRole.findUnique({ where: { roleType: 'OWNER' } }),
  ]);
  if (!usd || !us || !owner) {
    throw new Error('Demo reference data is missing: run `pnpm db:seed` first (it needs the USD currency, the US country and the OWNER role).');
  }

  const profile = PROFILES[options.profileId];
  const data = generate({
    profile,
    seed: options.seed ?? Math.floor(Math.random() * 2 ** 31),
    months: DEMO_HISTORY_MONTHS,
  });

  const salt = generateSalt();
  const hashedPassword = await hashPassword(options.password, salt);

  return prisma.$transaction(async (tx) => {
    const bank = await tx.bank.upsert({
      where: { code: DEMO_BANK.code },
      update: {},
      create: { ...DEMO_BANK, source: 'MANUAL' },
    });

    const address = await tx.address.create({
      data: { street: '100 Market Street', city: 'San Francisco', state: 'CA', postalCode: '94105', countryId: us.id },
    });

    const business = await tx.business.create({
      data: {
        name: options.businessName,
        industry: INDUSTRY_BY_PROFILE[options.profileId],
        currencyId: usd.id,
        addressId: address.id,
      },
    });

    // Placeholder identity data: obviously fake (555 phone number)
    const user = await tx.user.create({
      data: {
        firstName: 'Demo',
        lastName: 'User',
        email: options.email,
        password: hashedPassword,
        salt,
        addressId: address.id,
        phoneNumber: '+14155550123',
        businessId: business.id,
        roleId: owner.id,
        dateOfBirth: new Date('1992-04-12'),
      },
    });

    const accountIds: Record<string, string> = {};
    for (const account of data.accounts) {
      const created = await tx.account.create({
        data: {
          name: account.name,
          currencyId: usd.id,
          source: 'MANUAL',
          accountType: account.type,
          // Must be unique across all businesses, so it can't be derived from the name
          shareableId: encryptId(randomUUID()),
          currentBalance: account.currentBalance,
          availableBalance: account.currentBalance,
          businessId: business.id,
          bankId: bank.id,
        },
      });
      accountIds[account.key] = created.id;
    }

    await tx.category.createMany({
      data: data.categories.map((name) => ({ name, businessId: business.id })),
    });
    const categories = await tx.category.findMany({ where: { businessId: business.id } });
    const categoryIds = Object.fromEntries(categories.map((c) => [c.name, c.id]));

    const { count } = await tx.transaction.createMany({
      data: data.transactions.map((t) => ({
        name: t.name,
        payee: t.payee,
        amount: t.amount,
        date: t.date,
        paymentChannel: t.paymentChannel,
        pending: t.pending,
        accountId: accountIds[t.accountKey],
        categoryId: categoryIds[t.category],
      })),
    });

    return { userId: user.id, businessId: business.id, roleType: owner.roleType, transactionCount: count };
  }, { timeout: 30_000 });
}

/** Deletes a business and everything it owns (accounts cascade to their transactions). */
export async function deleteBusiness(businessId: string) {
  await prisma.$transaction(async (tx) => {
    const business = await tx.business.findUnique({
      where: { id: businessId },
      select: { addressId: true, user: { select: { addressId: true } } },
    });
    if (!business) return;

    await tx.account.deleteMany({ where: { businessId } });
    await tx.category.deleteMany({ where: { businessId } });
    await tx.user.deleteMany({ where: { businessId } });
    await tx.business.delete({ where: { id: businessId } });

    const addressIds = [business.addressId, ...business.user.map((u) => u.addressId)];
    await tx.address.deleteMany({ where: { id: { in: addressIds } } });
  });
}

/**
 * Deletes visitor demos older than the session lifetime. Called whenever a new demo starts,
 * so no cron job is needed.
 */
export async function cleanupExpiredDemos() {
  const cutoff = new Date(Date.now() - SESSION_EXPIRATION_SECONDS * 1000);
  const expired = await prisma.user.findMany({
    where: {
      email: { endsWith: `@${DEMO_VISITOR_EMAIL_DOMAIN}` },
      createdAt: { lt: cutoff },
    },
    select: { businessId: true },
  });

  for (const { businessId } of expired) {
    await deleteBusiness(businessId);
  }
  return expired.length;
}
