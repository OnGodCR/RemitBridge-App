/**
 * Number and time formatting. American English (DECISIONS.md D8). Amounts always carry a
 * currency symbol or code (PRD 14.5). No imports, on purpose: the WhatsApp bot
 * (packages/bot) formats its replies with this same file, so the numbers match the app's.
 */

const WHOLE_UNIT_CURRENCIES = new Set(['VND', 'INR', 'PHP', 'JPY', 'KRW', 'IDR', 'CLP', 'XOF', 'UGX', 'TZS', 'HUF', 'KHR', 'LAK', 'MNT', 'GNF', 'ISK', 'VUV', 'MWK']);

export function money(amount: number, currency: string): string {
  const whole = WHOLE_UNIT_CURRENCIES.has(currency) && Math.abs(amount) >= 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: CODE_NOT_SYMBOL.has(currency) ? 'code' : 'symbol',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(amount);
}

/**
 * Currencies whose English symbol reads like US dollars ("MX$"), shown by code instead:
 * "MXN 8,625.00", the way GTQ and KES already show (Angad, 2026-10-12). Brazil's "R$" stays,
 * since that's what people there write.
 */
const CODE_NOT_SYMBOL = new Set(['MXN']);

/**
 * What to put before an amount being typed: "$", "£", "CA$". Null for a currency English
 * writes by its code ("AED", "SGD"), since the code is already shown beside the amount.
 */
export function currencySymbol(currency: string): string | null {
  if (CODE_NOT_SYMBOL.has(currency)) return null;
  const symbol = money(0, currency).replace(/[\d.,\s]/g, '');
  return symbol === currency ? null : symbol;
}

/** For screen readers: "41,620 Indian rupees" rather than "₹41,620" (PRD 14.10). */
export function moneySpoken(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'name',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function pct(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

/** "Checked 3h ago". Minutes under an hour, hours under two days, then days. */
export function checkedAgo(iso: string, now: Date = new Date()): string {
  const mins = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'Checked just now';
  if (mins < 60) return `Checked ${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `Checked ${hours}h ago`;
  return `Checked ${Math.round(hours / 24)}d ago`;
}
