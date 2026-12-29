import { FIELD_SPECS, type FieldName, type FieldValues } from '@remitbridge/receipt';

import { dayIn } from '@/i18n';
import type { Copy } from '@/i18n/en';
import type { Language } from '@/i18n/languages';
import { money } from '@/lib/format';
import { asTyped, readTyped } from '@/lib/typed-number';

/**
 * Showing and typing receipt values (Phase 3): amounts with their currency, dates as the
 * person would read them, methods in their language. Parsing here only turns what the
 * person typed into a value; checkValue (packages/receipt) decides whether it's valid.
 */

type Values = Partial<FieldValues>;

/** The currency a money field is in: receiving for what arrives, sending for the rest. */
export function currencyOf(name: FieldName, v: Values): string | undefined {
  return name === 'amount_received' || name === 'pickup_charge' ? v.receive_currency : v.send_currency;
}

export function formatValue(name: FieldName, value: unknown, v: Values, copy: Copy, language: Language): string {
  if (name === 'funding_method') return copy.payment[String(value)] ?? String(value);
  if (name === 'delivery_method') return copy.delivery[value as keyof Copy['delivery']] ?? String(value);
  if (name === 'transfer_date' && typeof value === 'string') return dayIn(language, value);
  if (name === 'exchange_rate' && typeof value === 'number') return value.toLocaleString('en-US', { maximumFractionDigits: 6 });
  if (FIELD_SPECS[name].kind === 'money' && typeof value === 'number') {
    const currency = currencyOf(name, v);
    return currency && /^[A-Z]{3}$/.test(currency) ? money(value, currency) : value.toLocaleString('en-US');
  }
  return String(value);
}

/** A funding method inside a sentence: "paid by cash", "paid by money order". */
export function fundingWord(funding: string, copy: Copy, language: Language): string {
  const label = copy.payment[funding] ?? funding;
  // English and Spanish nouns go lower-case mid-sentence; the others keep the label as is.
  return language.code === 'en' || language.code === 'es' ? label.toLowerCase() : label;
}

/** "250", "250.5", "250,5". */
const PLAIN_NUMBER = /^(?=.*\d)\d*[.,]?\d*$/;
/** "13,000,000", "1.000,50", "1 000,50", "1,00,000": one mark for groups, another for decimals. */
const GROUPED_NUMBER = /^\d{1,3}(?:([.,\s])(?:\d{2,3}\1)*\d{3})(?:(?!\1)[.,]\d+)?$/;

/** What the person typed, as the value checkValue expects; undefined if it can't be read. */
export function parseTyped(name: FieldName, text: string): unknown {
  const kind = FIELD_SPECS[name].kind;
  const t = text.trim();
  if (kind === 'money' || kind === 'rate') {
    if (!PLAIN_NUMBER.test(t) && !GROUPED_NUMBER.test(t)) return undefined;
    // Receipts print "13,000" whatever the phone's region, and an amount has no third decimal.
    if (kind === 'money' && /^[1-9]\d{0,2},\d{3}$/.test(t)) return Number(t.replace(',', ''));
    return Number(readTyped(t, Infinity).value);
  }
  if (kind === 'currency') return t.toUpperCase();
  if (kind === 'date') return usDate(t);
  return t;
}

/** "9/28/2026" or "09/28/2026" to "2026-09-28"; undefined if it isn't a real date. */
export function usDate(text: string): string | undefined {
  const m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return undefined;
  const d = new Date(Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2])));
  if (d.getUTCMonth() !== Number(m[1]) - 1 || d.getUTCDate() !== Number(m[2])) return undefined;
  return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

/** A value as the edit field shows it before the person changes it. */
export function editText(name: FieldName, value: unknown): string {
  if (value === undefined || value === null) return '';
  if (name === 'transfer_date' && typeof value === 'string') {
    const [y, m, d] = value.split('-');
    return `${Number(m)}/${Number(d)}/${y}`;
  }
  return typeof value === 'number' ? asTyped(String(value)) : String(value);
}
