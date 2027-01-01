import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { fetchQuotes, type QuotesResult } from '@/lib/quotes';
import type { DeliveryMethod, Route } from '@/lib/routes';
import { track } from '@/lib/track';

const REFETCH_AFTER_MS = 2 * 60 * 1000;

/**
 * The prices for a route, amount and method. Fetched for the checked amount at or below
 * what was typed, so typing only refetches when it crosses into another checked amount.
 * Nothing is fetched for a route we don't cover. Prices are checked every few hours, so
 * coming back to the tab or the app refetches quietly when the last load is over
 * REFETCH_AFTER_MS old; otherwise a screen left open would keep showing old prices.
 *
 * There is room for one answer, so one that arrives after the route, amount or method has
 * changed is dropped. Kept, it would replace the new route's prices and leave Compare loading.
 */
export function useQuotes(route: Route | undefined, checked: number, method: DeliveryMethod) {
  const [loaded, setLoaded] = useState<{ key: string; result: QuotesResult } | null>(null);
  const [refreshingKey, setRefreshingKey] = useState<string | null>(null);
  const key = route ? `${route.id}|${checked}|${method}` : null;
  const loadedAt = useRef(0);
  const onScreen = useRef(key);

  useEffect(() => {
    onScreen.current = key;
    // The new choice hasn't loaded yet, so there's nothing for refetchIfOld to renew.
    loadedAt.current = 0;
    if (!route || !key) return;
    let live = true;
    fetchQuotes(route.id, checked, method).then((r) => {
      if (!live) return;
      setLoaded({ key, result: r });
      loadedAt.current = Date.now();
      // Metrics (D31): the choice and how many prices came back, never the amount typed.
      track('comparison_run', {
        route: route.id,
        checked_amount: checked,
        method,
        quotes: r.kind === 'ok' ? r.standing.length : 0,
      });
    });
    return () => {
      live = false;
    };
  }, [key, route, checked, method]);

  const refresh = async () => {
    if (!route || !key) return;
    setRefreshingKey(key);
    const result = await fetchQuotes(route.id, checked, method);
    setRefreshingKey((k) => (k === key ? null : k));
    if (onScreen.current !== key) return;
    setLoaded({ key, result });
    loadedAt.current = Date.now();
  };

  /**
   * The newest prices, for sharing (D343). Null when they couldn't be loaded, or when the
   * choice changed meanwhile. A failure leaves what's on screen alone.
   */
  const reload = async (): Promise<QuotesResult | null> => {
    if (!route || !key) return null;
    const result = await fetchQuotes(route.id, checked, method);
    if (onScreen.current !== key || result.kind !== 'ok' || result.savedAt) return null;
    setLoaded({ key, result });
    loadedAt.current = Date.now();
    return result;
  };

  const refetchIfOld = useCallback(() => {
    if (!route || !key || !loadedAt.current || Date.now() - loadedAt.current < REFETCH_AFTER_MS) return;
    loadedAt.current = Date.now();
    fetchQuotes(route.id, checked, method).then((result) => {
      if (onScreen.current === key) setLoaded({ key, result });
    });
  }, [key, route, checked, method]);

  useFocusEffect(refetchIfOld);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refetchIfOld());
    return () => sub.remove();
  }, [refetchIfOld]);

  return { result: key && loaded?.key === key ? loaded.result : null, refresh, reload, refreshing: key !== null && refreshingKey === key };
}
