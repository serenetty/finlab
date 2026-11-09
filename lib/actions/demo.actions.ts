'use server';

import { randomUUID } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { redisClient } from '@/redis/redis';
import { createUserSession } from '@/app/(auth)/_lib/utils/session/createUserSession';
import { cleanupExpiredDemos, createDemoBusiness, type CreatedDemoBusiness } from '@/lib/demo/demoBusiness';
import { PROFILES } from '@/lib/simulator/profiles';
import {
  DEMO_RATE_LIMIT_PER_HOUR,
  DEMO_VISITOR_EMAIL_DOMAIN,
  DEMO_VISITOR_PROFILE,
} from '@/constants/demo';

const REQUIRED_ENV = ['DATABASE_URL', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'] as const;

/**
 * Creates a private demo business filled with simulated data, signs the visitor into it
 * and redirects to the dashboard. Returns an error message instead when it can't.
 */
export async function startDemo(): Promise<{ error: string } | void> {
  // The demo writes to the database and stores the session in Redis
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(`Demo unavailable: set ${missing.join(', ')} in .env`);
    return {
      error: process.env.NODE_ENV === 'development'
        ? `The demo needs ${missing.join(', ')} in .env (see .env.example).`
        : 'The demo is not available right now.',
    };
  }

  // Each demo writes hundreds of rows, so limit how often one IP can start one
  try {
    const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const rateKey = `demo-rate:${ip}`;
    const started = await redisClient.incr(rateKey);
    if (started === 1) {
      await redisClient.expire(rateKey, 60 * 60);
    }
    if (started > DEMO_RATE_LIMIT_PER_HOUR) {
      return { error: 'Too many demos were started from your network. Please try again in an hour.' };
    }
  } catch (error) {
    console.error('Demo rate limit check failed (is Redis reachable?):', error);
    return { error: 'Could not start the demo. Please try again.' };
  }

  // Best effort: a cleanup failure shouldn't stop this visitor's demo
  try {
    await cleanupExpiredDemos();
  } catch (error) {
    console.error('Demo cleanup failed:', error);
  }

  const demoId = randomUUID().slice(0, 8);
  let demo: CreatedDemoBusiness;
  try {
    demo = await createDemoBusiness({
      profileId: DEMO_VISITOR_PROFILE,
      email: `visitor-${demoId}@${DEMO_VISITOR_EMAIL_DOMAIN}`,
      // Never shown or used: visitors are signed in directly
      password: randomUUID(),
      businessName: `${PROFILES[DEMO_VISITOR_PROFILE].businessName} (demo ${demoId})`,
    });
  } catch (error) {
    console.error('Failed to create demo business:', error);
    return { error: 'Could not start the demo. Please try again.' };
  }

  try {
    await createUserSession(
      { id: demo.userId, role: demo.roleType, businessId: demo.businessId },
      await cookies()
    );
  } catch (error) {
    console.error('Failed to create the demo session (is Redis reachable?):', error);
    return { error: 'Could not start the demo. Please try again.' };
  }

  // Outside the try: redirect() works by throwing
  redirect('/dashboard');
}
