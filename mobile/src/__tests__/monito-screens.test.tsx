/**
 * The screens added so the app has what Monito has (D326): the converter, the company pages,
 * the bank details check, and the line in Compare about the company someone uses.
 */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import CompareScreen from '@/app/(tabs)/index';
import BankDetailsScreen from '@/app/bank-details';
import CompaniesScreen from '@/app/companies';
import CompanyScreen from '@/app/company/[id]';
import ConverterScreen from '@/app/converter';
import { LanguageProvider } from '@/i18n';
import { openPage } from '@/lib/links';
import { fetchQuotes, type LatestQuote } from '@/lib/quotes';

let mockParams: Record<string, string> = {};
let mockRows: Record<string, unknown>[] = [];
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));
let mockMine: string[] = [];
jest.mock('@/lib/prefs', () => ({
  prefs: {
    language: () => null,
    setLanguage: () => undefined,
    homeRoute: () => null,
    myCompanies: () => mockMine,
    setMyCompanies: jest.fn(),
    converter: () => null,
    setConverter: jest.fn(),
  },
}));
jest.mock('@/lib/availability', () => ({
  ...jest.requireActual('@/lib/availability'),
  useAvailability: () => ({ 'us-in': ['bank_deposit'] }),
}));
jest.mock('@/lib/auth', () => ({ useAuth: () => ({ ready: true, session: null, onboarded: true }) }));
jest.mock('expo-notifications', () => ({}));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('@/lib/links', () => ({ openPage: jest.fn(), writeToUs: jest.fn() }));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/current-tab', () => ({ useTabFocus: jest.fn() }));
jest.mock('@/lib/supabase', () => {
  const q: Record<string, unknown> = { then: (f: (r: unknown) => unknown) => Promise.resolve({ data: mockRows, error: null }).then(f) };
  for (const k of ['select', 'in', 'eq', 'order', 'limit']) q[k] = () => q;
  return { supabase: { from: () => q } };
});
jest.mock('@/lib/quotes', () => ({
  ...jest.requireActual('@/lib/quotes'),
  fetchQuotes: jest.fn(),
  fetchProviderWebsite: jest.fn(async () => 'https://www.ofx.com'),
}));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const show = async (el: React.ReactElement) => {
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <LanguageProvider>{el}</LanguageProvider>
    </SafeAreaProvider>,
  );
  await act(async () => {});
};
const price = (id: number, provider_id: string, provider_name: string, amount_received: number, more: Partial<LatestQuote> = {}) =>
  ({
    id,
    provider_id,
    provider_name,
    route_id: 'us-in',
    send_currency: 'USD',
    receive_currency: 'INR',
    send_amount: 500,
    delivery_method: 'bank_deposit',
    payment_method: 'bank_account',
    fee: 0,
    offered_rate: amount_received / 500,
    mid_market_rate: 96,
    mid_market_source: 'Frankfurter',
    pickup_charge: 0,
    amount_received,
    markup_pct: 1,
    total_cost: 5,
    total_cost_pct: 1,
    delivery_time: null,
    is_promotional: false,
    is_stale: false,
    is_older: false,
    source: 'api',
    captured_at: new Date().toISOString(),
    ...more,
  }) as LatestQuote;

beforeEach(() => {
  mockParams = {};
  global.fetch = jest.fn(async (url: string) => {
    const p = new URL(url).searchParams;
    return { ok: true, json: async () => [{ date: '2026-12-30', base: p.get('base'), quote: p.get('quotes'), rate: p.get('base') === 'INR' ? 0.0104 : 96 }] };
  }) as never;
});

test('the converter names its rate and day, and switches direction', async () => {
  await show(<ConverterScreen />);
  expect(screen.getAllByText('₹9,600')).toHaveLength(2); // the answer, and the table's 100
  expect(screen.getByText(/Frankfurter, Dec 30, 2026/)).toBeTruthy();
  expect(screen.getByText(/Companies give less than this/)).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Switch direction'));
  await act(async () => {});
  expect(screen.getByText('1 INR = 0.0104 USD')).toBeTruthy();
});

test('bank details: a typo, then the right number', async () => {
  await show(<BankDetailsScreen />);
  const input = screen.UNSAFE_getAllByType(require('react-native').TextInput)[0];
  fireEvent.changeText(input, 'GB29NWBK60161331926818');
  expect(screen.getByText('There’s a typo. Check each digit.')).toBeTruthy();
  fireEvent.changeText(input, 'GB29NWBK60161331926819');
  expect(screen.getByText('GB29 NWBK 6016 1331 9268 19')).toBeTruthy();
});

test('companies are ranked by price, and one opens with its countries and register', async () => {
  mockRows = [price(1, 'wise', 'Wise', 47000), price(2, 'ofx', 'OFX', 46530)] as never;
  await show(<CompaniesScreen />);
  expect(screen.getByLabelText(/^Wise\. Pays the most to 1 of 1 countries\. Level with the top price/)).toBeTruthy();
  expect(screen.getByLabelText(/^OFX\. Pays the most to 0 of 1 countries\. 1(\.0)?% less than the top price/)).toBeTruthy();
  screen.unmount();

  mockParams = { id: 'ofx', from: 'US', name: 'OFX' };
  await show(<CompanyScreen />);
  expect(screen.getByText('2 of 2')).toBeTruthy();
  fireEvent.press(screen.getByText('Search NMLS Consumer Access'));
  expect(openPage).toHaveBeenCalledWith('https://www.nmlsconsumeraccess.org/');
  expect(screen.getByText(/within 30 minutes of paying/)).toBeTruthy();
  screen.unmount();

  mockParams = { id: 'ofx', from: 'GB', name: 'OFX' };
  await show(<CompanyScreen />);
  expect(screen.queryByText(/within 30 minutes/)).toBeNull();
  expect(screen.getByText('Search FCA')).toBeTruthy();
});

test('Compare says how the marked company stands, and when money arrives if that is known', async () => {
  (fetchQuotes as jest.Mock).mockResolvedValue({
    kind: 'ok',
    standing: [price(1, 'wise', 'Wise', 47000, { delivery_time: 'about 2 hours' }), price(2, 'ofx', 'OFX', 46530)],
    promotional: [],
    older: [],
  });
  mockParams = { route: 'us-in', amount: '500', method: 'bank_deposit' };
  await show(<CompareScreen />);
  expect(screen.queryByText(/less than Wise/)).toBeNull();
  expect(screen.getByText(/about 2 hours/)).toBeTruthy();
  await act(async () => void require('@/lib/my-companies').toggleMyCompany('ofx'));
  expect(screen.getByText(/OFX gives ₹470(\.00)? less than Wise\./)).toBeTruthy();
});
