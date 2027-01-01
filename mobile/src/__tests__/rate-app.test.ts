import * as StoreReview from 'expo-store-review';

import { Linking, Platform } from 'react-native';

import {
  afterResult,
  APP_STORE_REVIEW,
  askForRating,
  EMPTY,
  noteResult,
  openStoreReview,
  PLAY_STORE,
  PLAY_STORE_WEB,
  QUIET_DAYS,
  shouldAsk,
  type RatingState,
} from '@/lib/rate-app';

let mockStored: string | null = null;
jest.mock('@/lib/prefs', () => ({
  prefs: { rating: () => mockStored, setRating: (v: string) => (mockStored = v) },
}));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.1.0' } }));
jest.mock('expo-store-review', () => ({ hasAction: jest.fn(async () => true), requestReview: jest.fn(async () => {}) }));

const day = (n: number) => new Date(2026, 11, n, 12);
const ready: RatingState = { ...EMPTY, results: 2, days: 2, lastDay: '2026-12-2' };

beforeEach(async () => {
  mockStored = null;
  // Uses up a result left over from the test before, as a fresh start of the app would.
  await askForRating();
  jest.clearAllMocks();
  (StoreReview.hasAction as jest.Mock).mockResolvedValue(true);
});

test('any number of results on one day is not enough', () => {
  const s = [1, 1, 1].reduce((acc, d) => afterResult(acc, day(d)), EMPTY);
  expect(s).toMatchObject({ results: 3, days: 1 });
  expect(shouldAsk(s, '1.1.0', day(1))).toBe(false);
});

test('two results on two days are', () => {
  const s = [1, 2].reduce((acc, d) => afterResult(acc, day(d)), EMPTY);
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
  noteResult();
  await askForRating();
  noteResult();
  await askForRating();
  expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
});

test('a phone that cannot show the sheet is asked again later', async () => {
  (StoreReview.hasAction as jest.Mock).mockResolvedValue(false);
  mockStored = JSON.stringify(ready);
  noteResult();
  await askForRating();
  expect(StoreReview.requestReview).not.toHaveBeenCalled();
  expect(JSON.parse(mockStored!).askedAt).toBeNull();
});

test('unreadable counts start over instead of breaking the app', () => {
  mockStored = 'not json';
  noteResult();
  expect(JSON.parse(mockStored!)).toMatchObject({ results: 1, days: 1 });
});

test('never asks as the app opens, only after a result in this run', async () => {
  jest.useFakeTimers({ now: day(2) });
  mockStored = JSON.stringify({ ...EMPTY, results: 5, days: 2, lastDay: '2026-12-2' });
  await askForRating();
  expect(StoreReview.requestReview).not.toHaveBeenCalled();
  noteResult();
  await askForRating();
  expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});

describe('the Rate row in Account', () => {
  const os = Platform.OS;
  afterEach(() => {
    Platform.OS = os;
    jest.restoreAllMocks();
  });

  test('opens the store page, never the rating sheet, and stops the sheet asking too', async () => {
    Platform.OS = 'ios';
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    mockStored = JSON.stringify(ready);
    await openStoreReview();
    expect(open).toHaveBeenCalledWith(APP_STORE_REVIEW);
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
    noteResult();
    await askForRating();
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
  });

  test('falls back to the web page on an Android phone without the Play Store', async () => {
    Platform.OS = 'android';
    const open = jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('no app')).mockResolvedValue(true);
    await openStoreReview();
    expect(open.mock.calls.map(([url]) => url)).toEqual([PLAY_STORE, PLAY_STORE_WEB]);
  });
});
