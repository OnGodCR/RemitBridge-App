/**
 * The kinds of alert against a database that has them, and one that doesn't yet (D326): the
 * app may reach phones before the migration is applied, and target alerts must keep working.
 */
import { alertKindsReady, createAlert, fetchAlerts } from '@/lib/rate-alerts';

const missing = { code: '42703', message: 'column rate_alerts.kind does not exist' };
let mockHasKind = true;
const mockInserted: Record<string, unknown>[] = [];
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u' } } } }) },
    from: () => ({
      select: (columns: string) => {
        const answer = Promise.resolve(columns.includes('kind') && !mockHasKind ? { data: null, error: missing } : { data: [{ id: 1, columns }], error: null });
        return { order: () => answer, limit: () => answer };
      },
      insert: (row: Record<string, unknown>) => {
        mockInserted.push(row);
        return Promise.resolve({ error: null });
      },
    }),
  },
}));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('expo-notifications', () => ({
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: async () => ({ granted: true }),
  requestPermissionsAsync: async () => ({ granted: true }),
  getExpoPushTokenAsync: async () => ({ data: 'ExponentPushToken[abcdefghijklmnop]' }),
  AndroidImportance: {},
}));
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { extra: { eas: { projectId: 'x' } } } } }));

const base = { funding: 'bank_account', routeId: 'us-in', amount: 500, method: 'bank_deposit', target: 47000, language: 'en' } as unknown as Parameters<typeof createAlert>[0];

beforeEach(() => {
  mockHasKind = true;
  mockInserted.length = 0;
});

test('a new database: the kinds are offered and read', async () => {
  expect(await alertKindsReady()).toBe(true);
  expect(((await fetchAlerts()) as unknown as { columns: string }[])[0].columns).toMatch(/kind/);
  expect(await createAlert({ ...base, kind: 'new_leader' })).toBe('on');
  expect(mockInserted[0]).toMatchObject({ kind: 'new_leader', target_received: 47000 });
});

test('an old database: no kinds, and target alerts are read and made as before', async () => {
  mockHasKind = false;
  expect(await alertKindsReady()).toBe(false);
  expect(((await fetchAlerts()) as unknown as { columns: string }[])[0].columns).not.toMatch(/kind/);
  expect(await createAlert({ ...base, kind: 'target' })).toBe('on');
  expect(mockInserted[0]).not.toHaveProperty('kind');
});
