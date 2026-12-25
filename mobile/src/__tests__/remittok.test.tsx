import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import RemitTokScreen from '@/app/remittok';
import { LanguageProvider } from '@/i18n';
import { fullVideos, loadFeed, readFeed, shareLink, shorts, videoLength } from '@/lib/remittok';

const mockPush = jest.fn();
const mockOpenPage = jest.fn();
const mockPlayers: { src: string; play: jest.Mock; pause: jest.Mock; muted: boolean; currentTime: number; status: string }[] = [];
jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), canGoBack: () => true, back: jest.fn() },
  useFocusEffect: () => undefined,
  useLocalSearchParams: () => ({ start: 'clip-3' }),
}));
jest.mock('expo', () => ({ useEvent: (_p: unknown, _e: string, first: unknown) => first, useEventListener: () => undefined }));
jest.mock('expo-video', () => {
  const { useState } = jest.requireActual('react');
  return {
    VideoView: () => null,
    useVideoPlayer: (src: string, setup: (p: unknown) => void) =>
      useState(() => {
        const p = { src, play: jest.fn(), pause: jest.fn(), muted: false, currentTime: 0, status: 'readyToPlay' };
        setup(p);
        mockPlayers.push(p);
        return p;
      })[0],
  };
});
jest.mock('expo-image', () => ({ Image: () => null }));
jest.mock('expo-symbols', () => ({ SymbolView: () => null }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/prefs', () => ({ prefs: { language: () => null, setLanguage: () => undefined } }));
jest.mock('@/lib/links', () => ({ SITE: 'https://app.remitbridgelabs.org', openPage: (u: string) => mockOpenPage(u) }));

/** The real list this repo publishes, so a change to feed.py that the app can't read fails here. */
const published = JSON.parse(readFileSync(join(__dirname, '../../../site/videos/feed.json'), 'utf8'));
const good = published.videos.find((v: { video: string | null }) => v.video);

it('reads every video in the published list', () => {
  const videos = readFeed(published);
  expect(videos.map((v) => v.id)).toEqual(published.videos.map((v: { id: string }) => v.id));
  expect(shorts(videos).every((v) => v.tall && v.video)).toBe(true);
  expect(shorts(videos).length + fullVideos(videos).length).toBe(videos.length);
  expect(videos.every((v) => shareLink(v)?.startsWith('https://'))).toBe(true);
});

it('leaves out what it cannot show, and never plays a file from anywhere else', () => {
  expect(readFeed(null)).toEqual([]);
  expect(readFeed({ videos: [null, { id: 'x' }, { ...good, poster: 'https://elsewhere.example/p.jpg' }] })).toEqual([]);
  expect(readFeed({ videos: [{ ...good, video: 'https://elsewhere.example/v.mp4', links: {} }] })).toEqual([]);
  expect(readFeed({ videos: [{ ...good, blog: 9999 }] })[0].blog).toBeNull();
});

it('writes a length as minutes and seconds', () => {
  expect([19, 60, 177].map(videoLength)).toEqual(['0:19', '1:00', '2:57']);
});

it('opens on the video asked for, plays only that one, and pauses, mutes and lists the full videos', async () => {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => published })) as unknown as typeof fetch;
  await loadFeed();
  render(
    <LanguageProvider>
      <RemitTokScreen />
    </LanguageProvider>,
  );
  await act(async () => undefined);
  fireEvent(screen.UNSAFE_root.findAll((n) => typeof n.type === 'string' && !!n.props.onLayout)[0], 'layout', { nativeEvent: { layout: { height: 800 } } });
  const on = mockPlayers.find((p) => p.src.includes('clip-3'))!;
  expect(on.play).toHaveBeenCalled();
  expect(mockPlayers.filter((p) => p !== on).every((p) => !p.play.mock.calls.length)).toBe(true);

  fireEvent.press(screen.getByRole('button', { name: 'Pause: Scan an old receipt' }));
  expect(on.pause).toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Turn sound off' }));
  expect(on.muted).toBe(true);

  fireEvent.press(screen.getByRole('tab', { name: 'Full videos' }));
  fireEvent.press(screen.getByRole('button', { name: /^Play: The full RemitBridge demo/ }));
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/video/[id]', params: { id: 'demo' } });
  fireEvent.press(screen.getByRole('link', { name: /^Play: The RemitBridge Story/ }));
  expect(mockOpenPage).toHaveBeenCalledWith(expect.stringContaining('youtube.com'));
});
