/**
 * The live routes: Tier 1 (PRD 6.1), Tier 2 (D158), Tier 3 (D315), Tier 4 (D327) and Tier 5
 * (D356). Mirrors engine/src/remitbridge_engine/config.py and the seeds in
 * supabase/migrations; keep the three in step. "Route" in the UI, "corridor" in docs
 * (PRD 14.4).
 *
 * One import, with its extension, on purpose: the WhatsApp bot (packages/bot) imports this
 * file directly and runs on Deno, which can't resolve the app's "@/" paths.
 */
import { RECEIVING, SENDING } from './countries.ts';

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

/** Tiers 1 to 3. The app offers these until it has read which routes have prices. */
export const FIRST_ROUTES: Route[] = [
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

/**
 * Tier 4 (D327, 2026-12-31): everything else Wise prices, one line per group of sending
 * countries, then where they can send. The same lines are in config.py. A pair already above,
 * or with the same currency on both sides, is skipped.
 */
const EURO = 'AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK';
const WORLD =
  'US CA GB AU NZ IN MX PH VN CN GT HN DO ET KE PK BD KR UA CO PE NI JM HT BR GH NP LK EG UG PL RO CZ HU RS AL ' +
  `CH SE NO DK TR GE IL AE JP SG HK MY TH ID FJ MA TN ZA TZ RW ZM CR AR CL UY PY BO ${EURO}`;
const TIER4: [senders: string, receivers: string][] = [
  ['US', `AM AO AZ BB BH BN BS CV DZ GM GN GY IS KG KH KW LA MN MU MV MW MZ NA OM PG QA SA SB SC SR TO TT VU WS ${EURO}`],
  [`CA GB AU ${EURO}`, WORLD],
  ['SG', `US CA GB AU NZ JP HK KR TH LK NP PK CH ${EURO}`],
  ['NZ', `US CA GB AU CN VN LK NP PK ID TH MY SG JP ZA KR ${EURO}`],
  ['HK', `US CA GB AU NZ IN ID CN TH VN PK BD NP LK SG MY JP KR ${EURO}`],
  ['CH', `US GB IN PH LK PK BD VN TH TR RS AL BR CO DO PE KE GH MA TN PL RO HU CZ UA ${EURO}`],
  ['SE', `US GB NO DK IN PH TH VN PK BD LK KE ET UG GH TR PL RO RS ${EURO}`],
  ['NO', `US GB SE DK IN PH TH VN PK LK KE ET UG GH TR PL RO ${EURO}`],
  ['DK', `US GB SE NO IN PH TH VN PK LK KE UG GH TR PL RO ${EURO}`],
  ['AE', `US CA GB AU IN PH PK BD NP LK EG KE UG ET GH ID TH VN CN MA ZA TR ${EURO}`],
  ['JP', `US CA GB AU PH VN CN NP ID IN KR TH LK BD PK BR PE ${EURO}`],
  ['MY', `US GB AU SG ID IN BD NP PH PK LK VN TH CN ${EURO}`],
  ['PL', `US GB UA IN VN GE TR ${EURO}`],
  ['RO', `US GB IN NP LK PH TR ${EURO}`],
  ['CZ', `US GB UA VN IN PL PH ${EURO}`],
  ['HU', `US GB UA IN VN RO RS ${EURO}`],
  ['BR', `US GB CO BO PE PY AR IN CN JP ${EURO}`],
  ['MX', `US CA GB GT HN CO IN ${EURO}`],
  ['PH', `US CA GB AU IN SG JP AE ${EURO}`],
];

/**
 * Amounts that mean something in the sending currency, where 500 wouldn't: 500 yen is about
 * 3 dollars. Mirrors _AMOUNTS in config.py.
 */
const AMOUNTS_IN: Record<string, readonly number[]> = {
  HKD: [2000], AED: [2000], MYR: [2000], PLN: [2000], RON: [2000], BRL: [2000],
  SEK: [5000], NOK: [5000], DKK: [5000], MXN: [5000],
  CZK: [10000], PHP: [20000], JPY: [50000], HUF: [200000],
  ILS: [2000], TRY: [20000], THB: [20000], INR: [50000], CLP: [500000], IDR: [10000000],
};

/** The amount a screen starts on, and an answer uses when no amount was given. */
export function usualAmount(sendCurrency: string): number {
  return AMOUNTS_IN[sendCurrency]?.[0] ?? 500;
}

/** The most Compare works out: $50,000, or about as much in another currency. */
export function maxAmount(sendCurrency: string): number {
  // India collects an advance tax (TCS) on money sent abroad past 10 lakh rupees a year, which
  // no price here includes, so the amounts stop there (D356).
  return sendCurrency === 'INR' ? 1_000_000 : usualAmount(sendCurrency) * 100;
}

function tier4(): Route[] {
  const seen = new Set(FIRST_ROUTES.map((r) => r.id));
  const senders = new Map(SENDING.map((c) => [c.code, c]));
  const receivers = new Map(RECEIVING.map((c) => [c.code, c]));
  const out: Route[] = [];
  for (const [from, to] of TIER4) {
    for (const f of from.split(' ')) {
      for (const t of to.split(' ')) {
        const id = `${f}-${t}`.toLowerCase();
        const s = senders.get(f)!;
        const r = receivers.get(t)!;
        if (s.currency === r.currency || seen.has(id)) continue;
        out.push({
          id, country: r.name, sendCurrency: s.currency, receiveCurrency: r.currency,
          deliveryMethods: ['bank_deposit'], amounts: AMOUNTS_IN[s.currency] ?? LIGHT,
        });
      }
    }
  }
  return out;
}

/**
 * Tier 5 (D356, 2027-01-02): every pair that's left, less what Wise won't price from that
 * currency. The same list is _NOT_PRICED in config.py.
 */
const NOT_PRICED: Record<string, string> = {
  INR: 'AO BO HT KE KW LA NP PG PK VN',
};

function tier5(before: Route[]): Route[] {
  const seen = new Set(before.map((r) => r.id));
  const out: Route[] = [];
  for (const s of SENDING) {
    if (!s.live) continue;
    const skip = NOT_PRICED[s.currency]?.split(' ') ?? [];
    for (const r of RECEIVING) {
      const id = `${s.code}-${r.code}`.toLowerCase();
      if (!r.live || s.currency === r.currency || skip.includes(r.code) || seen.has(id)) continue;
      out.push({
        id, country: r.name, sendCurrency: s.currency, receiveCurrency: r.currency,
        deliveryMethods: ['bank_deposit'], amounts: [usualAmount(s.currency)],
      });
    }
  }
  return out;
}

const EARLIER = [...FIRST_ROUTES, ...tier4()];
export const ROUTES: Route[] = [...EARLIER, ...tier5(EARLIER)];

const BY_ID = new Map(ROUTES.map((r) => [r.id, r]));

/** A route by its id, "us-in". */
export function routeById(id: string | null | undefined): Route | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/** The route between two country codes, if it's live. */
export function routeFor(from: string, to: string): Route | undefined {
  return routeById(`${from}-${to}`.toLowerCase());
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
