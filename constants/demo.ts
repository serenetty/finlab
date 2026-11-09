import type { ProfileId } from '@/lib/simulator/profiles';

// Each "Try the demo" click creates a private demo business for that visitor. Visitor
// users get emails on this reserved domain (.local never routes), which is how the
// cleanup finds them.
export const DEMO_VISITOR_EMAIL_DOMAIN = 'visitors.demo.finlab.local';

// Fixed login created by `pnpm db:seed:demo`, for local development and screenshots.
// It is not on the visitor domain, so the cleanup never deletes it.
export const DEMO_LOGIN_EMAIL = 'demo@finlab.local';
export const DEMO_LOGIN_PASSWORD = 'finlab-demo';

// Spending profile used for visitor demos
export const DEMO_VISITOR_PROFILE: ProfileId = 'freelancer';

// Months of transaction history to generate
export const DEMO_HISTORY_MONTHS = 12;

// Maximum demos one IP address can start per hour, so the button can't flood the database
export const DEMO_RATE_LIMIT_PER_HOUR = 5;
