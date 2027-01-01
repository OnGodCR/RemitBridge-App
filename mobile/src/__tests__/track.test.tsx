/** What a count carries: sharing leaves the account off, even for someone signed in (D342). */
import { render, waitFor } from '@testing-library/react-native';

import PartnerLink from '@/app/p/[partner]';
import { track } from '@/lib/track';

let mockPartner = 'share';
const mockInsert = jest.fn().mockResolvedValue({});
jest.mock('expo-router', () => ({
  Redirect: () => null,
  useLocalSearchParams: () => ({ partner: mockPartner }),
}));
jest.mock('@/lib/prefs', () => ({ prefs: { installId: () => 'random-id' } }));
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'someone' } } } }) },
    from: () => ({ insert: (row: unknown) => mockInsert(row) }),
  },
}));

beforeEach(() => mockInsert.mockClear());
const row = async () => {
  await waitFor(() => expect(mockInsert).toHaveBeenCalledTimes(1));
  return mockInsert.mock.calls[0][0];
};

it('leaves the account off when asked to', async () => {
  track('compare_shared', { route: 'us-in' }, { account: false });
  expect(await row()).toMatchObject({ name: 'compare_shared', props: { route: 'us-in' }, user_id: null });
});

it('counts a visit to /p/share in the app without the account', async () => {
  render(<PartnerLink />);
  expect(await row()).toMatchObject({ name: 'partner_link_opened', props: { partner: 'share' }, user_id: null });
});

it('counts other partner links as before', async () => {
  mockPartner = 'uwkc';
  render(<PartnerLink />);
  expect(await row()).toMatchObject({ props: { partner: 'uwkc' }, user_id: 'someone' });
});
