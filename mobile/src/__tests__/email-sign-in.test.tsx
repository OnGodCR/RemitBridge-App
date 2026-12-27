/**
 * Email sign-in, screen by screen (D289): a mistyped address is questioned before a code goes
 * to it, and a copied code can be pasted.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import CodeStep from '@/app/sign-in/code';
import EmailStep from '@/app/sign-in/email';

const mockSend = jest.fn(async (_email: string) => null);
const mockVerify = jest.fn(async (_email: string, _code: string) => null);
const mockPush = jest.fn();
let mockCopied = '';

jest.mock('expo-clipboard', () => ({ getStringAsync: async () => mockCopied }));
jest.mock('expo-router', () => ({
  router: { push: (to: unknown) => mockPush(to), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ email: 'person@gmail.com' }),
}));
jest.mock('expo-symbols', () => ({ SymbolView: () => null }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('@/lib/prefs', () => ({ prefs: { language: () => null, setLanguage: () => undefined } }));
jest.mock('@/lib/auth', () => ({ useAuth: () => ({ finishOnboarding: jest.fn() }) }));
jest.mock('@/lib/finish-sign-in', () => ({ leaveSignIn: jest.fn() }));
jest.mock('@/lib/newsletter', () => ({ applyPendingOptIn: jest.fn() }));
jest.mock('@/lib/track', () => ({ track: jest.fn() }));
jest.mock('@/lib/sign-in', () => ({
  isReviewEmail: () => false,
  signInForReview: jest.fn(),
  sendEmailCode: (email: string) => mockSend(email),
  verifyEmailCode: (email: string, code: string) => mockVerify(email, code),
}));

beforeEach(() => jest.clearAllMocks());

it('asks about gmail.con instead of sending a code there', async () => {
  await render(<EmailStep />);
  await fireEvent.changeText(screen.getByLabelText('Email address'), 'person@gmail.con');
  await fireEvent.press(screen.getByText('Send code'));
  expect(screen.getByText('Did you mean person@gmail.com?')).toBeTruthy();
  expect(mockSend).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByText('Yes, send it there'));
  await waitFor(() => expect(mockPush).toHaveBeenCalled());
  expect(mockSend).toHaveBeenCalledWith('person@gmail.com');
  expect(mockPush.mock.calls[0][0].params.email).toBe('person@gmail.com');
});

it('sends to what they typed when they say so, and asks nothing about a good address', async () => {
  await render(<EmailStep />);
  await fireEvent.changeText(screen.getByLabelText('Email address'), 'person@gmial.com');
  await fireEvent.press(screen.getByText('Send code'));
  await fireEvent.press(screen.getByText('No, keep what I typed'));
  await waitFor(() => expect(mockSend).toHaveBeenCalledWith('person@gmial.com'));

  await fireEvent.changeText(screen.getByLabelText('Email address'), 'person@uw.edu');
  await fireEvent.press(screen.getByText('Send code'));
  await waitFor(() => expect(mockSend).toHaveBeenLastCalledWith('person@uw.edu'));
});

it('pastes a copied code and checks it once', async () => {
  mockCopied = '048 213';
  await render(<CodeStep />);
  await fireEvent.press(screen.getByText('Paste code'));
  await waitFor(() => expect(mockVerify).toHaveBeenCalledWith('person@gmail.com', '048213'));
  expect(mockVerify).toHaveBeenCalledTimes(1);
});

it('says so when there is no code to paste', async () => {
  mockCopied = 'hello';
  await render(<CodeStep />);
  await fireEvent.press(screen.getByText('Paste code'));
  await waitFor(() => expect(screen.getByText(/No 6-digit code to paste/)).toBeTruthy());
  expect(mockVerify).not.toHaveBeenCalled();
});
