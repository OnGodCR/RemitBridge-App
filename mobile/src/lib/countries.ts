/**
 * No imports, on purpose: the WhatsApp bot (packages/bot) imports this file directly.
 *
 * Countries for the From and To pickers. Every one can be picked. A pair with a route in
 * lib/routes.ts shows prices; any other pair shows "not covered yet" with the request form
 * (PRD 6.7). `live` marks the countries that have a route.
 */
export interface Country {
  code: string;
  name: string;
  currency: string;
  live: boolean;
  /** Shown in the dropdown field when the full name won't fit. */
  short?: string;
}

// PRD 6.5: sending countries after the US. All but Saudi Arabia have routes since D315; Wise
// doesn't take money from there.
export const SENDING: Country[] = [
  { code: 'US', name: 'United States', short: 'US', currency: 'USD', live: true },
  { code: 'CA', name: 'Canada', currency: 'CAD', live: true },
  { code: 'GB', name: 'United Kingdom', short: 'UK', currency: 'GBP', live: true },
  { code: 'AE', name: 'United Arab Emirates', short: 'UAE', currency: 'AED', live: false },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', live: false },
  { code: 'AU', name: 'Australia', currency: 'AUD', live: true },
  { code: 'DE', name: 'Germany', currency: 'EUR', live: true },
  { code: 'ES', name: 'Spain', currency: 'EUR', live: true },
  { code: 'IT', name: 'Italy', currency: 'EUR', live: true },
  { code: 'FR', name: 'France', currency: 'EUR', live: true },
  { code: 'SG', name: 'Singapore', currency: 'SGD', live: true },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD', live: true },
  { code: 'HK', name: 'Hong Kong', currency: 'HKD', live: true },
];

// PRD 6.1 (live), 6.2 (Tier 2, next), 6.3 (Tier 3) and 6.4 (special handling). Only the
// live ones have prices; picking any other shows "not covered yet" and the request form
// (PRD 6.7), so the list is also what people can ask for.
export const RECEIVING: Country[] = [
  { code: 'IN', name: 'India', currency: 'INR', live: true },
  { code: 'MX', name: 'Mexico', currency: 'MXN', live: true },
  { code: 'PH', name: 'Philippines', currency: 'PHP', live: true },
  { code: 'VN', name: 'Vietnam', currency: 'VND', live: true },
  { code: 'CN', name: 'China', currency: 'CNY', live: true },
  { code: 'GT', name: 'Guatemala', currency: 'GTQ', live: true },
  { code: 'SV', name: 'El Salvador', currency: 'USD', live: false },
  { code: 'HN', name: 'Honduras', currency: 'HNL', live: true },
  { code: 'DO', name: 'Dominican Republic', short: 'Dominican Rep.', currency: 'DOP', live: true },
  { code: 'ET', name: 'Ethiopia', currency: 'ETB', live: true },
  { code: 'KE', name: 'Kenya', currency: 'KES', live: true },
  { code: 'NG', name: 'Nigeria', currency: 'NGN', live: true },
  { code: 'PK', name: 'Pakistan', currency: 'PKR', live: true },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT', live: true },
  { code: 'KR', name: 'South Korea', currency: 'KRW', live: true },
  { code: 'UA', name: 'Ukraine', currency: 'UAH', live: true },
  { code: 'CO', name: 'Colombia', currency: 'COP', live: true },
  { code: 'EC', name: 'Ecuador', currency: 'USD', live: false },
  { code: 'PE', name: 'Peru', currency: 'PEN', live: true },
  { code: 'NI', name: 'Nicaragua', currency: 'NIO', live: true },
  { code: 'JM', name: 'Jamaica', currency: 'JMD', live: true },
  { code: 'HT', name: 'Haiti', currency: 'HTG', live: true },
  { code: 'BR', name: 'Brazil', currency: 'BRL', live: true },
  { code: 'GH', name: 'Ghana', currency: 'GHS', live: true },
  { code: 'NP', name: 'Nepal', currency: 'NPR', live: true },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR', live: true },
  { code: 'EG', name: 'Egypt', currency: 'EGP', live: true },
  { code: 'UG', name: 'Uganda', currency: 'UGX', live: true },
  { code: 'SO', name: 'Somalia', currency: 'SOS', live: false },
  { code: 'ER', name: 'Eritrea', currency: 'ERN', live: false },
  { code: 'CU', name: 'Cuba', currency: 'CUP', live: false },
  { code: 'AF', name: 'Afghanistan', currency: 'AFN', live: false },
  { code: 'VE', name: 'Venezuela', currency: 'VES', live: false },
  // Added 2026-12-29 (D315): the rest of what Wise prices.
  { code: 'CA', name: 'Canada', currency: 'CAD', live: true },
  { code: 'GB', name: 'United Kingdom', short: 'UK', currency: 'GBP', live: true },
  { code: 'AU', name: 'Australia', currency: 'AUD', live: true },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD', live: true },
  { code: 'DE', name: 'Germany', currency: 'EUR', live: true },
  { code: 'FR', name: 'France', currency: 'EUR', live: true },
  { code: 'ES', name: 'Spain', currency: 'EUR', live: true },
  { code: 'IT', name: 'Italy', currency: 'EUR', live: true },
  { code: 'PT', name: 'Portugal', currency: 'EUR', live: true },
  { code: 'IE', name: 'Ireland', currency: 'EUR', live: true },
  { code: 'NL', name: 'Netherlands', currency: 'EUR', live: true },
  { code: 'GR', name: 'Greece', currency: 'EUR', live: true },
  { code: 'PL', name: 'Poland', currency: 'PLN', live: true },
  { code: 'RO', name: 'Romania', currency: 'RON', live: true },
  { code: 'CZ', name: 'Czechia', currency: 'CZK', live: true },
  { code: 'HU', name: 'Hungary', currency: 'HUF', live: true },
  { code: 'RS', name: 'Serbia', currency: 'RSD', live: true },
  { code: 'AL', name: 'Albania', currency: 'ALL', live: true },
  { code: 'CH', name: 'Switzerland', currency: 'CHF', live: true },
  { code: 'SE', name: 'Sweden', currency: 'SEK', live: true },
  { code: 'NO', name: 'Norway', currency: 'NOK', live: true },
  { code: 'DK', name: 'Denmark', currency: 'DKK', live: true },
  { code: 'TR', name: 'Turkey', currency: 'TRY', live: true },
  { code: 'GE', name: 'Georgia', currency: 'GEL', live: true },
  { code: 'IL', name: 'Israel', currency: 'ILS', live: true },
  { code: 'AE', name: 'United Arab Emirates', short: 'UAE', currency: 'AED', live: true },
  { code: 'JP', name: 'Japan', currency: 'JPY', live: true },
  { code: 'SG', name: 'Singapore', currency: 'SGD', live: true },
  { code: 'HK', name: 'Hong Kong', currency: 'HKD', live: true },
  { code: 'MY', name: 'Malaysia', currency: 'MYR', live: true },
  { code: 'TH', name: 'Thailand', currency: 'THB', live: true },
  { code: 'ID', name: 'Indonesia', currency: 'IDR', live: true },
  { code: 'FJ', name: 'Fiji', currency: 'FJD', live: true },
  { code: 'MA', name: 'Morocco', currency: 'MAD', live: true },
  { code: 'TN', name: 'Tunisia', currency: 'TND', live: true },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', live: true },
  { code: 'TZ', name: 'Tanzania', currency: 'TZS', live: true },
  { code: 'RW', name: 'Rwanda', currency: 'RWF', live: true },
  { code: 'ZM', name: 'Zambia', currency: 'ZMW', live: true },
  { code: 'CR', name: 'Costa Rica', currency: 'CRC', live: true },
  { code: 'AR', name: 'Argentina', currency: 'ARS', live: true },
  { code: 'CL', name: 'Chile', currency: 'CLP', live: true },
  { code: 'UY', name: 'Uruguay', currency: 'UYU', live: true },
  { code: 'PY', name: 'Paraguay', currency: 'PYG', live: true },
  { code: 'BO', name: 'Bolivia', currency: 'BOB', live: true },
];

/** Any country in either list, by code. */
export function countryName(code: string): string {
  return [...SENDING, ...RECEIVING].find((c) => c.code === code.toUpperCase())?.name ?? code;
}
