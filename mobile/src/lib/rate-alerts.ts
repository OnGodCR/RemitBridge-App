import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { FundingMethod } from '@remitbridge/formula';

import type { LatestQuote } from '@/lib/quotes';
import type { DeliveryMethod } from '@/lib/routes';
import { supabase } from '@/lib/supabase';

/**
 * Rate alerts (DECISIONS.md D34, D113): "tell me when $500 to India gets at least
 * ₹47,600". Kept in `rate_alerts` with the account (RLS: owner only, at most ten, deleted
 * with the account), with this phone's Expo push token. The "Rate alerts" workflow checks
 * them after every price update and sends at most one notification a day per alert.
 */
export type AlertKind = 'target' | 'two_week_best' | 'new_leader' | 'fortnightly';
export const ALERT_KINDS: AlertKind[] = ['target', 'two_week_best', 'new_leader', 'fortnightly'];

export interface RateAlert {
  id: number;
  route_id: string;
  send_amount: number;
  delivery_method: DeliveryMethod;
  /** What was asked for; for any kind but 'target', the best price when it was made. */
  target_received: number;
  /** Missing until the alert kinds migration is applied (D326): then every alert is a target. */
  kind?: AlertKind;
  /** A phone notification, or a WhatsApp message to the linked chat (D139). */
  channel: AlertChannel;
  created_at: string;
}

export type AlertChannel = 'push' | 'whatsapp';

export type TokenResult = { ok: true; token: string } | { ok: false; reason: 'denied' | 'unavailable' };

/** Asks for permission (only when someone turns an alert on) and gets this phone's token. */
export async function pushToken(): Promise<TokenResult> {
  try {
    let { granted } = await Notifications.getPermissionsAsync();
    if (!granted) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return { ok: false, reason: 'denied' };
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('rate-alerts', {
        name: 'Rate alerts',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
    const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return { ok: true, token: data };
  } catch {
    // A simulator, or a build without push set up, has no token to give.
    return { ok: false, reason: 'unavailable' };
  }
}

export type CreateResult = 'on' | 'signed_out' | 'denied' | 'unavailable' | 'limit' | 'not_linked' | 'error';

export async function createAlert(a: {
  routeId: string;
  amount: number;
  method: DeliveryMethod;
  funding: FundingMethod;
  target: number;
  language: string;
  kind?: AlertKind;
  channel?: AlertChannel;
}): Promise<CreateResult> {
  if (!supabase) return 'error';
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return 'signed_out';
  // WhatsApp needs no permission on this phone: the message goes to the linked chat.
  const whatsapp = a.channel === 'whatsapp';
  const token = whatsapp ? null : await pushToken();
  if (token && !token.ok) return token.reason;
  const { error } = await supabase.from('rate_alerts').insert({
    user_id: userId,
    route_id: a.routeId,
    send_amount: a.amount,
    delivery_method: a.method,
    payment_method: a.funding,
    target_received: a.target,
    // Left out for a target, which is what a database without the column makes anyway.
    ...(a.kind && a.kind !== 'target' ? { kind: a.kind } : {}),
    channel: whatsapp ? 'whatsapp' : 'push',
    push_token: token?.ok ? token.token : null,
    language: ['en', 'es', 'hi', 'tl', 'vi'].includes(a.language) ? a.language : 'en',
  });
  if (!error) return 'on';
  if (error.message.includes('link WhatsApp first')) return 'not_linked';
  return error.message.includes('at most 10') ? 'limit' : 'error';
}

/** Whether the database knows the kinds beyond a target yet (D326). Until it does, they aren't offered. */
export async function alertKindsReady(): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('rate_alerts').select('kind').limit(1);
  // 42501: signed out, so not allowed to read alerts. Postgres looks for the column first, so it's there.
  return !error || error.code === '42501';
}

export async function fetchAlerts(): Promise<RateAlert[] | null> {
  if (!supabase) return null;
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) return null;
  const read = (columns: string) => supabase!.from('rate_alerts').select(columns).order('created_at', { ascending: false });
  const columns = 'id, route_id, send_amount, delivery_method, target_received, channel, created_at';
  let { data, error } = await read(`${columns}, kind`);
  // 42703, no such column: the alert kinds migration isn't applied yet.
  if (error?.code === '42703') ({ data, error } = await read(columns));
  return error ? null : (data as unknown as RateAlert[]);
}

export async function deleteAlert(id: number): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('rate_alerts').delete().eq('id', id);
  return !error;
}

/**
 * The best price an alert can start from, or null when no alert could fire (D316). It has to
 * be one that due_rate_alerts() will count again: checked by the engine itself, at exactly
 * this amount. Compare lists more than that: hand-checked prices of any age, and providers
 * worked out from another amount, whose amount_received isn't even for this one. A target
 * set just above one of those may never be reached.
 */
export function alertStart(quotes: LatestQuote[], amount: number, funding: FundingMethod): LatestQuote | null {
  return quotes
    .filter(
      (q) =>
        q.payment_method === funding &&
        Number(q.send_amount) === amount &&
        q.source !== 'manual' &&
        !q.is_promotional &&
        !q.is_older,
    )
    .reduce<LatestQuote | null>((top, q) => (!top || Number(q.amount_received) > Number(top.amount_received) ? q : top), null);
}

/** A sensible step for the target: ₹100 near ₹47,000, MXN 10 near MXN 8,500. */
export function targetStep(best: number): number {
  return Math.max(1, 10 ** (Math.floor(Math.log10(Math.max(best, 1))) - 2));
}

/** Where a new alert starts: a little above the best price now, on a round step. */
export function startingTarget(best: number): number {
  const step = targetStep(best);
  return Math.ceil((best * 1.005) / step) * step;
}
