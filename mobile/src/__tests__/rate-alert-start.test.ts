/**
 * Where a rate alert may start (lib/rate-alerts.ts, D316): only from a price that
 * due_rate_alerts() will count again, or the alert may never fire.
 */
import type { LatestQuote } from '@/lib/quotes';
import { alertStart } from '@/lib/rate-alerts';

jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('expo-notifications', () => ({}));
jest.mock('expo-constants', () => ({ expoConfig: { extra: {} } }));

const q = (o: Partial<LatestQuote>): LatestQuote =>
  ({
    id: 1,
    provider_id: 'wise',
    payment_method: 'bank_account',
    send_amount: 500,
    amount_received: 47400,
    is_promotional: false,
    is_stale: false,
    is_older: false,
    source: 'api',
    ...o,
  }) as LatestQuote;

const start = (...rows: LatestQuote[]) => alertStart(rows, 500, 'bank_account')?.id ?? null;

test('starts from the best price the engine checked at this amount', () => {
  expect(start(q({ id: 1 }), q({ id: 2, amount_received: 47500, source: 'Wise estimate' }))).toBe(2);
});

test('PostgREST may send numbers as text', () => {
  expect(start(q({ id: 1, send_amount: '500' as never, amount_received: '9400' as never }), q({ id: 2, amount_received: '47500' as never }))).toBe(2);
});

test('never from a hand-checked price, however good or recent', () => {
  expect(start(q({ id: 1 }), q({ id: 2, amount_received: 48900, source: 'manual' }), q({ id: 3, amount_received: 49000, source: 'manual', is_older: true }))).toBe(1);
});

test('never from a price for another amount, which Compare lists as an estimate', () => {
  expect(start(q({ id: 1 }), q({ id: 2, send_amount: 2000, amount_received: 190000 }))).toBe(1);
});

test('no alert where nothing could make it fire', () => {
  expect(start(q({ source: 'manual' }))).toBeNull();
  expect(start(q({ is_older: true }))).toBeNull();
  expect(start(q({ is_promotional: true }))).toBeNull();
  expect(start(q({ payment_method: 'debit_card' }))).toBeNull();
  expect(start()).toBeNull();
});
