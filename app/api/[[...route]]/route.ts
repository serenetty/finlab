import { Hono } from 'hono';
import { handle } from 'hono/vercel';
import { HTTPException } from 'hono/http-exception';
import { accountsRouter } from './accounts';
import { categoriesRouter } from './categories';
import { transactionsRouter } from './transactions';
import { summaryRouter } from './summary';
import { currenciesRouter } from './currencies';
import { countriesRouter } from './countries';
import { authRouter } from './auth';
import type { ApiErrorResponse } from '@/types/api/common';

// export const runtime = 'edge';

const app = new Hono().basePath('/api');

app.onError((err, c) => {
  console.error('API Error:', err);

  if (err instanceof HTTPException) {
    return err.getResponse();
  }

  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      // Don't leak internal error details (e.g. Prisma messages) to clients in production
      message: process.env.NODE_ENV === 'production'
        ? 'Internal Server Error'
        : err.message || 'Unknown error occurred',
    },
  };

  return c.json(body, 500);
});

// Route the accounts endpoints
const routes = app
  .route('/accounts', accountsRouter)
  .route('/categories', categoriesRouter)
  .route('/transactions', transactionsRouter)
  .route('/summary', summaryRouter)
  .route('/currencies', currenciesRouter)
  .route('/countries', countriesRouter)
  .route('/auth', authRouter); // Add auth routes

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);    // Add this for update operations
export const DELETE = handle(app); // Add this for delete operations

export type AppType = typeof routes;
