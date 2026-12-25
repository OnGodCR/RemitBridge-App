import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { postById } from '@/data/blog';
import { openPage, SITE } from '@/lib/links';

/**
 * RemitTok (DECISIONS.md D246): our own videos, and nothing else, to scroll through. The list
 * is site/videos/feed.json, which marketing/dashboard/feed.py writes from posts that are
 * already up, so a new video shows up here with no app update. The files are on our own site:
 * watching one tells no video platform who's watching.
 */
export const FEED_URL = `${SITE}/videos/feed.json`;

export interface Video {
  id: string;
  title: string;
  /** A sentence or two about it, or ''. */
  line: string;
  /** YYYY-MM-DD, the day it went up. */
  date: string;
  seconds: number;
  /** Phone-shaped, so it belongs in the scroll. The rest are under Full videos. */
  tall: boolean;
  /** It teaches something, so Learn shows it too. */
  learn: boolean;
  /** The blog post it explains, if any. */
  blog: number | null;
  /** Null when it only plays on YouTube. */
  video: string | null;
  poster: string;
  links: Partial<Record<'tiktok' | 'youtube' | 'instagram' | 'facebook', string>>;
}

const ours = (v: unknown): v is string => typeof v === 'string' && v.startsWith(`${SITE}/videos/`);
const web = (v: unknown): v is string => typeof v === 'string' && v.startsWith('https://');

/** The list as it arrived, keeping only entries this version of the app can show. */
export function readFeed(json: unknown): Video[] {
  const videos = (json as { videos?: unknown } | null)?.videos;
  if (!Array.isArray(videos)) return [];
  return videos.flatMap((v): Video[] => {
    if (!v || typeof v.id !== 'string' || typeof v.title !== 'string' || !ours(v.poster)) return [];
    const links = Object.fromEntries(Object.entries(v.links ?? {}).filter(([, url]) => web(url))) as Video['links'];
    const video = ours(v.video) ? v.video : null;
    if (!video && !links.youtube) return [];
    return [
      {
        id: v.id,
        title: v.title,
        line: typeof v.line === 'string' ? v.line : '',
        date: typeof v.date === 'string' ? v.date : '',
        seconds: Number.isFinite(v.seconds) ? v.seconds : 0,
        tall: v.tall === true,
        learn: v.learn === true,
        blog: typeof v.blog === 'number' && postById(v.blog) ? v.blog : null,
        video,
        poster: v.poster,
        links,
      },
    ];
  });
}

/** The ones to scroll through: phone-shaped, and playable here. */
export const shorts = (videos: Video[]) => videos.filter((v) => v.tall && v.video);
export const fullVideos = (videos: Video[]) => videos.filter((v) => !v.tall || !v.video);

/** 177 → "2:57". */
export const videoLength = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}`;

/** Where people outside the app can watch it. */
export const shareLink = (v: Video) => v.links.youtube ?? v.links.tiktok ?? v.links.instagram ?? v.links.facebook ?? null;

/** Opens a video where it plays best: the scroll, the full player, or YouTube. */
export function openVideo(v: Video) {
  if (!v.video) openPage(v.links.youtube!);
  else if (v.tall) router.push({ pathname: '/remittok', params: { start: v.id } });
  else router.push({ pathname: '/video/[id]', params: { id: v.id } });
}

// Loaded once and kept while the app is open, then refreshed quietly each time a screen asks.
let kept: Video[] | null = null;
let loading: Promise<Video[]> | null = null;

export function loadFeed(): Promise<Video[]> {
  loading ??= (async () => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 15_000);
    try {
      const res = await fetch(FEED_URL, { signal: stop.signal });
      if (!res.ok) throw new Error(`feed ${res.status}`);
      kept = readFeed(await res.json());
      return kept;
    } finally {
      clearTimeout(timer);
      loading = null;
    }
  })();
  return loading;
}

/** The videos, newest first. `failed` only when there's nothing kept to show instead. */
export function useRemitTok(): { videos: Video[] | null; failed: boolean; retry: () => void } {
  const [videos, setVideos] = useState(kept);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let here = true;
    loadFeed().then(
      // Keep the list someone is already scrolling: swapping it would move the video under their thumb.
      (list) => here && setVideos((now) => (now?.length ? now : list)),
      () => here && setFailed(true),
    );
    return () => {
      here = false;
    };
  }, [tries]);
  const retry = useCallback(() => {
    setFailed(false);
    setTries((n) => n + 1);
  }, []);
  return { videos, failed: failed && !videos, retry };
}
