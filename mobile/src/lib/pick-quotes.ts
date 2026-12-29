/**
 * Which price stands for each provider at an amount. Shared by Compare, the WhatsApp bot and
 * Remmy, so they can't list different providers for the same transfer.
 *
 * No imports, on purpose: the functions run on Deno, which can't resolve the app's "@/" paths.
 */

export interface PickableQuote {
  provider_id: string;
  payment_method: string;
  send_amount: number | string;
  is_promotional: boolean;
  is_older?: boolean;
  captured_at: string;
}

/**
 * How far above the checked amount a price still counts as checked at it: hand prices are
 * stored at the total paid, so $500 with a $1.99 fee on top is a $501.99 row (D142).
 */
const NEAR = 1.05;

/** 0 when checked at this amount; then the amounts below it; then the ones above. */
function step(q: PickableQuote, checked: number): number {
  const at = Number(q.send_amount);
  if (at >= checked && at < checked * NEAR) return 0;
  return at < checked ? 1 : 2;
}

/**
 * One price per provider and way of paying, for one of the checked amounts. A provider that
 * wasn't checked at it is still listed (D314), from the nearest amount it was checked at,
 * below first: the caller runs that fee and rate through the one formula and labels the
 * result as an estimate. A first-transfer offer is never carried to another amount, because
 * those offers have limits.
 *
 * In order: a current price over an older one, one checked at the amount, the nearest, the newest.
 */
export function pickQuotes<T extends PickableQuote>(rows: T[], checked: number): T[] {
  const best = new Map<string, T>();
  const better = (a: T, b: T) => {
    if (!!a.is_older !== !!b.is_older) return !a.is_older;
    const sa = step(a, checked);
    const sb = step(b, checked);
    if (sa !== sb) return sa < sb;
    const da = Math.abs(Number(a.send_amount) - checked);
    const db = Math.abs(Number(b.send_amount) - checked);
    if (da !== db) return da < db;
    return a.captured_at > b.captured_at;
  };
  for (const q of rows) {
    if (q.is_promotional && step(q, checked) !== 0) continue;
    const key = `${q.provider_id}|${q.payment_method}`;
    const held = best.get(key);
    if (!held || better(q, held)) best.set(key, q);
  }
  return [...best.values()];
}
