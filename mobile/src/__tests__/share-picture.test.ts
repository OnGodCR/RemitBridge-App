/**
 * @jest-environment node
 *
 * The real picture, drawn by the real Skia, in every language (DECISIONS.md D343). Set
 * SHARE_PICTURES to a folder to keep them and look.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { en } from '@/i18n/en';
import { es } from '@/i18n/es';
import { hi } from '@/i18n/hi';
import { LANGUAGES } from '@/i18n/languages';
import { tl } from '@/i18n/tl';
import { vi } from '@/i18n/vi';
import { countryName } from '@/lib/countries';
import type { LatestQuote, ShownQuote } from '@/lib/quotes';
import { pictureWords } from '@/lib/share-compare';
import { drawPicture, PICTURE } from '@/lib/share-picture';

jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('expo-file-system', () => ({ Directory: class {}, File: class {}, Paths: {} }));
// Filled in beforeAll, once the real Skia (CanvasKit) has loaded.
jest.mock('@shopify/react-native-skia', () => ({}));
beforeAll(async () => {
  // Expo's TextDecoder only knows UTF-8, and Skia asks for UTF-16.
  Object.defineProperty(global, 'TextDecoder', { value: jest.requireActual('node:util').TextDecoder, configurable: true });
  const canvasKit = await jest.requireActual('canvaskit-wasm/bin/full/canvaskit')({});
  const real = jest.requireActual('@shopify/react-native-skia/lib/commonjs/mock').Mock(canvasKit);
  Object.assign(jest.requireMock('@shopify/react-native-skia'), real, {
    loadData: async (file: string, make: (d: unknown) => unknown) => make(real.Skia.Data.fromBytes(new Uint8Array(readFileSync(file)))),
  });
});
// The font files themselves, where the app has Metro's numbers for them.
function mockFont(family: string, folder: string, name: string) {
  return jest.requireActual('node:path').join(__dirname, `../../../node_modules/@expo-google-fonts/${family}/${folder}/${name}.ttf`);
}
jest.mock('@expo-google-fonts/hind', () => ({
  Hind_500Medium: mockFont('hind', '500Medium', 'Hind_500Medium'),
  Hind_600SemiBold: mockFont('hind', '600SemiBold', 'Hind_600SemiBold'),
  Hind_700Bold: mockFont('hind', '700Bold', 'Hind_700Bold'),
}));
jest.mock('@expo-google-fonts/plus-jakarta-sans', () => ({
  PlusJakartaSans_500Medium: mockFont('plus-jakarta-sans', '500Medium', 'PlusJakartaSans_500Medium'),
  PlusJakartaSans_600SemiBold: mockFont('plus-jakarta-sans', '600SemiBold', 'PlusJakartaSans_600SemiBold'),
  PlusJakartaSans_700Bold: mockFont('plus-jakarta-sans', '700Bold', 'PlusJakartaSans_700Bold'),
}));

const COPY = { en, es, hi, tl, vi };

const quote = (name: string, received: number, over: Partial<ShownQuote> = {}): ShownQuote => ({
  ...({} as LatestQuote),
  provider_name: name,
  provider_id: name,
  send_amount: 500,
  send_currency: 'USD',
  receive_currency: 'INR',
  amount_received: received,
  source: 'Wise estimate',
  captured_at: '2026-12-31T07:11:00Z',
  basedOn: null,
  tax: 0,
  ...over,
});

const INDIA = [quote('Western Union', 46640.58), quote('WorldRemit', 46588.22), quote('Remitly', 46265.39)];

const size = (png: Uint8Array) => {
  const view = new DataView(png.buffer, png.byteOffset);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};
const keep = (name: string, png: Uint8Array) => {
  if (process.env.SHARE_PICTURES) writeFileSync(join(process.env.SHARE_PICTURES, `${name}.png`), png);
};

it.each(LANGUAGES.map((l) => l.code))('draws it in %s', async (code) => {
  const copy = COPY[code];
  const language = LANGUAGES.find((l) => l.code === code)!;
  const words = pictureWords(INDIA, {
    country: copy.countries.IN ?? countryName('IN'),
    method: 'bank_deposit',
    copy,
    language,
    timeZone: 'America/Los_Angeles',
  });
  const png = await drawPicture(words);
  expect(size(png)).toEqual(PICTURE);
  keep(`picture-${code}`, png);
});

it('makes room for every small line in Hindi', async () => {
  const words = pictureWords(INDIA.map((q) => ({ ...q, send_amount: 700, basedOn: 500 })), {
    country: hi.countries.IN,
    method: 'cash_pickup',
    copy: hi,
    language: LANGUAGES[1],
    timeZone: 'Asia/Kolkata',
  });
  expect(words.notes).toHaveLength(4);
  keep('picture-hi-long', await drawPicture(words));
});

it('fits long names, long amounts, two companies and an estimate', async () => {
  const long = [
    quote('A Very Long Money Transfer Company Name', 1309642135, { receive_currency: 'IDR', send_amount: 50000, basedOn: 2000 }),
    quote('Wise', 1309000000, { receive_currency: 'IDR', send_amount: 50000, basedOn: 2000, source: 'api' }),
  ];
  const words = pictureWords(long, { country: 'Saint Vincent and the Grenadines', method: 'cash_pickup', copy: es, language: LANGUAGES[2], timeZone: 'UTC' });
  const png = await drawPicture(words);
  expect(size(png)).toEqual(PICTURE);
  keep('picture-long', png);
});
