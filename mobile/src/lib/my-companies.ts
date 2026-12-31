import { useSyncExternalStore } from 'react';

import { prefs } from '@/lib/prefs';

/**
 * The companies this person already sends with. Compare marks them and says how they stand
 * against the top price. Kept on this phone only: it's nobody else's business.
 */
let ids: readonly string[] | null = null;
const listeners = new Set<() => void>();

export function myCompanies(): readonly string[] {
  return (ids ??= prefs.myCompanies());
}

export function toggleMyCompany(id: string): boolean {
  const mine = myCompanies();
  const on = !mine.includes(id);
  ids = on ? [...mine, id] : mine.filter((x) => x !== id);
  prefs.setMyCompanies(ids);
  listeners.forEach((l) => l());
  return on;
}

export function useMyCompanies(): readonly string[] {
  return useSyncExternalStore(subscribe, myCompanies, myCompanies);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}

/**
 * How the company someone uses stands in a list already ranked by amount received: nothing
 * when none of theirs is priced here, and only their best one when several are.
 */
export function standing<Q extends { provider_id: string; amount_received: number }>(
  ranked: Q[],
  mine: readonly string[],
): { yours: Q; top: Q; less: number } | null {
  const yours = ranked.find((q) => mine.includes(q.provider_id));
  if (!yours || ranked.length < 2) return null;
  return { yours, top: ranked[0], less: ranked[0].amount_received - yours.amount_received };
}
