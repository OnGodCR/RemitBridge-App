import * as StoreReview from 'expo-store-review';
import Constants from 'expo-constants';
import { Linking, Platform } from 'react-native';

import { prefs } from '@/lib/prefs';

/**
 * Asks for a store rating with the phone's own rating sheet (DECISIONS.md D213).
 *
 * Only people who have got something out of the app are asked: they've opened a price or
 * read a receipt result on at least MIN_RESULTS occasions, across two different days, and
 * one of those was since the app was last started, because Apple says never to ask as it
 * opens (D339). It's
 * asked at most once per app version and never twice within QUIET_DAYS. There's no question
 * of our own first ("do you like it?"), which both stores forbid, and nothing is offered in
 * return. Apple and Google also cap how often the sheet appears, and never say whether it did.
 *
 * The counts stay on the phone.
 */
export const MIN_RESULTS = 2;
export const MIN_DAYS = 2;
export const QUIET_DAYS = 120;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface RatingState {
  /** Prices opened and receipt results read. */
  results: number;
  /** Different days those happened on, counted up to MIN_DAYS. */
  days: number;
  /** The last of those days, as YYYY-MM-DD. */
  lastDay: string | null;
  /** When the sheet was last asked for, in ms, and on which version. */
  askedAt: number | null;
  askedVersion: string | null;
}

export const EMPTY: RatingState = { results: 0, days: 0, lastDay: null, askedAt: null, askedVersion: null };

function dayOf(now: Date): string {
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

export function afterResult(s: RatingState, now: Date): RatingState {
  const today = dayOf(now);
  return {
    ...s,
    results: s.results + 1,
    days: s.lastDay === today ? s.days : Math.min(s.days + 1, MIN_DAYS),
    lastDay: today,
  };
}

export function shouldAsk(s: RatingState, version: string, now: Date): boolean {
  if (s.results < MIN_RESULTS || s.days < MIN_DAYS) return false;
  if (s.askedVersion === version) return false;
  return s.askedAt === null || now.getTime() - s.askedAt >= QUIET_DAYS * DAY_MS;
}

function read(): RatingState {
  try {
    return { ...EMPTY, ...(JSON.parse(prefs.rating() ?? '{}') as Partial<RatingState>) };
  } catch {
    return EMPTY;
  }
}

/** Whether there's been a result since the app started, or since the last chance to ask. */
let justHelped = false;

/** Someone opened a price or read a receipt result. */
export function noteResult(): void {
  justHelped = true;
  prefs.setRating(JSON.stringify(afterResult(read(), new Date())));
}

/**
 * Asks, if it's time. Called when someone comes back to Compare, so it never covers a
 * price or a receipt they're still reading. A failure is ignored: it's only a rating.
 */
export async function askForRating(): Promise<void> {
  if (!justHelped) return;
  justHelped = false;
  const version = Constants.expoConfig?.version ?? '0';
  const now = new Date();
  const state = read();
  if (!shouldAsk(state, version, now)) return;
  try {
    if (!(await StoreReview.hasAction())) return;
    prefs.setRating(JSON.stringify({ ...state, askedAt: now.getTime(), askedVersion: version }));
    await StoreReview.requestReview();
  } catch {
    // Nothing to tell the person.
  }
}

/** Our page in each store, open at the place to write a review where the store allows it. */
export const APP_STORE_REVIEW = 'https://apps.apple.com/app/id6828251107?action=write-review';
export const PLAY_STORE = 'market://details?id=org.remitbridgelabs.app';
export const PLAY_STORE_WEB = 'https://play.google.com/store/apps/details?id=org.remitbridgelabs.app';

/**
 * The "Rate RemitBridge" row in Account. It opens the store itself, not the rating sheet:
 * both stores say a button must never open the sheet, because it may not appear. Everyone
 * gets the same row, and whoever uses it isn't asked again for QUIET_DAYS.
 */
export async function openStoreReview(): Promise<void> {
  prefs.setRating(
    JSON.stringify({ ...read(), askedAt: Date.now(), askedVersion: Constants.expoConfig?.version ?? '0' }),
  );
  if (Platform.OS === 'ios') {
    await Linking.openURL(APP_STORE_REVIEW).catch(() => undefined);
    return;
  }
  // A phone without the Play Store app can still open the page in a browser.
  await Linking.openURL(PLAY_STORE).catch(() => Linking.openURL(PLAY_STORE_WEB).catch(() => undefined));
}
