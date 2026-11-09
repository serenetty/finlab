import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';

import z from 'zod';
import { zValidator } from '@hono/zod-validator';

import { prisma } from '@/lib/prisma';
// Middleware
import { withSession } from '@/lib/middleware';
// Utils
import { parseStringify } from '@/lib/utils';
// Schema types
import { CreateTransactionSchema, UpdateTransactionSchema } from '@/types/schemas/transaction-schema';
import { subDays, parse } from 'date-fns';
// Api types
import {
  BulkDeleteTransactionsResponse,
  CreateTransactionResponse,
  DeleteTransactionResponse,
  GetTransactionsResponse,
  UpdateTransactionResponse
} from '@/types/api/transactions';
import { GetApiVariables } from '@/types/api/common';

// Rejects the request (403) unless every given account and category belongs to the business.
// Without this, a client could attach transactions to another business's account or category.
async function assertOwnedByBusiness(
  businessId: string,
  {
    accountIds = [],
    categoryIds = [],
  }: { accountIds?: (string | undefined)[]; categoryIds?: (string | undefined)[] }
) {
  const uniqueAccountIds = [...new Set(accountIds.filter((id): id is string => !!id))];
  const uniqueCategoryIds = [...new Set(categoryIds.filter((id): id is string => !!id))];

  const [accountCount, categoryCount] = await Promise.all([
    uniqueAccountIds.length > 0
      ? prisma.account.count({ where: { id: { in: uniqueAccountIds }, businessId } })
      : 0,
    uniqueCategoryIds.length > 0
      ? prisma.category.count({ where: { id: { in: uniqueCategoryIds }, businessId } })
      : 0,
  ]);

  if (accountCount !== uniqueAccountIds.length) {
    throw new HTTPException(403, { message: 'Account does not belong to this business' });
  }
  if (categoryCount !== uniqueCategoryIds.length) {
    throw new HTTPException(403, { message: 'Category does not belong to this business' });
  }
}

// Main transactions router
export const transactionsRouter = new Hono<{
  Variables: GetApiVariables;
}>()
  // GET /transactions
  .get('/',
    withSession,
    zValidator('query', z.object({
      from: z.string().optional(),
      to: z.string().optional(),
      accountId: z.string().cuid().optional(),
    })),
    async (c) => {
      const businessId: string = c.get('businessId') as string;

      if (!businessId) {
        return c.json({ error: 'Unauthorized'}, 401);
      }

      const { from, to, accountId } = c.req.valid('query');

      const defaultTo = new Date();
      const defaultFrom = subDays(defaultTo, 30);

      const startDate = from
        ? parse(from, 'yyyy-MM-dd', new Date())
        : defaultFrom;

      const endDate = to
        ? parse(to, 'yyyy-MM-dd', new Date())
        : defaultTo;

      const data = await prisma.transaction.findMany({
        where: {
          date: {
            gte: startDate,
            lte: endDate
          },
          // ALWAYS filter by business - this was missing!
          account: {
            businessId: businessId,
            // Only add accountId filter if provided
            ...(accountId && { id: accountId })
          }
        },
        orderBy: { date: 'desc' },
        select: {
          id: true,
          date: true,
          name: true,
          payee: true,
          amount: true,
          notes: true,
          account: {
            select: {
              id: true,
              name: true,
            }
          },
          category: {
            select: {
              id: true,
              name: true,
            }
          }
        }
      });

      const response: GetTransactionsResponse = {
        success: true,
        data: parseStringify(data),
      };
      return c.json<GetTransactionsResponse>(response, 200);
    })

  // GET /transactions/:id
  .get('/:id',
    withSession,
    zValidator('param', z.object({
      id: z.string()
    })),
    async (c) => {
      const businessId: string = c.get('businessId') as string;
      const { id } = c.req.valid('param');

      if (!businessId) {
        return c.json({ error: 'Unauthorized'}, 401);
      }

      const transaction = await prisma.transaction.findFirst({
        where: {
          id: id,
          account: {
            businessId: businessId
          }
        },
        select: {
          id: true,
          date: true,
          name: true,
          payee: true,
          amount: true,
          notes: true,
		  paymentChannel: true,
          account: {
            select: {
              id: true,
            }
          },
          category: {
            select: {
              id: true,
            }
          }
        }
      });

      if (!transaction) {
        throw c.json({ error: 'Transaction not found' }, 404);
      }

      return c.json({
        success: true,
        data: transaction
      }, 200);
    })

  // POST /transactions
  .post('/',
    withSession,
    zValidator('json', CreateTransactionSchema ), async (c) => {
      const businessId: string = c.get('businessId') as string;

      if (!businessId) {
		  return c.json({ error: 'Unauthorized'}, 401);
      }

      const body = c.req.valid('json');

      await assertOwnedByBusiness(businessId, {
        accountIds: [body.accountId],
        categoryIds: [body.categoryId],
      });

      const transaction = await prisma.transaction.create({
        data: {
          ...body,
        }
	  });

	  const response: CreateTransactionResponse = {
        success: true,
        data: transaction,
        message: 'Transaction created successfully'
		  };

      return c.json<CreateTransactionResponse>(response, 201);

    })

  // PATCH /transactions/:id
  .patch('/:id', withSession,
    zValidator('param', z.object({
      id: z.string().optional()
    })),
    zValidator('json', UpdateTransactionSchema),
    async (c) => {
      const businessId: string = c.get('businessId') as string;

      const { id } = c.req.valid('param');
	  const body = c.req.valid('json');

	  if (!id) {
        return c.json({ error: 'Missing id'}, 400);
	  }

      if (!businessId) {
        return c.json({ error: 'Unauthorized'}, 401);
      }

      // Verify transaction account belongs to user's business
      const existingTransaction = await prisma.transaction.findFirst({
        where: {
          id: id,
          account: {
            businessId: businessId
		  },
        },
      });

      if (!existingTransaction) {
        return c.json({ error: "Transaction doesn't exist"}, 404);
      }

      // The update may move the transaction to another account or category
      await assertOwnedByBusiness(businessId, {
        accountIds: [body.accountId],
        categoryIds: [body.categoryId],
      });

      const updatedTransaction = await prisma.transaction.update({
        where: {
          id: id,
          account: {
            businessId: businessId
		  }
        },
        data: body,
      });

      const response: UpdateTransactionResponse = {
        success: true,
        data: parseStringify(updatedTransaction),
        message: 'Transaction updated successfully'
      };

      return c.json<UpdateTransactionResponse>(response, 200);
    })

  // POST /transactions/bulk-create
// POST /transactions/bulk-create
  .post('/bulk-create',
    withSession,
    zValidator('json',
      z.array(CreateTransactionSchema)
    ),
    async (c) => {
      const businessId: string = c.get('businessId') as string;
      const transactionsData = c.req.valid('json');

      if (!businessId) {
        console.log('ERROR: No business ID provided');
        return c.json({ error: 'Unauthorized'}, 401);
      }

      try {
        // Accounts are checked inside the transaction below; categories are checked here
        await assertOwnedByBusiness(businessId, {
          categoryIds: transactionsData.map(t => t.categoryId),
        });

        const result = await prisma.$transaction(async (tx) => {
        // First, verify all accounts belong to the business
          const accountIds = [...new Set(transactionsData.map(t => t.accountId))];

          const validAccounts = await tx.account.findMany({
            where: {
              id: { in: accountIds },
              businessId
            },
            select: { id: true }
          });

          const validAccountIds = new Set(validAccounts.map(a => a.id));

          // Check if all provided accounts are valid
          const invalidAccountIds = accountIds.filter(id => !validAccountIds.has(id));
          if (invalidAccountIds.length > 0) {
            console.log('ERROR: Invalid account IDs:', invalidAccountIds);
            throw new HTTPException(403, {
              message: `Invalid account IDs: ${invalidAccountIds.join(', ')}`
            });
          }

		   // Add slight delays to ensure unique createdAt timestamps
          const dataWithUniqueTimestamps = transactionsData.map((transaction, index) => ({
            ...transaction,
            // Add microseconds to ensure uniqueness
            createdAt: new Date(Date.now() + index),
            updatedAt: new Date(Date.now() + index)
          }));

          const createdTransactions = await tx.transaction.createMany({
            data: dataWithUniqueTimestamps,
            skipDuplicates: false
          });

          return createdTransactions;
        });

        const response = {
          success: true,
          message: `${result.count} transaction${result.count === 1 ? '' : 's'} created successfully`,
          data: {
            createdCount: result.count
          }
        };

        return c.json(response, 201);

      } catch (error) {
        if (error instanceof HTTPException) {
          console.log('HTTPException thrown, re-throwing');
          throw error;
        }

        console.error('Bulk create transactions error:', error);

        return c.json({
          success: false,
          error: 'Failed to create transactions',
        }, 500);
      }
    }
  )

  // DELETE /transactions/bulk-delete
  .delete('/bulk-delete',
    withSession,
    zValidator('json', z.object({
      transactionIds: z.array(z.string()).min(1, 'At least one transaction ID is required')
    })),
    async (c) => {
      const businessId: string = c.get('businessId') as string;
      const { transactionIds } = c.req.valid('json');

      if (!businessId) {
        return c.json({ error: 'Unauthorized'}, 401);
      }

      const result = await prisma.$transaction(async (tx) => {
      // Verify all transactions belong to the business
        const transactionsToDelete = await tx.transaction.findMany({
          where: {
            id: { in: transactionIds },
            account: { businessId }
          },
          select: { id: true }
        });

        if (transactionsToDelete.length !== transactionIds.length) {
          throw new HTTPException(403, {
            message: 'Some transactions do not belong to your business or do not exist'
          });
        }

        // Delete the transactions using the verified IDs
        const deletedTransactions = await tx.transaction.deleteMany({
          where: {
            id: { in: transactionsToDelete.map(t => t.id) }, // Use verified IDs
            account: { businessId }
          }
        });

        return {
          count: deletedTransactions.count,
          deletedTransactionIds: transactionsToDelete.map(t => t.id)
        };
      });

      const response: BulkDeleteTransactionsResponse = {
        success: true,
        message: `${result.count} transaction${result.count === 1 ? '' : 's'} deleted successfully`,
        data: {
          deletedCount: result.count,
          deletedTransactionsIds: result.deletedTransactionIds
        }
      };

      return c.json<BulkDeleteTransactionsResponse>(response, 200);
    })

  // DELETE /categories/:id
  .delete('/:id', withSession,
    zValidator(
      'param',
      z.object({
        id: z.string().optional()
      })
    ),
    async (c) => {
      const businessId: string = c.get('businessId') as string;
      const { id } = c.req.valid('param');

	 if (!id) {
        return c.json({ error: 'Missing id'}, 400);
	  }

      if (!businessId) {
        return c.json({ error: 'Unauthorized'}, 401);
      }

      // Verify transaction belongs to user's business
	  const existingTransaction = await prisma.transaction.findFirst({
        where: {
          id: id,
          account: {
            businessId
          }
        }
	  });

      if (!existingTransaction) {
        return c.json({ error: "Transaction doesn't exist"}, 404);
      }

      const transactionDeleted = await prisma.transaction.delete({
        where: {
          id,
		  account: {
            businessId
		  }
		 },
      });

      const response: DeleteTransactionResponse = {
        success: true,
        message: `Transaction with id ${transactionDeleted.id} deleted successfully`,
        data: {
          id: transactionDeleted.id
        }
      };

      return c.json<DeleteTransactionResponse>(response, 200);
    });
