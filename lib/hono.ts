import { hc } from 'hono/client';
import { AppType } from '@/app/api/[[...route]]/route';

// The API is served by this same Next.js app, so in the browser the current origin is
// always correct (including Vercel preview URLs). NEXT_PUBLIC_APP_URL is only the
// fallback outside the browser.
const baseUrl =
  typeof window !== 'undefined'
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export const client = hc<AppType>(baseUrl);
