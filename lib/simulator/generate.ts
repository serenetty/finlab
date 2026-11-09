import {
  addDays,
  addMinutes,
  getDaysInMonth,
  isSameMonth,
  isWeekend,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from 'date-fns';
import { convertAmountToMiliunits } from '@/lib/utils';
import { createRng, type Rng } from './rng';
import type { AccountTypeValue, Profile } from './profiles';

export type GeneratedTransaction = {
  accountKey: string;
  name: string;
  payee: string;
  category: string;
  /** Milliunits, like every amount the app stores: income positive, expenses negative */
  amount: number;
  date: Date;
  paymentChannel: string;
  pending: boolean;
};

export type GeneratedAccount = {
  key: string;
  name: string;
  type: AccountTypeValue;
  /** Opening balance plus the generated history, in whole currency units */
  currentBalance: number;
};

export type GeneratedData = {
  accounts: GeneratedAccount[];
  categories: string[];
  transactions: GeneratedTransaction[];
};

export type GenerateOptions = {
  profile: Profile;
  seed: number;
  /** Months of history to generate, ending today */
  months?: number;
  /** "Now" for the history; pass a fixed date for reproducible output */
  today?: Date;
};

type Draft = Omit<GeneratedTransaction, 'pending'>;

const roundToCents = (value: number) => Math.round(value * 100) / 100;

const pickAmount = (rng: Rng, amount: number | readonly [number, number]) =>
  typeof amount === 'number' ? amount : roundToCents(rng.float(amount[0], amount[1]));

const atTime = (day: Date, hours: number, minutes: number) => {
  const date = new Date(day);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

/**
 * Generates a deterministic transaction history for a profile. The same seed and `today`
 * always give the same result.
 */
export function generate({ profile, seed, months = 12, today = new Date() }: GenerateOptions): GeneratedData {
  const rng = createRng(seed);
  const start = startOfDay(subMonths(today, months));
  const pendingAfter = subDays(today, 2);

  const drafts: Draft[] = [];
  // The database enforces uniqueness on (name, date, accountId, amount)
  const usedKeys = new Set<string>();

  const add = (draft: Draft) => {
    let date = draft.date;
    const keyFor = (d: Date) => `${draft.accountKey}|${draft.name}|${draft.amount}|${d.getTime()}`;
    while (usedKeys.has(keyFor(date))) {
      date = addMinutes(date, 1);
    }
    if (date < start || date > today) return;
    usedKeys.add(keyFor(date));
    drafts.push({ ...draft, date });
  };

  // Day by day: recurring and frequent rules, in a fixed order so the output is reproducible
  for (let day = start; day <= today; day = addDays(day, 1)) {
    for (const rule of profile.rules) {
      if (rule.kind === 'recurring') {
        const dueDay = Math.min(rule.dayOfMonth, getDaysInMonth(day));
        if (day.getDate() !== dueDay) continue;

        const priceChanged =
          rule.priceChange && day >= startOfMonth(subMonths(today, rule.priceChange.monthsAgo));
        const amount = priceChanged && rule.priceChange
          ? rule.priceChange.amount
          : pickAmount(rng, rule.amount);

        add({
          accountKey: rule.account,
          name: rule.name,
          payee: rule.payee,
          category: rule.category,
          amount: convertAmountToMiliunits(amount),
          date: atTime(day, 9, rng.int(0, 59)),
          paymentChannel: rule.channel,
        });
      }

      if (rule.kind === 'frequent') {
        if (rule.weekdaysOnly && isWeekend(day)) continue;

        const daysPerWeek = rule.weekdaysOnly ? 5 : 7;
        let expected = rng.float(rule.perWeek[0], rule.perWeek[1]) / daysPerWeek;
        if (rule.decemberBoost && day.getMonth() === 11) {
          expected *= rule.decemberBoost;
        }
        // Whole part always happens; the fraction is a probability of one more
        const count = Math.floor(expected) + (rng.chance(expected % 1) ? 1 : 0);

        for (let i = 0; i < count; i++) {
          const payee = rng.pick(rule.payees);
          add({
            accountKey: rule.account,
            name: rule.name ?? payee,
            payee,
            category: rule.category,
            amount: convertAmountToMiliunits(pickAmount(rng, rule.amount)),
            date: atTime(day, rng.int(8, 21), rng.int(0, 59)),
            paymentChannel: rule.channel,
          });
        }
      }
    }
  }

  // One-off events at fixed points in the history
  for (const rule of profile.rules) {
    if (rule.kind !== 'oneOff') continue;
    const month = subMonths(today, rule.monthsAgo);
    const day = new Date(month.getFullYear(), month.getMonth(), Math.min(rule.dayOfMonth, getDaysInMonth(month)));
    add({
      accountKey: rule.account,
      name: rule.name,
      payee: rule.payee,
      category: rule.category,
      amount: convertAmountToMiliunits(rule.amount),
      date: atTime(day, 14, 0),
      paymentChannel: rule.channel,
    });
  }

  // Duplicate charges: copy a recurring charge from that month, one minute later
  for (const rule of profile.rules) {
    if (rule.kind !== 'duplicate') continue;
    const month = subMonths(today, rule.monthsAgo);
    const original = drafts.find((d) => d.name === rule.ofName && isSameMonth(d.date, month));
    if (original) {
      add({ ...original, date: addMinutes(original.date, 1) });
    }
  }

  drafts.sort((a, b) => a.date.getTime() - b.date.getTime());

  const transactions: GeneratedTransaction[] = drafts.map((draft) => ({
    ...draft,
    pending: draft.date > pendingAfter,
  }));

  // Credit cards are modelled as autopaid in full on the 1st from the first bank account.
  // This is applied to balances only: the app has no transfer type, so payment transactions
  // would be counted as both income and expenses on the dashboard.
  const currentMonthStart = startOfMonth(today);
  const payingAccountKey = profile.accounts.find((a) => a.type === 'BANK_ACCOUNT')?.key;
  const sumMiliunits = (items: GeneratedTransaction[]) => items.reduce((sum, t) => sum + t.amount, 0);

  const cardKeys = new Set(profile.accounts.filter((a) => a.type === 'CREDIT_CARD').map((a) => a.key));
  const paidCardSpending = sumMiliunits(
    transactions.filter((t) => cardKeys.has(t.accountKey) && t.date < currentMonthStart)
  );

  const accounts: GeneratedAccount[] = profile.accounts.map((account) => {
    const own = transactions.filter((t) => t.accountKey === account.key);
    let balance: number;

    if (account.type === 'CREDIT_CARD') {
      // Only this month's charges are still owed
      balance = account.openingBalance + sumMiliunits(own.filter((t) => t.date >= currentMonthStart)) / 1000;
    } else {
      // Earlier card spending was paid from here (paidCardSpending is negative)
      const cardPayments = account.key === payingAccountKey ? paidCardSpending : 0;
      balance = account.openingBalance + (sumMiliunits(own) + cardPayments) / 1000;
    }

    return {
      key: account.key,
      name: account.name,
      type: account.type,
      currentBalance: Math.round(balance),
    };
  });

  const categories = [...new Set(transactions.map((t) => t.category))].sort();

  return { accounts, categories, transactions };
}
