/**
 * The prices on Compare always belong to the route on screen. An answer for the route before
 * used to replace them, and the loading spinner then stayed until the app was reopened.
 */
import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useQuotes } from '@/hooks/use-quotes';
import { fetchQuotes } from '@/lib/quotes';
import { ROUTES } from '@/lib/routes';

jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void) => jest.requireActual('react').useEffect(effect, [effect]),
}));
jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/quotes', () => ({ fetchQuotes: jest.fn() }));

const route = (id: string) => ROUTES.find((r) => r.id === id)!;
const MINUTE = 60 * 1000;

/** Each request waits here until the test answers it, in any order. */
let asked: { routeId: string; answer: () => Promise<void> }[];
let toForeground: () => void;

beforeEach(() => {
  asked = [];
  jest.spyOn(Date, 'now').mockReturnValue(100 * MINUTE);
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    toForeground = () => listener('active');
    return { remove: jest.fn() } as never;
  });
  (fetchQuotes as jest.Mock).mockImplementation(
    (routeId: string) =>
      new Promise((resolve) => {
        const n = asked.length + 1;
        asked.push({ routeId, answer: () => act(async () => resolve({ kind: 'error', message: `${routeId} ${n}` })) });
      }),
  );
});
afterEach(() => jest.restoreAllMocks());

const compare = () =>
  renderHook(({ id }: { id: string }) => useQuotes(route(id), 500, 'bank_deposit'), { initialProps: { id: 'us-mx' } });

test('a refresh that ends after the route changed leaves the new prices alone', async () => {
  const { result, rerender } = compare();
  await asked[0].answer();
  act(() => void result.current.refresh());
  expect(result.current.refreshing).toBe(true);

  rerender({ id: 'us-in' });
  expect(result.current.refreshing).toBe(false);
  expect(result.current.result).toBeNull();
  expect(asked.map((a) => a.routeId)).toEqual(['us-mx', 'us-mx', 'us-in']);

  await asked[2].answer();
  await asked[1].answer();
  expect(result.current.result).toMatchObject({ message: 'us-in 3' });
});

test('so does the quiet reload after coming back to the app', async () => {
  const { result, rerender } = compare();
  await asked[0].answer();
  jest.spyOn(Date, 'now').mockReturnValue(103 * MINUTE);
  act(() => toForeground());
  expect(asked).toHaveLength(2);

  rerender({ id: 'us-in' });
  await asked[2].answer();
  await asked[1].answer();
  expect(result.current.result).toMatchObject({ message: 'us-in 3' });
});

test('changing the route after a while asks once, not twice', async () => {
  const { rerender } = compare();
  await asked[0].answer();
  jest.spyOn(Date, 'now').mockReturnValue(103 * MINUTE);
  rerender({ id: 'us-in' });
  expect(asked.map((a) => a.routeId)).toEqual(['us-mx', 'us-in']);
});

test('a refresh and a quiet reload still update the route on screen', async () => {
  const { result } = compare();
  await asked[0].answer();
  act(() => void result.current.refresh());
  await asked[1].answer();
  expect(result.current).toMatchObject({ refreshing: false, result: { message: 'us-mx 2' } });

  jest.spyOn(Date, 'now').mockReturnValue(103 * MINUTE);
  act(() => toForeground());
  await asked[2].answer();
  expect(result.current.result).toMatchObject({ message: 'us-mx 3' });
});

test('a reload for sharing hands back the newest prices, and a failed one leaves the screen alone', async () => {
  const { result } = compare();
  const prices = { kind: 'ok', standing: [], promotional: [], older: [] };
  (fetchQuotes as jest.Mock).mockResolvedValueOnce(prices);
  await act(async () => expect(await result.current.reload()).toBe(prices));
  expect(result.current.result).toBe(prices);

  for (const bad of [{ kind: 'error', message: 'x' }, { ...prices, savedAt: '2026-12-30T00:00:00Z' }]) {
    (fetchQuotes as jest.Mock).mockResolvedValueOnce(bad);
    await act(async () => expect(await result.current.reload()).toBeNull());
    expect(result.current.result).toBe(prices);
  }
});
