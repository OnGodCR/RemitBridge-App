import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import RemitTokScreen from '@/app/remittok';
import { LanguageProvider } from '@/i18n';
import { fullVideos, loadFeed, readFeed, shareLink, shorts, videoLength } from '@/lib/remittok';
import { refusal, shortCount } from '@/lib/remittok-social';

const mockPush = jest.fn();
const mockOpenPage = jest.fn();
const mockPlayers: { src: string; play: jest.Mock; pause: jest.Mock; muted: boolean; playbackRate: number; currentTime: number; status: string; going: boolean }[] = [];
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
        let rate = 1;
        const p = {
          src,
          going: false,
          play: jest.fn(() => void (p.going = true)),
          pause: jest.fn(() => void (p.going = false)),
          muted: false,
          // As on an iPhone, where giving a player a speed also starts it, paused or not.
          get playbackRate() {
            return rate;
          },
          set playbackRate(to: number) {
            rate = to;
            p.going = true;
          },
          currentTime: 0,
          status: 'readyToPlay',
        };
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
jest.mock('@/lib/prefs', () => ({ prefs: { language: () => null, setLanguage: () => undefined, commentName: () => null, setCommentName: () => undefined } }));
let mockSession: { user: { id: string } } | null = null;
jest.mock('@/lib/auth', () => ({ useAuth: () => ({ ready: true, session: mockSession }) }));
jest.mock('@/lib/admin', () => ({ useIsAdmin: () => false }));
const mockRpc = jest.fn();
jest.mock('@/lib/supabase', () => ({
  supabase: { rpc: (...a: unknown[]) => mockRpc(...a), auth: { getSession: async () => ({ data: { session: mockSession } }) } },
}));
beforeEach(() => {
  mockSession = null;
  mockPlayers.length = 0;
  // As it is before the database functions are there: no counts, so no like or comment button.
  mockRpc.mockReset().mockResolvedValue({ data: null, error: { message: 'no such function' } });
});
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

const open = async () => {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => published })) as unknown as typeof fetch;
  await loadFeed();
  render(
    <LanguageProvider>
      <RemitTokScreen />
    </LanguageProvider>,
  );
  await act(async () => undefined);
  fireEvent(screen.UNSAFE_root.findAll((n) => typeof n.type === 'string' && !!n.props.onLayout)[0], 'layout', { nativeEvent: { layout: { height: 800 } } });
  return mockPlayers.find((p) => p.src.includes('clip-3'))!;
};

it('plays at 2x while held down, and goes back when let go', async () => {
  const on = await open();
  const video = () => screen.getByRole('button', { name: 'Pause: Scan an old receipt' });
  // No counts from the database, so nothing to like or comment on.
  expect(screen.queryByRole('button', { name: /^Like/ })).toBeNull();
  fireEvent(video(), 'longPress');
  expect(on.playbackRate).toBe(2);
  expect(screen.getByText('2x speed')).toBeTruthy();
  fireEvent(video(), 'pressOut');
  expect(on.playbackRate).toBe(1);
  expect(screen.queryByText('2x speed')).toBeNull();
  expect(on.pause).not.toHaveBeenCalled();
  // The same for a screen reader, which can't hold.
  fireEvent(video(), 'accessibilityAction', { nativeEvent: { actionName: 'speed' } });
  expect(on.playbackRate).toBe(2);
});

it('never has two videos going at once, on opening, on scrolling or after 2x', async () => {
  const on = await open();
  const going = () => mockPlayers.filter((p) => p.going).map((p) => p.src);
  // The list draws the neighbours only once it knows its size and where it is.
  const scroll = async (page: number) => {
    const list = screen.UNSAFE_root.findAll((n) => typeof n.type === 'string' && !!n.props.onScroll)[0];
    fireEvent(list, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } } });
    fireEvent(list, 'contentSizeChange', 400, 80000);
    fireEvent.scroll(list, { nativeEvent: { contentOffset: { x: 0, y: 800 * page }, contentSize: { height: 80000, width: 400 }, layoutMeasurement: { height: 800, width: 400 } } });
    await act(() => new Promise((done) => setTimeout(done, 120)));
  };
  const at = shorts(readFeed(published)).findIndex((v) => v.id === 'clip-3');
  const to = at ? at - 1 : 1;
  await scroll(at);
  expect(mockPlayers.length).toBeGreaterThan(1);
  expect(going()).toEqual([on.src]);

  await scroll(to);
  const next = shorts(readFeed(published))[to];
  expect(going()).toEqual([next.video]);

  const video = () => screen.getByRole('button', { name: `Pause: ${next.title}` });
  fireEvent(video(), 'longPress');
  fireEvent(video(), 'pressOut');
  expect(going()).toEqual([next.video]);
  fireEvent.press(video());
  expect(going()).toEqual([]);
});

/** The database, as far as this screen can tell. */
const database = (extra: Record<string, unknown> = {}) =>
  mockRpc.mockImplementation(async (fn: string) => {
    const answers: Record<string, unknown> = {
      remittok_counts: [{ video_id: 'clip-3', likes: 1200, comments: 1, liked: false }],
      remittok_thread: [{ id: 'c1', name: 'Test name', body: 'Test comment one', official: false, mine: false, created_at: '2026-12-26T18:00:00Z' }],
      remittok_blocked: 0,
      remittok_like: 1201,
      ...extra,
    };
    const answer = answers[fn];
    return answer instanceof Error ? { data: null, error: { message: answer.message } } : { data: answer, error: null };
  });

it('shows the counts, and asks someone signed out to sign in rather than counting them', async () => {
  database();
  const ask = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await open();
  expect(screen.getByText('1.2K')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Like. 1200 likes so far' }));
  expect(ask).toHaveBeenCalledWith('Sign in to like and comment', expect.any(String), expect.any(Array));
  expect(mockRpc).not.toHaveBeenCalledWith('remittok_like', expect.anything());
});

it('likes on a double tap, never twice, and takes it back from the heart', async () => {
  mockSession = { user: { id: 'u1' } };
  database();
  const on = await open();
  const video = screen.getByRole('button', { name: 'Pause: Scan an old receipt' });
  fireEvent.press(video);
  await act(async () => void fireEvent.press(video));
  expect(mockRpc).toHaveBeenCalledWith('remittok_like', { p_video: 'clip-3', p_on: true });
  expect(on.pause).not.toHaveBeenCalled();
  fireEvent.press(video);
  await act(async () => void fireEvent.press(video));
  expect(mockRpc.mock.calls.filter(([fn]) => fn === 'remittok_like')).toHaveLength(1);
  await act(async () => void fireEvent.press(screen.getByRole('button', { name: 'Like. 1201 likes so far' })));
  expect(mockRpc).toHaveBeenLastCalledWith('remittok_like', { p_video: 'clip-3', p_on: false });
});

it('puts a like back when it didn’t save', async () => {
  mockSession = { user: { id: 'u1' } };
  database({ remittok_like: new Error('slow') });
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await open();
  await act(async () => void fireEvent.press(screen.getByRole('button', { name: 'Like. 1200 likes so far' })));
  expect(screen.getByRole('button', { name: 'Like. 1200 likes so far' }).props.accessibilityState.selected).toBe(false);
});

it('reads comments, says why one was refused, and posts one', async () => {
  mockSession = { user: { id: 'u1' } };
  database({ remittok_comment: new Error('contact') });
  await open();
  await act(async () => void fireEvent.press(screen.getByRole('button', { name: '1 comment' })));
  expect(screen.getByText('Test comment one')).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText('Name to show on your comment'), 'Test writer');
  fireEvent.changeText(screen.getByLabelText('Add a comment'), 'call 206 555 0123');
  await act(async () => void fireEvent.press(screen.getByRole('button', { name: 'Post comment' })));
  expect(screen.getByText(/^Take out the link/)).toBeTruthy();
  database({ remittok_comment: [{ id: 'c2', name: 'Test writer', body: 'Test comment two', official: false, mine: true, created_at: '2026-12-26T19:00:00Z' }] });
  await act(async () => void fireEvent.press(screen.getByRole('button', { name: 'Post comment' })));
  expect(screen.getByText('Test comment two')).toBeTruthy();
  expect(screen.getByText('2 comments')).toBeTruthy();
});

it('shortens a count without rounding it up', () => {
  expect([0, 999, 1000, 1290, 12_900, 999_999, 1_250_000].map(shortCount)).toEqual(['0', '999', '1K', '1.2K', '12K', '999K', '1.2M']);
  expect(refusal('contact')).toBe('contact');
  expect(refusal('permission denied')).toBe('failed');
});
