// Rule-based spending profiles for the transaction simulator.
// Amounts are in currency units (USD), signed the way the app stores them:
// income positive, expenses negative. A [min, max] pair means "random in this range".

export type AccountTypeValue = 'BANK_ACCOUNT' | 'CREDIT_CARD';

export type ProfileAccount = {
  key: string;
  name: string;
  type: AccountTypeValue;
  /** Balance before the generated history starts */
  openingBalance: number;
};

type Amount = number | readonly [number, number];

/** Happens on a fixed day each month (salary, rent, subscriptions) */
export type RecurringRule = {
  kind: 'recurring';
  name: string;
  payee: string;
  category: string;
  account: string;
  amount: Amount;
  /** Day of the month; clamped to the month's last day (e.g. 31 -> 30 in April) */
  dayOfMonth: number;
  channel: string;
  /** From `monthsAgo` months back onward, the amount becomes `amount` (a price increase) */
  priceChange?: { monthsAgo: number; amount: number };
};

/** Happens a few times a week at a random merchant from the pool (groceries, coffee) */
export type FrequentRule = {
  kind: 'frequent';
  /** Transaction name; defaults to the merchant */
  name?: string;
  payees: readonly string[];
  category: string;
  account: string;
  amount: readonly [number, number];
  perWeek: readonly [number, number];
  channel: string;
  weekdaysOnly?: boolean;
  /** Multiplies the frequency in December (holiday shopping) */
  decemberBoost?: number;
};

/** A single transaction at a fixed point in the history (a big purchase) */
export type OneOffEvent = {
  kind: 'oneOff';
  name: string;
  payee: string;
  category: string;
  account: string;
  amount: number;
  monthsAgo: number;
  dayOfMonth: number;
  channel: string;
};

/** Repeats a recurring charge a minute after the original (a double charge to spot) */
export type DuplicateEvent = {
  kind: 'duplicate';
  /** `name` of the recurring rule to duplicate */
  ofName: string;
  monthsAgo: number;
};

export type Rule = RecurringRule | FrequentRule | OneOffEvent | DuplicateEvent;

export type Profile = {
  id: ProfileId;
  label: string;
  businessName: string;
  accounts: readonly ProfileAccount[];
  rules: readonly Rule[];
};

export type ProfileId = 'freelancer' | 'student' | 'smallBusiness';

const freelancer: Profile = {
  id: 'freelancer',
  label: 'Freelance designer',
  businessName: 'Northwind Studio',
  accounts: [
    { key: 'checking', name: 'Everyday Checking', type: 'BANK_ACCOUNT', openingBalance: 4200 },
    { key: 'card', name: 'Rewards Credit Card', type: 'CREDIT_CARD', openingBalance: 0 },
  ],
  rules: [
    // Income
    { kind: 'recurring', name: 'Client payment - Acme Corp', payee: 'Acme Corp', category: 'Income', account: 'checking', amount: 3200, dayOfMonth: 25, channel: 'other' },
    { kind: 'recurring', name: 'Client payment - Globex', payee: 'Globex', category: 'Income', account: 'checking', amount: [1200, 1700], dayOfMonth: 10, channel: 'other' },
    { kind: 'frequent', name: 'Freelance project', payees: ['Upwork', 'Contra', 'Direct client'], category: 'Income', account: 'checking', amount: [150, 900], perWeek: [0.2, 0.5], channel: 'other' },

    // Bills
    { kind: 'recurring', name: 'Rent', payee: 'Maple Street Apartments', category: 'Housing', account: 'checking', amount: -1350, dayOfMonth: 1, channel: 'other' },
    { kind: 'recurring', name: 'Health insurance', payee: 'Blue Shield', category: 'Insurance', account: 'checking', amount: -320, dayOfMonth: 3, channel: 'other' },
    { kind: 'recurring', name: 'Electricity & water', payee: 'City Power & Water', category: 'Utilities', account: 'checking', amount: [-70, -130], dayOfMonth: 15, channel: 'other' },
    { kind: 'recurring', name: 'Internet', payee: 'Comcast Xfinity', category: 'Utilities', account: 'checking', amount: -79.99, dayOfMonth: 20, channel: 'online' },

    // Subscriptions
    { kind: 'recurring', name: 'Adobe Creative Cloud', payee: 'Adobe', category: 'Software', account: 'card', amount: -59.99, dayOfMonth: 5, channel: 'online' },
    { kind: 'recurring', name: 'Spotify', payee: 'Spotify', category: 'Subscriptions', account: 'card', amount: -11.99, dayOfMonth: 12, channel: 'online' },
    { kind: 'recurring', name: 'Netflix', payee: 'Netflix', category: 'Subscriptions', account: 'card', amount: -15.49, dayOfMonth: 18, channel: 'online', priceChange: { monthsAgo: 3, amount: -17.99 } },

    // Everyday spending
    { kind: 'frequent', payees: ['Whole Foods', "Trader Joe's", 'Safeway', 'Costco'], category: 'Groceries', account: 'card', amount: [-25, -140], perWeek: [2, 3], channel: 'in store' },
    { kind: 'frequent', payees: ['Starbucks', 'Blue Bottle Coffee', 'Corner Cafe'], category: 'Food & Drink', account: 'card', amount: [-3.5, -7.5], perWeek: [3, 5], channel: 'in store', weekdaysOnly: true },
    { kind: 'frequent', payees: ['Chipotle', 'Sweetgreen', 'Olive Garden', 'Luigi Trattoria'], category: 'Food & Drink', account: 'card', amount: [-14, -65], perWeek: [1, 3], channel: 'in store' },
    { kind: 'frequent', payees: ['Uber', 'Lyft', 'Shell'], category: 'Transport', account: 'card', amount: [-9, -38], perWeek: [1, 3], channel: 'in store' },
    { kind: 'frequent', payees: ['Amazon', 'Target', 'Best Buy'], category: 'Shopping', account: 'card', amount: [-15, -160], perWeek: [0.5, 1.2], channel: 'online', decemberBoost: 2.5 },
    { kind: 'frequent', payees: ['AMC Theatres', 'Steam', 'Ticketmaster'], category: 'Entertainment', account: 'card', amount: [-12, -90], perWeek: [0.2, 0.6], channel: 'online' },

    // Patterns to spot
    { kind: 'oneOff', name: 'MacBook Pro', payee: 'Apple Store', category: 'Equipment', account: 'card', amount: -2399, monthsAgo: 4, dayOfMonth: 14, channel: 'in store' },
    { kind: 'duplicate', ofName: 'Netflix', monthsAgo: 1 },
  ],
};

const student: Profile = {
  id: 'student',
  label: 'University student',
  businessName: 'Campus Budget',
  accounts: [
    { key: 'checking', name: 'Student Checking', type: 'BANK_ACCOUNT', openingBalance: 900 },
  ],
  rules: [
    { kind: 'recurring', name: 'Bookstore payroll', payee: 'Campus Bookstore', category: 'Income', account: 'checking', amount: [580, 660], dayOfMonth: 1, channel: 'other' },
    { kind: 'recurring', name: 'Bookstore payroll', payee: 'Campus Bookstore', category: 'Income', account: 'checking', amount: [580, 660], dayOfMonth: 15, channel: 'other' },
    { kind: 'recurring', name: 'Rent (shared)', payee: 'Oak Hall Housing', category: 'Housing', account: 'checking', amount: -650, dayOfMonth: 1, channel: 'other' },
    { kind: 'recurring', name: 'Phone plan', payee: 'Mint Mobile', category: 'Utilities', account: 'checking', amount: -15, dayOfMonth: 8, channel: 'online' },
    { kind: 'recurring', name: 'Bus pass', payee: 'Metro Transit', category: 'Transport', account: 'checking', amount: -45, dayOfMonth: 2, channel: 'online' },
    { kind: 'recurring', name: 'Spotify Student', payee: 'Spotify', category: 'Subscriptions', account: 'checking', amount: -5.99, dayOfMonth: 12, channel: 'online', priceChange: { monthsAgo: 3, amount: -6.99 } },
    { kind: 'frequent', payees: ['Aldi', "Trader Joe's", 'Campus Market'], category: 'Groceries', account: 'checking', amount: [-12, -60], perWeek: [1, 2], channel: 'in store' },
    { kind: 'frequent', payees: ['Starbucks', 'Campus Coffee'], category: 'Food & Drink', account: 'checking', amount: [-3, -6], perWeek: [3, 6], channel: 'in store', weekdaysOnly: true },
    { kind: 'frequent', payees: ["McDonald's", 'Chipotle', 'Pizza Place'], category: 'Food & Drink', account: 'checking', amount: [-8, -22], perWeek: [1, 3], channel: 'in store' },
    { kind: 'frequent', payees: ['Amazon', 'Target'], category: 'Shopping', account: 'checking', amount: [-10, -70], perWeek: [0.3, 0.8], channel: 'online', decemberBoost: 2 },
    { kind: 'oneOff', name: 'Textbooks', payee: 'Campus Bookstore', category: 'Education', account: 'checking', amount: -340, monthsAgo: 2, dayOfMonth: 5, channel: 'in store' },
    { kind: 'duplicate', ofName: 'Phone plan', monthsAgo: 1 },
  ],
};

const smallBusiness: Profile = {
  id: 'smallBusiness',
  label: 'Small agency',
  businessName: 'Contoso Digital',
  accounts: [
    { key: 'checking', name: 'Business Checking', type: 'BANK_ACCOUNT', openingBalance: 28000 },
    { key: 'card', name: 'Business Credit Card', type: 'CREDIT_CARD', openingBalance: 0 },
  ],
  rules: [
    { kind: 'recurring', name: 'Retainer - Fabrikam', payee: 'Fabrikam', category: 'Revenue', account: 'checking', amount: 6500, dayOfMonth: 1, channel: 'other' },
    { kind: 'frequent', name: 'Stripe payout', payees: ['Stripe'], category: 'Revenue', account: 'checking', amount: [900, 3200], perWeek: [2, 3], channel: 'other' },
    { kind: 'recurring', name: 'Payroll', payee: 'Gusto', category: 'Payroll', account: 'checking', amount: -8200, dayOfMonth: 15, channel: 'other' },
    { kind: 'recurring', name: 'Payroll', payee: 'Gusto', category: 'Payroll', account: 'checking', amount: -8200, dayOfMonth: 30, channel: 'other' },
    { kind: 'recurring', name: 'Office rent', payee: 'WeWork', category: 'Rent', account: 'checking', amount: -2400, dayOfMonth: 1, channel: 'other' },
    { kind: 'recurring', name: 'AWS', payee: 'Amazon Web Services', category: 'Software', account: 'card', amount: [-180, -420], dayOfMonth: 3, channel: 'online' },
    { kind: 'recurring', name: 'Google Workspace', payee: 'Google', category: 'Software', account: 'card', amount: -72, dayOfMonth: 4, channel: 'online' },
    { kind: 'recurring', name: 'Slack', payee: 'Slack', category: 'Software', account: 'card', amount: -43.75, dayOfMonth: 9, channel: 'online' },
    { kind: 'recurring', name: 'Figma', payee: 'Figma', category: 'Software', account: 'card', amount: -45, dayOfMonth: 11, channel: 'online', priceChange: { monthsAgo: 3, amount: -55 } },
    { kind: 'frequent', payees: ['Google Ads', 'Meta Ads', 'LinkedIn Ads'], category: 'Marketing', account: 'card', amount: [-60, -450], perWeek: [1, 2], channel: 'online' },
    { kind: 'frequent', payees: ['Delta Air Lines', 'Marriott', 'Hertz'], category: 'Travel', account: 'card', amount: [-180, -650], perWeek: [0.2, 0.4], channel: 'online' },
    { kind: 'frequent', payees: ['Staples', 'Amazon Business'], category: 'Office Supplies', account: 'card', amount: [-20, -180], perWeek: [0.5, 1], channel: 'online', decemberBoost: 1.5 },
    { kind: 'frequent', payees: ['DoorDash', 'Luigi Trattoria', 'Corner Cafe'], category: 'Meals', account: 'card', amount: [-20, -120], perWeek: [1, 2], channel: 'in store' },
    { kind: 'oneOff', name: 'Team laptops', payee: 'Dell', category: 'Equipment', account: 'card', amount: -6800, monthsAgo: 5, dayOfMonth: 20, channel: 'online' },
    { kind: 'duplicate', ofName: 'Slack', monthsAgo: 1 },
  ],
};

export const PROFILES: Record<ProfileId, Profile> = { freelancer, student, smallBusiness };
