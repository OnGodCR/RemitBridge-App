/**
 * The screen behind a price card (D313): what arrives, the provider's website, and no check
 * time, source or estimate line.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import QuoteDetail from '@/app/quote/[id]';
import { openPage } from '@/lib/links';
import { fetchProviderWebsite, fetchQuote, type LatestQuote } from '@/lib/quotes';

jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/lib/prefs', () => ({ prefs: { language: () => null, setLanguage: () => undefined, myCompanies: () => [] } }));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/rate-app', () => ({ noteResult: jest.fn() }));
jest.mock('@/lib/links', () => ({ openPage: jest.fn(), writeToUs: jest.fn() }));
jest.mock('expo-symbols', () => ({ SymbolView: () => null }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: '7', amount: '1000', funding: 'bank_account' }),
}));
jest.mock('@/lib/quotes', () => ({
  ...jest.requireActual('@/lib/quotes'),
  fetchQuote: jest.fn(),
  fetchProviderWebsite: jest.fn(),
}));

const QUOTE: LatestQuote = {
  id: 7,
  provider_id: 'ofx',
  provider_name: 'OFX',
  route_id: 'us-in',
  send_currency: 'USD',
  receive_currency: 'INR',
  send_amount: 500,
  delivery_method: 'bank_deposit',
  payment_method: 'bank_account',
  fee: 5,
  offered_rate: 90,
  mid_market_rate: 91,
  mid_market_source: 'Frankfurter',
  pickup_charge: 0,
  amount_received: 44550,
  markup_pct: 1.1,
  total_cost: 10.44,
  total_cost_pct: 2.09,
  delivery_time: 'about 2 days',
  is_promotional: false,
  source: 'Wise estimate',
  captured_at: '2026-12-29T01:00:00Z',
  is_stale: false,
};

const open = async (website: string | null, quote: Partial<LatestQuote> = {}) => {
  (fetchQuote as jest.Mock).mockResolvedValue({ ...QUOTE, ...quote });
  (fetchProviderWebsite as jest.Mock).mockResolvedValue(website);
  render(<QuoteDetail />);
  await waitFor(() => expect(screen.getByText(/₹89,550/)).toBeTruthy());
};

it('shows the amount typed, without the check time, the source or an estimate line', async () => {
  await open('https://www.ofx.com');
  expect(screen.getByText('$1,000 to India')).toBeTruthy();
  expect(screen.getByText('About 2 days')).toBeTruthy();
  expect(screen.queryByText(/Checked|Estimated|Frankfurter|mid-market/i)).toBeNull();
});

it('opens the provider’s page for the route, not its homepage', async () => {
  await open('https://www.ofx.com');
  await waitFor(() => expect(screen.getByText('Open OFX’s website')).toBeTruthy());
  fireEvent.press(screen.getByText('Open OFX’s website'));
  expect(openPage).toHaveBeenCalledWith('https://www.ofx.com/en-us/send-money/india/');
});

it('opens the website of a provider with no page we know of', async () => {
  await open('https://www.uob.com.sg', { provider_id: 'uob', provider_name: 'UOB' });
  await waitFor(() => expect(screen.getByText('Open UOB’s website')).toBeTruthy());
  fireEvent.press(screen.getByText('Open UOB’s website'));
  expect(openPage).toHaveBeenCalledWith('https://www.uob.com.sg');
});

it('has no button when there is no page and no address', async () => {
  await open(null, { provider_id: 'uob', provider_name: 'UOB' });
  await waitFor(() => expect(screen.queryByText('Open UOB’s website')).toBeNull());
});
