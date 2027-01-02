/** How companies stand (lib/companies.ts) and where the one someone uses sits (lib/my-companies.ts). */
import { COMPANY_SENDERS, rankCompanies, REGISTERS } from '@/lib/companies';
import { SENDING } from '@/lib/countries';
import { standing } from '@/lib/my-companies';
import { ROUTES } from '@/lib/routes';

jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/lib/prefs', () => ({ prefs: { myCompanies: () => [], setMyCompanies: () => undefined } }));

const row = (route_id: string, provider_id: string, amount_received: number) => ({
  provider_id,
  provider_name: provider_id,
  route_id,
  amount_received,
  receive_currency: 'INR',
});

test('counts how often each company pays the most, and how far behind it is on average', () => {
  const list = rankCompanies([
    row('us-in', 'a', 100),
    row('us-in', 'b', 98),
    row('us-in', 'c', 98),
    row('us-mx', 'b', 200),
    row('us-mx', 'a', 190),
    row('us-ph', 'c', 50),
  ]);
  expect(list.map((c) => [c.id, c.first, c.routes.length])).toEqual([['b', 1, 2], ['a', 1, 2], ['c', 0, 1]]);
  expect(list[0].behindPct).toBeCloseTo(1);
  expect(list[1].behindPct).toBeCloseTo(2.5);
  // A tie shares a place, and a route with one company says nothing about it.
  expect(list[2].routes).toEqual([{ routeId: 'us-in', received: 98, currency: 'INR', place: 2, of: 3 }]);
});

test('every country the company list covers has a register to look a company up in', () => {
  expect(COMPANY_SENDERS.filter((c) => !REGISTERS[c.code])).toEqual([]);
  // The company page leaves the section out for these until their register is looked up (D327).
  const rest = SENDING.filter((c) => ROUTES.some((r) => r.id.startsWith(`${c.code.toLowerCase()}-`)) && !REGISTERS[c.code]);
  expect(rest.map((c) => c.code).sort()).toEqual(['AE', 'BR', 'CH', 'CL', 'ID', 'IL', 'IN', 'JP', 'MX', 'MY', 'PH', 'TH', 'TR']);
});

test('says how the company someone uses stands, by their best one', () => {
  const q = (provider_id: string, amount_received: number) => ({ provider_id, amount_received });
  const ranked = [q('a', 100), q('b', 98), q('c', 90)];
  expect(standing(ranked, ['c', 'b'])).toEqual({ yours: ranked[1], top: ranked[0], less: 2 });
  expect(standing(ranked, ['a'])?.less).toBe(0);
  expect(standing(ranked, ['z'])).toBeNull();
  expect(standing(ranked, [])).toBeNull();
  expect(standing([ranked[0]], ['a'])).toBeNull();
});
