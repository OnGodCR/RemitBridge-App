/**
 * Tapping a rate alert with the app closed opens Compare on its route, amount and method. The
 * tap is read before any screen exists, while the fonts and the stored session still load, and
 * the router has to hold it until then. This runs the app's real root layout and tabs, so an
 * Expo upgrade that stops holding it fails here instead of on a phone.
 */
import * as Notifications from 'expo-notifications';
import { useLocalSearchParams } from 'expo-router';
import { act, renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';

import TabsLayout from '@/app/(tabs)/_layout';
import RootLayout from '@/app/_layout';

let mockFontsLoaded: () => void;
let mockSessionRead: () => void;
jest.mock('@expo-google-fonts/plus-jakarta-sans', () => ({
  useFonts: () => {
    const { useEffect, useState } = jest.requireActual('react');
    const [loaded, setLoaded] = useState(false);
    useEffect(() => {
      mockFontsLoaded = () => setLoaded(true);
    }, []);
    return [loaded, null];
  },
}));
jest.mock('@expo-google-fonts/hind', () => ({}));
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: () =>
        new Promise((resolve) => {
          mockSessionRead = () => resolve({ data: { session: null } });
        }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: jest.fn() } } }),
    },
  },
}));
jest.mock('@/lib/prefs', () => ({
  prefs: { onboarded: () => true, language: () => null, setLanguage: () => undefined },
}));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/admin', () => ({ useIsAdmin: () => false }));
jest.mock('@/lib/learn-sync', () => ({ syncLearnProgress: jest.fn() }));
jest.mock('@/lib/orientation', () => ({ keepPhonesUpright: jest.fn() }));
jest.mock('@/components/remmy', () => ({ RemmyButton: () => null }));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getLastNotificationResponse: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

const TAP = {
  notification: { request: { content: { data: { route: 'us-mx', amount: 500, method: 'cash_pickup' } } } },
};

function Compare() {
  const p = useLocalSearchParams();
  return <Text testID="compare">{`${p.route} ${p.amount} ${p.method}`}</Text>;
}
const Other = () => null;

const openApp = () =>
  renderRouter({
    _layout: RootLayout,
    '(tabs)/_layout': TabsLayout,
    '(tabs)/index': Compare,
    '(tabs)/scan': Other,
    '(tabs)/whatsapp': Other,
    '(tabs)/tools': Other,
    '(tabs)/learn': Other,
  });

// The root layout names every screen in the app, and the router warns about each one left out here.
beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

test('the tap that opened the app', async () => {
  (Notifications.getLastNotificationResponse as jest.Mock).mockReturnValue(TAP);
  openApp();
  await act(async () => mockFontsLoaded());
  expect(screen.queryByTestId('compare')).toBeNull();
  await act(async () => mockSessionRead());
  expect(screen.getByTestId('compare')).toHaveTextContent('us-mx 500 cash_pickup');
});

test('a tap that arrives while the app is still starting', async () => {
  (Notifications.getLastNotificationResponse as jest.Mock).mockReturnValue(null);
  openApp();
  await act(async () => mockFontsLoaded());
  const [arrives] = (Notifications.addNotificationResponseReceivedListener as jest.Mock).mock.lastCall;
  await act(async () => arrives(TAP));
  expect(screen.queryByTestId('compare')).toBeNull();
  await act(async () => mockSessionRead());
  expect(screen.getByTestId('compare')).toHaveTextContent('us-mx 500 cash_pickup');
});
