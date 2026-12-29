/**
 * What Compare and onboarding offer (D190): only routes and ways of receiving with prices.
 */
import { availableRoutes, fromRows, methodsFor, routesFrom } from '@/lib/availability';
import { currencySymbol, money } from '@/lib/format';
import { RECEIVING, SENDING } from '@/lib/countries';
import { CURRENCIES } from '@/lib/currencies';
import { checkedAmountFor, ROUTES, routeForCurrencies } from '@/lib/routes';

jest.mock('@/lib/supabase', () => ({ supabase: null }));

const rows = [
  { route_id: 'us-mx', delivery_method: 'cash_pickup' },
  { route_id: 'us-mx', delivery_method: 'bank_deposit' },
  { route_id: 'us-in', delivery_method: 'bank_deposit' },
  { route_id: 'us-in', delivery_method: 'upi' },
  { route_id: 'us-zz', delivery_method: 'bank_deposit' },
];

it('groups prices by route, bank deposit first, and drops routes the app does not know', () => {
  const a = fromRows(rows);
  expect(a).toEqual({ 'us-in': ['bank_deposit', 'upi'], 'us-mx': ['bank_deposit', 'cash_pickup'] });
});

it('leaves out a route with no prices, like Uganda', () => {
  const ids = availableRoutes(fromRows(rows)).map((r) => r.id);
  expect(ids).toEqual(['us-in', 'us-mx']);
  expect(ids).not.toContain('us-ug');
});

it('keeps the routes from each sending country apart', () => {
  const from = (c: string) => routesFrom(ROUTES, c).map((r) => r.id);
  expect(from('US')).toContain('us-in');
  expect(from('GB')).toContain('gb-in');
  expect(from('GB').every((id) => id.startsWith('gb-'))).toBe(true);
});

it('has one row per route, and knows both countries and the currency of each', () => {
  expect(new Set(ROUTES.map((r) => r.id)).size).toBe(ROUTES.length);
  for (const r of ROUTES) {
    const [from, to] = r.id.toUpperCase().split('-');
    expect(SENDING.find((c) => c.code === from)?.currency).toBe(r.sendCurrency);
    expect(RECEIVING.find((c) => c.code === to)).toMatchObject({ currency: r.receiveCurrency, name: r.country });
    expect(CURRENCIES.map((c) => c.code)).toEqual(expect.arrayContaining([r.sendCurrency, r.receiveCurrency]));
  }
});

it('works from the amounts a route is really checked at', () => {
  const light = ROUTES.find((r) => r.id === 'gb-in');
  expect([200, 500, 1000, 2500].map((a) => checkedAmountFor(a, light))).toEqual([500, 500, 500, 2000]);
  expect(checkedAmountFor(1000, ROUTES[0])).toBe(1000);
});

it('never guesses which euro country a receipt went to', () => {
  expect(routeForCurrencies('USD', 'INR')?.id).toBe('us-in');
  expect(routeForCurrencies('USD', 'EUR')).toBeUndefined();
  expect(routeForCurrencies('USD', undefined)).toBeUndefined();
});

it('puts the sending currency in front of the amount, not always a dollar sign', () => {
  expect([currencySymbol('USD'), currencySymbol('GBP'), currencySymbol('EUR'), currencySymbol('AED')]).toEqual(['$', '£', '€', null]);
  expect(money(500, 'CAD')).toBe('CA$500.00');
});

it('offers bank deposit when a route has not loaded yet', () => {
  expect(methodsFor({}, ROUTES[0])).toEqual(['bank_deposit']);
});
