/**
 * The live routes: Tier 1 (PRD 6.1), Tier 2 (D158) and Tier 3 (D315). Mirrors
 * engine/src/remitbridge_engine/config.py and the seeds in supabase/migrations; keep the three
 * in step. "Route" in the UI, "corridor" in docs
 * (PRD 14.4).
 *
 * No imports, on purpose: the WhatsApp bot (packages/bot) imports this file directly and
 * runs on Deno, which can't resolve the app's "@/" paths.
 */

export type DeliveryMethod =
  | 'bank_deposit'
  | 'cash_pickup'
  | 'mobile_wallet'
  | 'upi'
  | 'debit_card'
  | 'home_delivery';

/**
 * Every way of receiving the engine and Add a price know. Routes list only the ones with
 * prices to show (D190, 2026-10-18): UPI, mobile wallets, debit cards and home delivery
 * have none yet, so they wait in docs/future-updates.md. The app goes further and offers
 * only what has a price today (lib/availability.ts).
 */
export const ALL_DELIVERY_METHODS: DeliveryMethod[] = ['bank_deposit', 'cash_pickup', 'mobile_wallet', 'upi', 'debit_card', 'home_delivery'];

export interface Route {
  id: string;
  country: string;
  sendCurrency: string;
  receiveCurrency: string;
  deliveryMethods: DeliveryMethod[];
  /** The amounts this route is checked at, when it isn't all of AMOUNTS (D315). */
  amounts?: readonly number[];
}

/** Tier 3's amounts: the one Compare opens on, and a large one. Mirrors config.py. */
const LIGHT = [500, 2000] as const;

export const ROUTES: Route[] = [
  {
    id: 'us-in',
    country: 'India',
   
    sendCurrency: 'USD',
    receiveCurrency: 'INR',
    deliveryMethods: ['bank_deposit', 'cash_pickup'],
  },
  {
    id: 'us-mx',
    country: 'Mexico',
   
    sendCurrency: 'USD',
    receiveCurrency: 'MXN',
    deliveryMethods: ['bank_deposit', 'cash_pickup'],
  },
  {
    id: 'us-ph',
    country: 'Philippines',
   
    sendCurrency: 'USD',
    receiveCurrency: 'PHP',
    deliveryMethods: ['bank_deposit', 'cash_pickup'],
  },
  {
    id: 'us-vn',
    country: 'Vietnam',
   
    sendCurrency: 'USD',
    receiveCurrency: 'VND',
    deliveryMethods: ['bank_deposit', 'cash_pickup'],
  },
  // Tier 2 (D158, 2026-10-11): every other country Wise or Instarem prices from the US. Bank
  // deposit only, which is all either quotes; other providers are added by hand on a few routes.
  { id: 'us-cn', country: 'China', sendCurrency: 'USD', receiveCurrency: 'CNY', deliveryMethods: ['bank_deposit'] },
  { id: 'us-gt', country: 'Guatemala', sendCurrency: 'USD', receiveCurrency: 'GTQ', deliveryMethods: ['bank_deposit'] },
  { id: 'us-hn', country: 'Honduras', sendCurrency: 'USD', receiveCurrency: 'HNL', deliveryMethods: ['bank_deposit'] },
  { id: 'us-do', country: 'Dominican Republic', sendCurrency: 'USD', receiveCurrency: 'DOP', deliveryMethods: ['bank_deposit'] },
  { id: 'us-et', country: 'Ethiopia', sendCurrency: 'USD', receiveCurrency: 'ETB', deliveryMethods: ['bank_deposit'] },
  { id: 'us-ke', country: 'Kenya', sendCurrency: 'USD', receiveCurrency: 'KES', deliveryMethods: ['bank_deposit'] },
  { id: 'us-ng', country: 'Nigeria', sendCurrency: 'USD', receiveCurrency: 'NGN', deliveryMethods: ['bank_deposit'] },
  { id: 'us-pk', country: 'Pakistan', sendCurrency: 'USD', receiveCurrency: 'PKR', deliveryMethods: ['bank_deposit'] },
  { id: 'us-bd', country: 'Bangladesh', sendCurrency: 'USD', receiveCurrency: 'BDT', deliveryMethods: ['bank_deposit'] },
  { id: 'us-kr', country: 'South Korea', sendCurrency: 'USD', receiveCurrency: 'KRW', deliveryMethods: ['bank_deposit'] },
  { id: 'us-ua', country: 'Ukraine', sendCurrency: 'USD', receiveCurrency: 'UAH', deliveryMethods: ['bank_deposit'] },
  { id: 'us-co', country: 'Colombia', sendCurrency: 'USD', receiveCurrency: 'COP', deliveryMethods: ['bank_deposit'] },
  { id: 'us-pe', country: 'Peru', sendCurrency: 'USD', receiveCurrency: 'PEN', deliveryMethods: ['bank_deposit'] },
  { id: 'us-ni', country: 'Nicaragua', sendCurrency: 'USD', receiveCurrency: 'NIO', deliveryMethods: ['bank_deposit'] },
  { id: 'us-jm', country: 'Jamaica', sendCurrency: 'USD', receiveCurrency: 'JMD', deliveryMethods: ['bank_deposit'] },
  { id: 'us-ht', country: 'Haiti', sendCurrency: 'USD', receiveCurrency: 'HTG', deliveryMethods: ['bank_deposit'] },
  { id: 'us-br', country: 'Brazil', sendCurrency: 'USD', receiveCurrency: 'BRL', deliveryMethods: ['bank_deposit'] },
  { id: 'us-gh', country: 'Ghana', sendCurrency: 'USD', receiveCurrency: 'GHS', deliveryMethods: ['bank_deposit'] },
  { id: 'us-np', country: 'Nepal', sendCurrency: 'USD', receiveCurrency: 'NPR', deliveryMethods: ['bank_deposit'] },
  { id: 'us-lk', country: 'Sri Lanka', sendCurrency: 'USD', receiveCurrency: 'LKR', deliveryMethods: ['bank_deposit'] },
  { id: 'us-eg', country: 'Egypt', sendCurrency: 'USD', receiveCurrency: 'EGP', deliveryMethods: ['bank_deposit'] },
  { id: 'us-ug', country: 'Uganda', sendCurrency: 'USD', receiveCurrency: 'UGX', deliveryMethods: ['bank_deposit'] },
  // Tier 3 (D315, 2026-12-29): the other countries Wise prices from the US, then the most used
  // routes from other sending countries. Bank deposit only.
  { id: 'us-ca', country: 'Canada', sendCurrency: 'USD', receiveCurrency: 'CAD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-gb', country: 'United Kingdom', sendCurrency: 'USD', receiveCurrency: 'GBP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-au', country: 'Australia', sendCurrency: 'USD', receiveCurrency: 'AUD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-nz', country: 'New Zealand', sendCurrency: 'USD', receiveCurrency: 'NZD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-de', country: 'Germany', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-fr', country: 'France', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-es', country: 'Spain', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-it', country: 'Italy', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-pt', country: 'Portugal', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ie', country: 'Ireland', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-nl', country: 'Netherlands', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-gr', country: 'Greece', sendCurrency: 'USD', receiveCurrency: 'EUR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-pl', country: 'Poland', sendCurrency: 'USD', receiveCurrency: 'PLN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ro', country: 'Romania', sendCurrency: 'USD', receiveCurrency: 'RON', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-cz', country: 'Czechia', sendCurrency: 'USD', receiveCurrency: 'CZK', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-hu', country: 'Hungary', sendCurrency: 'USD', receiveCurrency: 'HUF', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-rs', country: 'Serbia', sendCurrency: 'USD', receiveCurrency: 'RSD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-al', country: 'Albania', sendCurrency: 'USD', receiveCurrency: 'ALL', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ch', country: 'Switzerland', sendCurrency: 'USD', receiveCurrency: 'CHF', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-se', country: 'Sweden', sendCurrency: 'USD', receiveCurrency: 'SEK', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-no', country: 'Norway', sendCurrency: 'USD', receiveCurrency: 'NOK', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-dk', country: 'Denmark', sendCurrency: 'USD', receiveCurrency: 'DKK', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-tr', country: 'Turkey', sendCurrency: 'USD', receiveCurrency: 'TRY', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ge', country: 'Georgia', sendCurrency: 'USD', receiveCurrency: 'GEL', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-il', country: 'Israel', sendCurrency: 'USD', receiveCurrency: 'ILS', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ae', country: 'United Arab Emirates', sendCurrency: 'USD', receiveCurrency: 'AED', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-jp', country: 'Japan', sendCurrency: 'USD', receiveCurrency: 'JPY', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-sg', country: 'Singapore', sendCurrency: 'USD', receiveCurrency: 'SGD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-hk', country: 'Hong Kong', sendCurrency: 'USD', receiveCurrency: 'HKD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-my', country: 'Malaysia', sendCurrency: 'USD', receiveCurrency: 'MYR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-th', country: 'Thailand', sendCurrency: 'USD', receiveCurrency: 'THB', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-id', country: 'Indonesia', sendCurrency: 'USD', receiveCurrency: 'IDR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-fj', country: 'Fiji', sendCurrency: 'USD', receiveCurrency: 'FJD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ma', country: 'Morocco', sendCurrency: 'USD', receiveCurrency: 'MAD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-tn', country: 'Tunisia', sendCurrency: 'USD', receiveCurrency: 'TND', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-za', country: 'South Africa', sendCurrency: 'USD', receiveCurrency: 'ZAR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-tz', country: 'Tanzania', sendCurrency: 'USD', receiveCurrency: 'TZS', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-rw', country: 'Rwanda', sendCurrency: 'USD', receiveCurrency: 'RWF', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-zm', country: 'Zambia', sendCurrency: 'USD', receiveCurrency: 'ZMW', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-cr', country: 'Costa Rica', sendCurrency: 'USD', receiveCurrency: 'CRC', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-ar', country: 'Argentina', sendCurrency: 'USD', receiveCurrency: 'ARS', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-cl', country: 'Chile', sendCurrency: 'USD', receiveCurrency: 'CLP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-uy', country: 'Uruguay', sendCurrency: 'USD', receiveCurrency: 'UYU', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-py', country: 'Paraguay', sendCurrency: 'USD', receiveCurrency: 'PYG', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'us-bo', country: 'Bolivia', sendCurrency: 'USD', receiveCurrency: 'BOB', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Canada.
  { id: 'ca-in', country: 'India', sendCurrency: 'CAD', receiveCurrency: 'INR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-ph', country: 'Philippines', sendCurrency: 'CAD', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-pk', country: 'Pakistan', sendCurrency: 'CAD', receiveCurrency: 'PKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-bd', country: 'Bangladesh', sendCurrency: 'CAD', receiveCurrency: 'BDT', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-cn', country: 'China', sendCurrency: 'CAD', receiveCurrency: 'CNY', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-vn', country: 'Vietnam', sendCurrency: 'CAD', receiveCurrency: 'VND', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-lk', country: 'Sri Lanka', sendCurrency: 'CAD', receiveCurrency: 'LKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-np', country: 'Nepal', sendCurrency: 'CAD', receiveCurrency: 'NPR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-ng', country: 'Nigeria', sendCurrency: 'CAD', receiveCurrency: 'NGN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-ke', country: 'Kenya', sendCurrency: 'CAD', receiveCurrency: 'KES', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-jm', country: 'Jamaica', sendCurrency: 'CAD', receiveCurrency: 'JMD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-mx', country: 'Mexico', sendCurrency: 'CAD', receiveCurrency: 'MXN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'ca-co', country: 'Colombia', sendCurrency: 'CAD', receiveCurrency: 'COP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From United Kingdom.
  { id: 'gb-in', country: 'India', sendCurrency: 'GBP', receiveCurrency: 'INR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-pk', country: 'Pakistan', sendCurrency: 'GBP', receiveCurrency: 'PKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-ng', country: 'Nigeria', sendCurrency: 'GBP', receiveCurrency: 'NGN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-bd', country: 'Bangladesh', sendCurrency: 'GBP', receiveCurrency: 'BDT', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-gh', country: 'Ghana', sendCurrency: 'GBP', receiveCurrency: 'GHS', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-ke', country: 'Kenya', sendCurrency: 'GBP', receiveCurrency: 'KES', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-ug', country: 'Uganda', sendCurrency: 'GBP', receiveCurrency: 'UGX', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-za', country: 'South Africa', sendCurrency: 'GBP', receiveCurrency: 'ZAR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-ph', country: 'Philippines', sendCurrency: 'GBP', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-lk', country: 'Sri Lanka', sendCurrency: 'GBP', receiveCurrency: 'LKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-np', country: 'Nepal', sendCurrency: 'GBP', receiveCurrency: 'NPR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-pl', country: 'Poland', sendCurrency: 'GBP', receiveCurrency: 'PLN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'gb-ro', country: 'Romania', sendCurrency: 'GBP', receiveCurrency: 'RON', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Australia.
  { id: 'au-in', country: 'India', sendCurrency: 'AUD', receiveCurrency: 'INR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-ph', country: 'Philippines', sendCurrency: 'AUD', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-vn', country: 'Vietnam', sendCurrency: 'AUD', receiveCurrency: 'VND', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-cn', country: 'China', sendCurrency: 'AUD', receiveCurrency: 'CNY', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-np', country: 'Nepal', sendCurrency: 'AUD', receiveCurrency: 'NPR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-lk', country: 'Sri Lanka', sendCurrency: 'AUD', receiveCurrency: 'LKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-pk', country: 'Pakistan', sendCurrency: 'AUD', receiveCurrency: 'PKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-bd', country: 'Bangladesh', sendCurrency: 'AUD', receiveCurrency: 'BDT', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'au-id', country: 'Indonesia', sendCurrency: 'AUD', receiveCurrency: 'IDR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Germany.
  { id: 'de-tr', country: 'Turkey', sendCurrency: 'EUR', receiveCurrency: 'TRY', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-pl', country: 'Poland', sendCurrency: 'EUR', receiveCurrency: 'PLN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-ro', country: 'Romania', sendCurrency: 'EUR', receiveCurrency: 'RON', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-ua', country: 'Ukraine', sendCurrency: 'EUR', receiveCurrency: 'UAH', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-in', country: 'India', sendCurrency: 'EUR', receiveCurrency: 'INR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-vn', country: 'Vietnam', sendCurrency: 'EUR', receiveCurrency: 'VND', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-ng', country: 'Nigeria', sendCurrency: 'EUR', receiveCurrency: 'NGN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'de-gh', country: 'Ghana', sendCurrency: 'EUR', receiveCurrency: 'GHS', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Spain.
  { id: 'es-co', country: 'Colombia', sendCurrency: 'EUR', receiveCurrency: 'COP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'es-pe', country: 'Peru', sendCurrency: 'EUR', receiveCurrency: 'PEN', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'es-do', country: 'Dominican Republic', sendCurrency: 'EUR', receiveCurrency: 'DOP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'es-br', country: 'Brazil', sendCurrency: 'EUR', receiveCurrency: 'BRL', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'es-pk', country: 'Pakistan', sendCurrency: 'EUR', receiveCurrency: 'PKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Italy.
  { id: 'it-bd', country: 'Bangladesh', sendCurrency: 'EUR', receiveCurrency: 'BDT', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'it-ph', country: 'Philippines', sendCurrency: 'EUR', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'it-lk', country: 'Sri Lanka', sendCurrency: 'EUR', receiveCurrency: 'LKR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'it-eg', country: 'Egypt', sendCurrency: 'EUR', receiveCurrency: 'EGP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From France.
  { id: 'fr-ma', country: 'Morocco', sendCurrency: 'EUR', receiveCurrency: 'MAD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Singapore.
  { id: 'sg-in', country: 'India', sendCurrency: 'SGD', receiveCurrency: 'INR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'sg-ph', country: 'Philippines', sendCurrency: 'SGD', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'sg-id', country: 'Indonesia', sendCurrency: 'SGD', receiveCurrency: 'IDR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'sg-my', country: 'Malaysia', sendCurrency: 'SGD', receiveCurrency: 'MYR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'sg-bd', country: 'Bangladesh', sendCurrency: 'SGD', receiveCurrency: 'BDT', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'sg-cn', country: 'China', sendCurrency: 'SGD', receiveCurrency: 'CNY', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'sg-vn', country: 'Vietnam', sendCurrency: 'SGD', receiveCurrency: 'VND', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From New Zealand.
  { id: 'nz-in', country: 'India', sendCurrency: 'NZD', receiveCurrency: 'INR', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'nz-ph', country: 'Philippines', sendCurrency: 'NZD', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  { id: 'nz-fj', country: 'Fiji', sendCurrency: 'NZD', receiveCurrency: 'FJD', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
  // From Hong Kong.
  { id: 'hk-ph', country: 'Philippines', sendCurrency: 'HKD', receiveCurrency: 'PHP', deliveryMethods: ['bank_deposit'], amounts: LIGHT },
];

/** The route between two country codes, if it's live. */
export function routeFor(from: string, to: string): Route | undefined {
  return ROUTES.find((r) => r.id === `${from}-${to}`.toLowerCase());
}

/**
 * The one route between two currencies, for a receipt, which names currencies and not
 * countries. Undefined when several countries share a currency (the euro, the West African
 * franc): prices can differ between them, so it never picks one.
 */
export function routeForCurrencies(send?: string, receive?: string): Route | undefined {
  const found = ROUTES.filter((r) => r.sendCurrency === send && r.receiveCurrency === receive);
  return found.length === 1 ? found[0] : undefined;
}

/** The engine's amount grid (PRD 9.11). Prices exist for these amounts only. */
export const AMOUNTS = [100, 200, 500, 1000, 2000] as const;

/**
 * Prices are checked at the grid amounts only. For any other amount, use the largest
 * checked amount at or below it (the smallest one if it's below the grid): same fee and
 * same rate, run through the one formula. Fees often change at tier breaks, so the result
 * is always labelled as an estimate. Pass the route: some are checked at fewer amounts, and
 * a rate alert only fires on an amount that is. Shared by Compare and the WhatsApp bot.
 */
export function checkedAmountFor(amount: number, route?: Pick<Route, 'amounts'> | null): number {
  const amounts = route?.amounts ?? AMOUNTS;
  const below = amounts.filter((a) => a <= amount);
  return below.length ? below[below.length - 1] : amounts[0];
}

export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  bank_deposit: 'Bank deposit',
  cash_pickup: 'Cash pickup',
  mobile_wallet: 'Mobile wallet',
  upi: 'UPI',
  debit_card: 'Debit card',
  home_delivery: 'Home delivery',
};
