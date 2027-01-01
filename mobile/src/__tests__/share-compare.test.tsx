/**
 * Sharing a Compare result (DECISIONS.md D344): the numbers are the list's own, an old price
 * never gets out, and the count carries no account, amount or name.
 */
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { Platform, Share } from 'react-native';

import { ShareComparison } from '@/components/share-comparison';
import { en } from '@/i18n/en';
import { es } from '@/i18n/es';
import { hi } from '@/i18n/hi';
import { tl } from '@/i18n/tl';
import { vi } from '@/i18n/vi';
import { LANGUAGES } from '@/i18n/languages';
import type { LatestQuote, QuotesResult } from '@/lib/quotes';
import { ROUTES } from '@/lib/routes';
import { checkedAt, pictureWords, SHARE_LINK, shareMessage, topThree } from '@/lib/share-compare';

const COPY = { en, es, hi, tl, vi };

const mockTrack = jest.fn();
const mockDraw = jest.fn();
const mockNative = jest.fn();
jest.mock('@/lib/track', () => ({ track: (...args: unknown[]) => mockTrack(...args) }));
jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/lib/prefs', () => ({ prefs: {} }));
jest.mock('@/lib/share-picture', () => ({ drawPicture: (...args: unknown[]) => mockDraw(...args) }));
jest.mock('expo', () => ({
  ...jest.requireActual('expo'),
  requireOptionalNativeModule: (name: string) =>
    name === 'SharePicture'
      ? { share: (...args: unknown[]) => mockNative(...args) }
      : jest.requireActual('expo').requireOptionalNativeModule(name),
}));
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  Directory: class {
    exists = true;
    delete() {}
    create() {}
  },
  File: class {
    uri = 'file:///cache/share/p.png';
    contentUri = 'content://app/p.png';
    write() {}
  },
}));

const HOUR = 3600 * 1000;
const NOW = Date.parse('2026-12-31T12:00:00Z');
const INDIA = ROUTES.find((r) => r.id === 'us-in')!;

let id = 0;
const price = (name: string, received: number, hoursOld: number, over: Partial<LatestQuote> = {}): LatestQuote => ({
  id: ++id,
  provider_id: name.toLowerCase(),
  provider_name: name,
  route_id: 'us-in',
  send_currency: 'USD',
  receive_currency: 'INR',
  send_amount: 500,
  delivery_method: 'bank_deposit',
  payment_method: 'bank_account',
  fee: 0,
  offered_rate: received / 500,
  mid_market_rate: 93.7,
  mid_market_source: 'test',
  pickup_charge: 0,
  amount_received: received,
  markup_pct: 0,
  total_cost: 0,
  total_cost_pct: 0,
  delivery_time: null,
  is_promotional: false,
  source: 'Wise estimate',
  captured_at: new Date(Date.now() - hoursOld * HOUR).toISOString(),
  is_stale: false,
  ...over,
});
const ok = (standing: LatestQuote[]): QuotesResult => ({ kind: 'ok', standing, promotional: [], older: [] });
const four = () => [price('A', 46000, 2), price('B', 46600, 3), price('C', 46300, 5), price('D', 45000, 1)];

const Subject = ({ result, reload }: { result: QuotesResult; reload: () => Promise<QuotesResult | null> }) => (
  <ShareComparison route={INDIA} amount={500} method="bank_deposit" funding="bank_account" result={result} reload={reload} />
);

beforeEach(() => {
  jest.clearAllMocks();
  mockDraw.mockResolvedValue(new Uint8Array());
  mockNative.mockResolvedValue(undefined);
  jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
  Platform.OS = 'ios';
});

describe('what goes in the picture', () => {
  it('takes the three that deliver the most, checked in the last day', () => {
    const top = topThree(ok([...four(), price('Old', 47000, 25)]), 500, 'bank_account');
    expect(top.map((q) => q.provider_name)).toEqual(['B', 'C', 'A']);
  });

  it('leaves out prices read off a company’s website, which only Compare may show', () => {
    const top = topThree(
      ok([
        ...four(),
        price('Hand', 47000, 1, { source: 'manual' }),
        price('Site', 46900, 1, { source: 'scraper' }),
        price('Wise', 46800, 1, { source: 'api' }),
      ]),
      500,
      'bank_account',
    );
    expect(top.map((q) => q.provider_name)).toEqual(['Wise', 'B', 'C']);
  });

  it('works out an amount nobody checked, as the list does, and says so', () => {
    const top = topThree(ok(four()), 1000, 'bank_account');
    expect(top[0].amount_received).toBeCloseTo(93200);
    const words = pictureWords(top, { country: 'India', method: 'bank_deposit', copy: en, language: LANGUAGES[0] });
    expect(words.notes).toContain('Estimated from the $500 check');
  });

  it('says the amount, the country, the companies, and the oldest check', () => {
    const top = topThree(
      ok([
        price('B', 46600.4, 0, { captured_at: '2026-12-31T11:00:00Z' }),
        price('C', 46300, 0, { captured_at: '2026-12-31T06:44:00Z' }),
        price('Wise', 46000, 0, { captured_at: '2026-12-31T10:00:00Z', source: 'api' }),
      ]),
      500,
      'bank_account',
      NOW,
    );
    const words = pictureWords(top, { country: 'India', method: 'bank_deposit', copy: en, language: LANGUAGES[0], timeZone: 'America/Los_Angeles' });
    expect(words).toEqual({
      heading: '$500 to India',
      lead: 'Your family could get',
      amount: '₹46,600',
      rows: [
        { name: 'B', amount: '₹46,600' },
        { name: 'C', amount: '₹46,300' },
        { name: 'Wise', amount: '₹46,000' },
      ],
      notes: [
        'Prices checked Dec 30, 2026, 10:44 PM PST',
        'Bank deposit. You pay with: Bank account',
        'Estimated by Wise: B, C',
      ],
      warning: 'Prices change, check before you send',
      address: 'app.remitbridgelabs.org',
      devanagari: false,
    });
    expect(shareMessage(top[0], 'India', en)).toBe(
      `I checked what $500 to India would really deliver today. You can check yours free: ${SHARE_LINK}`,
    );
  });

  it('writes the check time in every language', () => {
    for (const l of LANGUAGES) expect(checkedAt('2026-12-31T06:44:00Z', l, 'UTC')).toMatch(/2026/);
  });
});

const LINK_ONLY = { message: en.share.appMessage(SHARE_LINK) };

describe('the button', () => {
  it('on iPhone, shares the picture and message made from the newest prices', async () => {
    const reload = jest.fn().mockResolvedValue(ok([price('New', 48000, 0), ...four()]));
    const ui = render(<Subject result={ok(four())} reload={reload} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    await waitFor(() => expect(Share.share).toHaveBeenCalledTimes(1));
    expect(mockDraw.mock.calls[0][0].amount).toBe('₹48,000');
    expect(Share.share).toHaveBeenCalledWith({
      message: expect.stringContaining('$500 to India'),
      url: 'file:///cache/share/p.png',
    });
  });

  it('on Android, sends both through our own module', async () => {
    Platform.OS = 'android';
    const ui = render(<Subject result={ok(four())} reload={async () => ok(four())} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    await waitFor(() => expect(mockNative).toHaveBeenCalledWith('content://app/p.png', expect.stringContaining(SHARE_LINK)));
    expect(Share.share).not.toHaveBeenCalled();
  });

  it('counts the tap with the route and nothing else', async () => {
    const ui = render(<Subject result={ok(four())} reload={async () => ok(four())} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    expect(mockTrack.mock.calls).toEqual([['compare_shared', { route: 'us-in' }, { account: false }]]);
  });

  it.each([
    ['the newest prices can’t be loaded', null, en.share.offline],
    ['they are all over a day old', ok([price('A', 46000, 30), price('B', 46600, 26)]), en.share.old],
    ['only one is from the last day', ok([price('A', 46000, 30), price('B', 46600, 2)]), en.share.old],
  ])('shares no prices when %s, and offers the link', async (_, newest, says) => {
    const ui = render(<Subject result={ok(four())} reload={async () => newest} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    expect(ui.getByText(says)).toBeTruthy();
    expect(mockDraw).not.toHaveBeenCalled();
    expect(Share.share).not.toHaveBeenCalled();
    await act(async () => fireEvent.press(ui.getByText(en.share.linkInstead)));
    expect(Share.share).toHaveBeenCalledWith(LINK_ONLY);
    expect(mockTrack).toHaveBeenLastCalledWith('app_shared', { from: 'compare' }, { account: false });
  });

  it('says so when the picture can’t be made', async () => {
    mockDraw.mockRejectedValue(new Error('no fonts'));
    const ui = render(<Subject result={ok(four())} reload={async () => ok(four())} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    expect(ui.getByText(en.share.failed)).toBeTruthy();
    expect(Share.share).not.toHaveBeenCalled();
  });

  it('shares just the link for a single company, with no prices', async () => {
    const reload = jest.fn();
    const ui = render(<Subject result={ok([price('A', 46000, 1)])} reload={reload} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    expect(Share.share).toHaveBeenCalledWith(LINK_ONLY);
    expect(reload).not.toHaveBeenCalled();
    expect(mockDraw).not.toHaveBeenCalled();
  });

  it('shares just the link when every price was read off a website', async () => {
    const hand = four().map((q) => ({ ...q, source: 'manual' as const }));
    const ui = render(<Subject result={ok(hand)} reload={async () => ok(hand)} />);
    await act(async () => fireEvent.press(ui.getByText('Share')));
    expect(Share.share).toHaveBeenCalledWith(LINK_ONLY);
    expect(mockDraw).not.toHaveBeenCalled();
  });

  it('isn’t there when no company has a price', () => {
    const ui = render(<Subject result={ok([])} reload={async () => null} />);
    expect(ui.queryByText('Share')).toBeNull();
  });
});

describe('the link', () => {
  it('is a full https address, so Android opens the app and not the website', () => {
    expect(SHARE_LINK).toBe('https://app.remitbridgelabs.org/p/share');
  });

  it.each(Object.entries(COPY))('is in the %s message, which has no amount in it', (_, copy) => {
    const message = copy.share.appMessage(SHARE_LINK);
    expect(message).toContain(SHARE_LINK);
    expect(message.replace(SHARE_LINK, '')).not.toMatch(/[\d$₹%]/);
  });
});
