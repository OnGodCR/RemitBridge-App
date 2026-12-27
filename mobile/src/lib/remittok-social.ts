import { router } from 'expo-router';
import { useEffect, useSyncExternalStore } from 'react';
import { Alert } from 'react-native';

import type { Copy } from '@/i18n/en';
import { useAuth } from '@/lib/auth';
import { prefs } from '@/lib/prefs';
import { supabase } from '@/lib/supabase';

/**
 * Likes and comments on RemitTok (DECISIONS.md D281). Reading needs no account; liking and
 * commenting do, so one person is one like. Every rule (what can be posted, how often, who
 * can delete) is in the database's functions, and this file only asks and shows the answer.
 */
export interface Counts {
  likes: number;
  comments: number;
  liked: boolean;
}

export interface Comment {
  id: string;
  name: string;
  body: string;
  /** From RemitBridge Labs. */
  official: boolean;
  mine: boolean;
  created_at: string;
}

/** Why something was refused, as the database says it. Anything else is `failed`. */
const REFUSALS = ['contact', 'words', 'name', 'length', 'slow', 'banned', 'gone'] as const;
export type Refusal = (typeof REFUSALS)[number] | 'failed';

export const refusal = (message: string | undefined): Refusal => REFUSALS.find((r) => r === message) ?? 'failed';

const NONE: Counts = { likes: 0, comments: 0, liked: false };

// One copy for the whole app, so the scroll and a full video agree. Null until it has loaded:
// with no connection there are no buttons, rather than a zero that isn't true.
let counts: ReadonlyMap<string, Counts> | null = null;
let loadedFor: string | null | undefined;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const put = (next: ReadonlyMap<string, Counts> | null) => {
  counts = next;
  listeners.forEach((fn) => fn());
};
const change = (video: string, by: (was: Counts) => Counts) => {
  if (counts) put(new Map(counts).set(video, by(counts.get(video) ?? NONE)));
};

export async function loadCounts(user: string | null): Promise<void> {
  if (!supabase) return;
  loadedFor = user;
  const { data, error } = await supabase.rpc('remittok_counts');
  // Signed in or out while it was on its way: that load has the right answer, not this one.
  if (error || loadedFor !== user) return;
  type Row = Counts & { video_id: string };
  put(new Map(((data ?? []) as Row[]).map((r) => [r.video_id, { likes: Number(r.likes), comments: Number(r.comments), liked: r.liked }])));
}

/** Asked for once by a screen that shows them, and again when somebody signs in or out. */
export function useLoadCounts() {
  const { ready, session } = useAuth();
  const user = session?.user.id ?? null;
  useEffect(() => {
    if (ready) loadCounts(user).catch(() => undefined);
  }, [ready, user]);
}

/** One video's counts, or null when they aren't known. */
export function useCounts(video: string): Counts | null {
  const all = useSyncExternalStore(subscribe, () => counts);
  return all ? (all.get(video) ?? NONE) : null;
}

const saving = new Set<string>();

/** Shows at once, and goes back if it didn't save. False then. */
export async function setLike(video: string, on: boolean): Promise<boolean> {
  const was = counts?.get(video) ?? NONE;
  if (!supabase || saving.has(video) || was.liked === on) return true;
  saving.add(video);
  change(video, (c) => ({ ...c, liked: on, likes: Math.max(0, c.likes + (on ? 1 : -1)) }));
  const { data, error } = await supabase.rpc('remittok_like', { p_video: video, p_on: on });
  saving.delete(video);
  change(video, (c) => (error ? { ...c, liked: was.liked, likes: was.likes } : { ...c, liked: on, likes: Number(data) }));
  return !error;
}

export async function loadComments(video: string): Promise<{ comments: Comment[]; blocked: number } | null> {
  if (!supabase) return null;
  const signedIn = !!(await supabase.auth.getSession()).data.session;
  const [thread, blocked] = await Promise.all([
    supabase.rpc('remittok_thread', { p_video: video }),
    signedIn ? supabase.rpc('remittok_blocked') : null,
  ]);
  return thread.error ? null : { comments: (thread.data ?? []) as Comment[], blocked: Number(blocked?.data ?? 0) };
}

export async function postComment(video: string, name: string, body: string): Promise<Comment | Refusal> {
  if (!supabase) return 'failed';
  const { data, error } = await supabase.rpc('remittok_comment', { p_video: video, p_name: name, p_body: body });
  const comment = (data as Comment[] | null)?.[0];
  if (error || !comment) return refusal(error?.message);
  if (!comment.official) prefs.setCommentName(comment.name);
  change(video, (c) => ({ ...c, comments: c.comments + 1 }));
  return comment;
}

async function ask(fn: string, args?: Record<string, string>): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc(fn, args);
  return !error;
}

export async function deleteComment(video: string, id: string): Promise<boolean> {
  const ok = await ask('remittok_delete', { p_comment: id });
  if (ok) change(video, (c) => ({ ...c, comments: Math.max(0, c.comments - 1) }));
  return ok;
}
export const reportComment = (id: string) => ask('remittok_report', { p_comment: id });
export const blockAuthor = (id: string) => ask('remittok_block', { p_comment: id });
export const unblockAll = () => ask('remittok_unblock_all');

/** 950, 1.2K, 34K, 1.1M: short enough to sit under a button. */
export function shortCount(n: number): string {
  if (n < 1000) return String(n);
  const [value, unit] = n < 1_000_000 ? [n / 1000, 'K'] : [n / 1_000_000, 'M'];
  // Rounded down, so a count never says more than there are.
  return `${value < 10 ? (Math.floor(value * 10) / 10).toString() : Math.floor(value)}${unit}`;
}

/** What someone signed out sees when they like or comment. `leave` closes what's in the way. */
export function askToSignIn(copy: Copy, leave?: () => void) {
  const r = copy.remittok;
  Alert.alert(r.signInTitle, r.signInBody, [
    { text: r.notNow, style: 'cancel' },
    {
      text: r.signIn,
      onPress: () => {
        leave?.();
        router.push('/sign-in');
      },
    },
  ]);
}
