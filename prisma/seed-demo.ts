// Creates (or recreates) a fixed demo login filled with simulated data.
//
//   pnpm db:seed:demo                  freelancer profile
//   pnpm db:seed:demo smallBusiness    or: freelancer | student | smallBusiness
//
// Needs the reference data from `pnpm db:seed`. Safe to run repeatedly: the previous demo
// login and all of its data are deleted first.
import { existsSync } from 'node:fs';

// Runs outside the Prisma CLI, so load .env before Prisma is imported
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

async function main() {
  const { prisma } = await import('@/lib/prisma');
  const { createDemoBusiness, deleteBusiness } = await import('@/lib/demo/demoBusiness');
  const { PROFILES } = await import('@/lib/simulator/profiles');
  const { DEMO_LOGIN_EMAIL, DEMO_LOGIN_PASSWORD } = await import('@/constants/demo');

  const profileId = (process.argv[2] ?? 'freelancer') as keyof typeof PROFILES;
  const profile = PROFILES[profileId];
  if (!profile) {
    throw new Error(`Unknown profile "${profileId}". Use one of: ${Object.keys(PROFILES).join(', ')}`);
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: DEMO_LOGIN_EMAIL } });
    if (existing) {
      console.log('Removing the previous demo login and its data...');
      await deleteBusiness(existing.businessId);
    }

    const demo = await createDemoBusiness({
      profileId,
      email: DEMO_LOGIN_EMAIL,
      password: DEMO_LOGIN_PASSWORD,
      businessName: profile.businessName,
      // Fixed seed: the same data on every run (dates still move with today)
      seed: 42,
    });

    console.log(`Created "${profile.businessName}" (${profile.label}) with ${demo.transactionCount} transactions.`);
    console.log(`Sign in with ${DEMO_LOGIN_EMAIL} / ${DEMO_LOGIN_PASSWORD}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
