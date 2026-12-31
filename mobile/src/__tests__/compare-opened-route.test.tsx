/**
 * Compare opened on a route (a rate alert, a saved comparison) stays on it. The list of
 * routes with prices is kept from the last launch, so it can miss one whose prices came back
 * since, which is just when an alert goes out. Compare used to show another country instead.
 */
import { act, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import CompareScreen from '@/app/(tabs)/index';
import { LanguageProvider } from '@/i18n';
import { fetchQuotes } from '@/lib/quotes';

let mockAvailable: Record<string, string[]>;
let mockParams: Record<string, string>;
jest.mock('@/lib/availability', () => ({
  ...jest.requireActual('@/lib/availability'),
  useAvailability: () => mockAvailable,
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));
jest.mock('@/lib/prefs', () => ({ prefs: { language: () => null, setLanguage: () => undefined, homeRoute: () => null, myCompanies: () => [] } }));
jest.mock('@/lib/auth', () => ({ useAuth: () => ({ ready: true, session: null, onboarded: true }) }));
jest.mock('expo-notifications', () => ({}));
jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/current-tab', () => ({ useTabFocus: jest.fn() }));
jest.mock('@/lib/quotes', () => ({
  ...jest.requireActual('@/lib/quotes'),
  fetchQuotes: jest.fn(async () => ({ kind: 'ok', standing: [], promotional: [], older: [] })),
}));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const compare = () => (
  <SafeAreaProvider initialMetrics={metrics}>
    <LanguageProvider>
      <CompareScreen />
    </LanguageProvider>
  </SafeAreaProvider>
);
const asked = () => (fetchQuotes as jest.Mock).mock.calls;

beforeEach(() => (fetchQuotes as jest.Mock).mockClear());

test('an alert opens its own route, amount and method, though the kept list misses it', async () => {
  mockAvailable = { 'us-in': ['bank_deposit'] };
  mockParams = { route: 'us-mx', amount: '1000', method: 'cash_pickup', at: '1' };
  render(compare());
  await act(async () => {});
  expect(screen.getByLabelText(/To: Mexico/)).toBeTruthy();
  expect(asked().every(([route]) => route === 'us-mx')).toBe(true);

  // The new list arrives.
  mockAvailable = { 'us-in': ['bank_deposit'], 'us-mx': ['bank_deposit', 'cash_pickup'] };
  screen.rerender(compare());
  await act(async () => {});
  expect(asked().at(-1)).toEqual(['us-mx', 1000, 'cash_pickup']);
});

test('opened on nothing in particular, it offers only routes with prices', async () => {
  mockAvailable = { 'us-in': ['bank_deposit'] };
  mockParams = {};
  render(compare());
  await act(async () => {});
  expect(asked()).toEqual([['us-in', 500, 'bank_deposit']]);
});
