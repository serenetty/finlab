import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// When this file exists, the Prisma CLI no longer loads `.env` on its own, so load it here.
// There is no `.env` in CI or on Vercel: variables come from the environment there.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

// Replaces the `prisma` key in package.json, which is deprecated and removed in Prisma 7.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
});
