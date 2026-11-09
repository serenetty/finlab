'use server';

import { CountryCode, LinkTokenCreateRequest, Products } from 'plaid';
import type { Prisma } from '@prisma/client';
import { plaidClient } from '../plaid';
import { prisma } from '../prisma';
import { revalidatePath } from 'next/cache';
import { AppError } from '../errors/appError';
import { convertAmountToMiliunits, encryptId, parseStringify } from '../utils';
import { getDefaultCurrency } from '@/lib/currency';
import { getCurrentUser } from '@/app/(auth)/_lib/currentUser';
import { ExchangePublicTokenProps } from '@/types/client/entities';

// Server actions can be called by any client with any arguments, so the user always comes
// from the session cookie, never from a parameter.
async function requireSessionUser() {
  const user = await getCurrentUser({ withFullUser: true });
  if (!user) {
    throw new AppError('UNAUTHORIZED', 'You must be signed in', 401);
  }
  return user;
}

// Name of the institution behind a Plaid item, for the Bank row. Optional: falls back
// to a generic name if Plaid doesn't return one.
async function getInstitution(accessToken: string) {
  try {
    const { data: itemData } = await plaidClient.itemGet({ access_token: accessToken });
    const institutionId = itemData.item.institution_id;
    if (!institutionId) return { id: null, name: 'Linked bank' };

    const { data } = await plaidClient.institutionsGetById({
      institution_id: institutionId,
      country_codes: [CountryCode.Us],
    });
    return { id: institutionId, name: data.institution.name };
  } catch (error) {
    console.error('Could not look up the Plaid institution:', error);
    return { id: null, name: 'Linked bank' };
  }
}

// Never throws: the "Connect bank" buttons call this on every dashboard load, and a thrown
// error made React remount them and call it again in an endless loop. Without a token the
// buttons are simply disabled.
export const createLinkToken = async (): Promise<{ linkToken: string | null }> => {
  if (!process.env.PLAID_CLIENT_ID || !process.env.PLAID_SECRET) {
    return { linkToken: null };
  }

  const user = await getCurrentUser({ withFullUser: true });
  if (!user) {
    return { linkToken: null };
  }

  const tokenParams: LinkTokenCreateRequest = {
    user: {
      client_user_id: user.id,
    },
    client_name: `${user.firstName} ${user.lastName}`,
    // Only transactions: 'auth' (account/routing numbers) was needed for Dwolla transfers
    products: ['transactions'] as Products[],
    language: 'en',
    country_codes: ['US'] as CountryCode[],
    client_id: process.env.PLAID_CLIENT_ID as string,
    secret: process.env.PLAID_SECRET as string,
  };

  try {
    const response = await plaidClient.linkTokenCreate(tokenParams);
    return { linkToken: response.data.link_token };
  } catch (error) {
    // One line with Plaid's reason, not the whole HTTP error object
    const details = (error as { response?: { data?: { error_code?: string; error_message?: string } } }).response?.data;
    console.error('Plaid link token request failed:', details?.error_code ?? '', details?.error_message ?? String(error));
    return { linkToken: null };
  }
};

export const exchangePublicToken = async ({ publicToken }: ExchangePublicTokenProps) => {
  // Outside the try so an unauthenticated call reports UNAUTHORIZED, not a generic failure
  const user = await requireSessionUser();

  try {
    // Exchange public token for access token and item ID
    const response = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    if (!response.data.access_token || !response.data.item_id) {
      throw new AppError('EXCHANGE_PUBLIC_TOKEN_FAILED', 'Failed to exchange public token', 500);
    }

    // The access token is a long-lived credential for the user's bank data: never log it
    const accessToken = response.data.access_token;
    const itemId = response.data.item_id;

    // Accounts must reference a real Bank row; one per Plaid item
    const institution = await getInstitution(accessToken);
    const bank = await prisma.bank.upsert({
      where: { plaidId: itemId },
      update: {},
      create: {
        name: institution.name,
        code: `PLAID-${itemId}`,
        source: 'PLAID',
        plaidId: itemId,
        institutionId: institution.id,
        institutionName: institution.name,
      },
    });

    // Get account information from Plaid using the access token
    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    const accountsData = accountsResponse.data.accounts;

    const currencyCodes = [...new Set(accountsData.map(account =>
      account.balances.iso_currency_code || 'USD'
    ))];

    const currencies = await prisma.currency.findMany({
      where: { code: { in: currencyCodes } }
    });

    const defaultCurrency = await getDefaultCurrency();
    const currencyMap = new Map(currencies.map(c => [c.code, c.id]));

    // Typed explicitly so TypeScript rejects fields the Account model doesn't have
    const data: Prisma.AccountCreateManyInput[] = accountsData.map((account) => {
      const currencyCode = account.balances.iso_currency_code || 'USD';
      const currencyId = currencyMap.get(currencyCode) || defaultCurrency?.id;

      if (!currencyId) {
        throw new AppError('CURRENCY_ID_NOT_FOUND', `Currency ID not found for code: ${currencyCode}`, 500);
      }

      return {
        businessId: user.businessId,
        name: account.name,
        officialName: account.official_name || '',
        type: account.type,
        subtype: account.subtype,
        mask: account.mask,
        source: 'PLAID',
        plaidId: account.account_id,
        // Whole currency units, like the rest of the app's balances
        currentBalance: Math.round(account.balances.current ?? 0),
        availableBalance: Math.round(account.balances.available ?? account.balances.current ?? 0),
        shareableId: encryptId(account.account_id),
        bankId: bank.id,
        currencyId,
      };
    });

    const result = await prisma.account.createMany({
      data: data,
      skipDuplicates: true,
    });

    if (!result) {
	  throw new AppError('CREATE_ACCOUNT_FAILED', 'Failed to create accounts', 500);
    }

    // Scoped to this business: createMany skips accounts that already exist, and a Plaid
    // account linked by another business must not receive this user's transactions
    const createdAccounts = await prisma.account.findMany({
      where: {
        businessId: user.businessId,
        plaidId: { in: accountsData.map(a => a.account_id) },
      }
    });

    // Fetch transactions for the last 30 days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const endDate = new Date();

    const transactionsResponse = await plaidClient.transactionsGet({
      access_token: accessToken,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
    });

    const transactions = transactionsResponse.data.transactions;

    // Map Plaid account ids to our account ids, so each transaction gets a valid accountId
    const plaidToDbIdMap: Record<string, string> = {};
    for (const account of createdAccounts) {
      if (account.plaidId) {
        plaidToDbIdMap[account.plaidId] = account.id;
      }
    }

    // Create categories from Plaid transactions and get category mapping
    const categoryMap: Record<string, string> = {};
    const uniqueCategories = new Set<string>();

    transactions.forEach(tx => {
      if (tx.personal_finance_category?.primary) {
        uniqueCategories.add(tx.personal_finance_category.primary);
      }
    });

    // Find or create each category within this user's business
    for (const categoryName of uniqueCategories) {
      const category = await prisma.category.upsert({
        where: {
          name_businessId: { name: categoryName, businessId: user.businessId },
        },
        update: {},
        create: { name: categoryName, businessId: user.businessId },
      });
      categoryMap[categoryName] = category.id;
    }

    // Prepare all transactions for insertion
    const transactionsToInsert = transactions
      // Skip transactions whose account was not saved
      .filter((tx) => plaidToDbIdMap[tx.account_id])
      .map((tx) => ({
        accountId: plaidToDbIdMap[tx.account_id],
        name: tx.name,
        // The app stores milliunits with expenses negative. Plaid uses positive for money
        // leaving the account, so flip the sign.
        amount: convertAmountToMiliunits(-tx.amount),
        payee: tx.merchant_name || tx.name, // Add required payee field
        date: new Date(tx.date), // Add required date field
        paymentChannel: tx.payment_channel || 'online',
        pending: tx.pending,
        image: tx.logo_url,
        categoryId: tx.personal_finance_category?.primary ? categoryMap[tx.personal_finance_category.primary] : null,
      }));

    // Insert all transactions
    const transactionCreateResult = await prisma.transaction.createMany({
      data: transactionsToInsert,
      skipDuplicates: true,
    });

    if (!transactionCreateResult) {
      throw new AppError('CREATE_TRANSACTION_FAILED', 'Failed to create transactions', 500);
    }

    // Revalidate the path
    revalidatePath('/dashboard');

    return parseStringify({
      publicTokenExchange: 'complete',
      accountsLinked: createdAccounts.length,
    });
  } catch (error) {
    console.error('An error occurred while exchanging token:', error);
    throw new AppError('EXCHANGE_PUBLIC_TOKEN_FAILED', 'Failed to exchange public token', 500);
  }
};
