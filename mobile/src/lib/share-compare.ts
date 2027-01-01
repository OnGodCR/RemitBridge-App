import type { FundingMethod } from '@remitbridge/formula';
import { requireOptionalNativeModule } from 'expo';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform, Share } from 'react-native';

import type { Copy } from '@/i18n/en';
import type { Language } from '@/i18n/languages';
import { money } from '@/lib/format';
import { atAmount, type LatestQuote, type QuotesResult, type ShownQuote } from '@/lib/quotes';
import type { DeliveryMethod } from '@/lib/routes';
import type { PictureWords } from '@/lib/share-picture';

/**
 * Share a Compare result as a picture and a short message (DECISIONS.md D344). The numbers
 * are the ones Compare lists, through the same formula, and only prices checked in the last
 * day: a picture outlives the screen it came from, so it can't carry an old one.
 */

/**
 * Opens the app when it's installed and the website when it isn't (D48). Written out with
 * https, because chat apps open a bare address as http, which Android's app links don't cover.
 */
export const SHARE_LINK = 'https://app.remitbridgelabs.org/p/share';
const ADDRESS = 'app.remitbridgelabs.org';

const FRESH_MS = 24 * 3600 * 1000;
/** One company isn't a comparison. */
export const FEWEST = 2;

/** Android's half (modules/share-picture). Not there in Expo Go or a build older than it. */
const Native = requireOptionalNativeModule<{ share(contentUri: string, message: string): Promise<void> }>('SharePicture');

/** Without it, Share still sends the link (shareApp). */
export function canSharePicture(): boolean {
  return Platform.OS === 'ios' || Native !== null;
}

/**
 * Whose prices may leave the app in a picture: only those a company lets us use, which today
 * is Wise's API, for its own price and its estimates of others. A price read off a company's
 * website stays on screen, because several of those sites' terms bar showing it elsewhere,
 * and Apple asks for permission to show another service's content (guideline 5.2.2).
 */
export function mayLeaveApp(q: Pick<LatestQuote, 'source' | 'provider_id'>): boolean {
  return q.source === 'Wise estimate' || q.source === 'partner' || (q.source === 'api' && q.provider_id === 'wise');
}

/**
 * The top three to put in the picture. First-transfer offers stay out, as they do from the
 * ranking, and so does any price checked over 24 hours ago, however it ranks on screen.
 */
export function topThree(result: QuotesResult, amount: number, funding: FundingMethod, now = Date.now()): ShownQuote[] {
  if (result.kind !== 'ok') return [];
  return result.standing
    .filter((q) => q.payment_method === funding && mayLeaveApp(q) && now - new Date(q.captured_at).getTime() <= FRESH_MS)
    .map((q) => atAmount(q, amount, funding))
    .filter((q): q is ShownQuote => q !== null)
    .sort((a, b) => b.amount_received - a.amount_received)
    .slice(0, 3);
}

/** "$500", not "$500.00"; "$512.50" keeps its cents. */
const sent = (amount: number, currency: string) => money(amount, currency).replace(/\.00$/, '');

/** "Dec 31, 2026, 4:05 AM PST", in the app's language and the phone's time zone. */
export function checkedAt(iso: string, language: Language, timeZone?: string): string {
  const format = (locale: string) =>
    new Date(iso).toLocaleString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
      timeZone,
    });
  let text: string;
  try {
    text = format(language.locale);
  } catch {
    text = format('en-US');
  }
  // The narrow space some systems put before AM isn't in our fonts.
  return text.replace(/\u202f/g, ' ');
}

export function pictureWords(
  quotes: ShownQuote[],
  { country, method, copy, language, timeZone }: { country: string; method: DeliveryMethod; copy: Copy; language: Language; timeZone?: string },
): PictureWords {
  const best = quotes[0];
  // Three prices, three check times: the oldest is the one that's true of all of them.
  const oldest = quotes.reduce((a, q) => (q.captured_at < a ? q.captured_at : a), best.captured_at);
  const guessed = quotes.filter((q) => q.source === 'Wise estimate').map((q) => q.provider_name);
  const from = quotes.find((q) => q.basedOn !== null);
  return {
    heading: copy.quoteDetail.heading(sent(best.send_amount, best.send_currency), country),
    lead: copy.share.lead,
    amount: money(best.amount_received, best.receive_currency),
    rows: quotes.map((q) => ({ name: q.provider_name, amount: money(q.amount_received, q.receive_currency) })),
    notes: [
      copy.share.checked(checkedAt(oldest, language, timeZone)),
      `${copy.delivery[method]}. ${copy.funding.compareLabel}: ${copy.payment.bank_account}`,
      ...(guessed.length ? [copy.share.byWise(guessed.join(', '))] : []),
      ...(from ? [copy.quote.estimatedFrom(sent(from.basedOn!, from.send_currency))] : []),
    ],
    warning: copy.share.warning,
    address: ADDRESS,
    devanagari: language.code === 'hi',
  };
}

export function shareMessage(quote: ShownQuote, country: string, copy: Copy): string {
  return copy.share.message(sent(quote.send_amount, quote.send_currency), country, SHARE_LINK);
}

/** Draws the picture and opens the phone's share sheet with it and the message. */
export async function sharePicture(words: PictureWords, message: string): Promise<void> {
  // Loaded on the first tap, so opening Compare doesn't wait for the drawing code and its fonts.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { drawPicture } = require('@/lib/share-picture') as typeof import('@/lib/share-picture');
  const bytes = await drawPicture(words);
  const folder = new Directory(Paths.cache, 'share');
  // Only the newest picture is kept. A new name each time, because apps remember a file by it.
  if (folder.exists) folder.delete();
  folder.create();
  const file = new File(folder, `RemitBridge-${Date.now()}.png`);
  file.write(bytes);
  if (Platform.OS === 'ios') await Share.share({ message, url: file.uri });
  else await Native!.share(file.contentUri, message);
}

/** Where a picture doesn't fit: the link to the app and one line, with no prices in it. */
export async function shareApp(copy: Copy): Promise<void> {
  await Share.share({ message: copy.share.appMessage(SHARE_LINK) }).catch(() => undefined);
}
