import * as StoreReview from 'expo-store-review';

import { afterResult, askForRating, EMPTY, noteResult, QUIET_DAYS, shouldAsk, type RatingState } from '@/lib/rate-app';

let mockStored: string | null = null;
jest.mock('@/lib/prefs', () => ({
  prefs: { rating: () => mockStored, setRating: (v: string) => (mockStored = v) },
}));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.1.0' } }));
jest.mock('expo-store-review', () => ({ hasAction: jest.fn(async () => true), requestReview: jest.fn(async () => {}) }));

const day = (n: number) => new Date(2026, 11, n, 12);
const ready: RatingState = { ...EMPTY, results: 3, days: 2, lastDay: '2026-12-2' };

beforeEach(() => {
  mockStored = null;
  jest.clearAllMocks();
  (StoreReview.hasAction as jest.Mock).mockResolvedValue(true);
});

test('three results on one day are not enough', () => {
  const s = [1, 1, 1].reduce((acc, d) => afterResult(acc, day(d)), EMPTY);
  expect(s).toMatchObject({ results: 3, days: 1 });
  expect(shouldAsk(s, '1.1.0', day(1))).toBe(false);
});

test('three results across two days are', () => {
  const s = [1, 1, 2].reduce((acc, d) => afterResult(acc, day(d)), EMPTY);
  expect(shouldAsk(s, '1.1.0', day(2))).toBe(true);
});

test('once per version, and never twice within the quiet time', () => {
  const asked = { ...ready, askedAt: day(1).getTime(), askedVersion: '1.1.0' };
  const later = new Date(day(1).getTime() + QUIET_DAYS * 24 * 60 * 60 * 1000);
  expect(shouldAsk(asked, '1.1.0', later)).toBe(false);
  expect(shouldAsk(asked, '1.2.0', day(20))).toBe(false);
  expect(shouldAsk(asked, '1.2.0', later)).toBe(true);
});

test('asks once, then stays quiet', async () => {
  mockStored = JSON.stringify(ready);
  await askForRating();
  await askForRating();
  expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
});

test('a phone that cannot show the sheet is asked again later', async () => {
  (StoreReview.hasAction as jest.Mock).mockResolvedValue(false);
  mockStored = JSON.stringify(ready);
  await askForRating();
  expect(StoreReview.requestReview).not.toHaveBeenCalled();
  expect(JSON.parse(mockStored!).askedAt).toBeNull();
});

test('unreadable counts start over instead of breaking the app', () => {
  mockStored = 'not json';
  noteResult();
  expect(JSON.parse(mockStored!)).toMatchObject({ results: 1, days: 1 });
});
