/**
 * The page on a provider's own site for the route being compared (Rahul, 2026-12-31): Remitly's
 * US to India page, not its homepage. Three steps, each one safer than a dead link:
 *
 * 1. the provider's page for this route, where it has one;
 * 2. its page for sending money abroad, in the sending country;
 * 3. null, and the caller opens the provider's website from the `providers` table.
 *
 * The addresses were found on 2026-12-31 in search results and the providers' own lists of
 * countries. They are plain addresses: no affiliate or tracking codes, ever. A country is listed
 * for a provider only when a page for it was seen, so add to a list only after seeing the page.
 * MoneyGram is the exception: it says it has a page for every country it reaches, 200 and more.
 */
import { routeById } from './routes';
import { RECEIVING, SENDING } from './countries';

/** Country names as most of these sites write them in an address. */
const SLUGS: Record<string, string> = Object.fromEntries(
  [...SENDING, ...RECEIVING].map((c) => [c.code, c.name.toLowerCase().replace(/[^a-z]+/g, '-')]),
);
SLUGS.CZ = 'czech-republic';

interface Pages {
  /** Sending countries, then receiving countries, that have a page. '*' is every country. */
  routes: [from: string, to: string][];
  /** The address, from the two lowercase country codes and the receiving country's name. */
  url: (from: string, slug: string, to: string) => string;
  /** Where this site names a country its own way. */
  slugs?: Record<string, string>;
  /** The provider's page for sending abroad, by sending country, for every other route. */
  general?: Record<string, string>;
}

const EURO = SENDING.filter((c) => c.currency === 'EUR').map((c) => c.code).join(' ');
const REMITLY_SENDERS = 'US CA GB AU NZ SG IE DE FR';
const CURRENCY: Record<string, string> = Object.fromEntries(SENDING.map((c) => [c.code, c.currency.toLowerCase()]));
/** One address per sending country, for a site that writes them all the same way. */
const each = (senders: string, url: (from: string) => string) =>
  Object.fromEntries(senders.split(' ').map((c) => [c, url(c.toLowerCase())]));

/** The receiving countries each site has a page for, of the ones the app compares. */
const WISE_TO =
  'AE AR AT AU BD BE BG BR CA CH CL CN CO CR CY CZ DE DK DO EE EG ES FI FJ FR GB GE GH GR HK HR HU ID IE ' +
  'IL IN IT JP KE KR LK LT LU LV MA MT MX MY NG NL NO NP NZ PE PH PK PL PT RO SE SG SI SK TH TR TZ UA UG ' +
  'US UY VN ZA ZM';
const REMITLY_TO =
  'AE AL AM AO AR AT AU AZ BB BD BE BG BH BN BO BR BS CA CH CL CN CO CR CV CY CZ DE DK DO DZ EE EG ES ET ' +
  'FI FJ FR GB GE GH GM GN GR GT GY HK HN HR HT HU ID IE IL IN IS IT JM JP KE KG KH KR KW LA LK LT LU LV ' +
  'MA MN MT MU MV MW MX MY MZ NA NG NI NL NO NP NZ OM PE PG PH PK PL PT PY QA RO RS RW SA SB SC SE SG SI ' +
  'SK SR TH TN TO TR TT TZ UA UG UY VN VU WS ZA ZM';
const XOOM_TO =
  'AE AM AR AT AU AZ BD BE BG BH BO BR CA CH CL CN CO CR CY CZ DE DK DO DZ EE EG ES ET FI FJ FR GB GE GH ' +
  'GM GN GR GT GY HK HN HR HT HU ID IE IL IN IS IT JM JP KE KG KH KR LA LK LT LU LV MA MN MT MU MW MX MY ' +
  'MZ NG NI NL NO NP NZ OM PE PH PK PL PT PY QA RO RS RW SC SE SG SI SK TH TN TO TR TT TZ UA UG US UY VN ' +
  'ZA ZM';
const WORLDREMIT_TO =
  'AE AU BD BO BR CA CL CO DO EG ET GH HN ID IN JM KE LK MA MX MY NG NP NZ PE PH PK SG TH TZ UG US UY VN ' +
  'ZA';
const OFX_TO =
  'AE AT AU AZ BE BH BN BR CA CN CY CZ DE DK EE EG ES FI FJ FR GB GR HK HU ID IE IN IT JP KR KW LK LT LU ' +
  'LV MA MT MX MY NL NO NZ OM PE PG PH PK PL PT SA SB SC SG SI SK TH TO TZ US VN VU WS ZA';

const PAGES: Record<string, Pages> = {
  wise: {
    routes: [['US GB CA AU NZ SG HK IE FR DE', WISE_TO]],
    url: (from, slug) => `https://wise.com/${from}/send-money/send-money-to-${slug}`,
    slugs: { NL: 'the-netherlands', GB: 'the-uk', US: 'the-usa' },
    general: each('US GB CA FR', (from) => `https://wise.com/${from}/send-money/`),
  },
  remitly: {
    routes: [[REMITLY_SENDERS, REMITLY_TO]],
    url: (from, slug) => `https://www.remitly.com/${from}/en/money-transfer/send-money-to-${slug}`,
    slugs: { BN: 'brunei-darussalam', CV: 'cabo-verde' },
    general: each(REMITLY_SENDERS, (from) => `https://www.remitly.com/${from}/en/money-transfer`),
  },
  xoom: {
    // From the US, the country's page. From elsewhere, the transfer page in that currency.
    routes: [['US', XOOM_TO], [`CA GB AU ${EURO}`, XOOM_TO]],
    url: (from, slug, to) =>
      from === 'us'
        ? `https://www.xoom.com/${slug}/send-money`
        : `https://www.xoom.com/en-us/${CURRENCY[from.toUpperCase()]}/send-money/transfer?countryCode=${to.toUpperCase()}&selectCountry=true`,
  },
  'western-union': {
    routes: [
      ['US', 'IN MX PH NG CA CO PK CN JM DO LK KR VN ET KE DE'],
      ['CA GB AU', 'PH'],
      ['IE NZ', 'IN'],
    ],
    url: (from, slug) => `https://www.westernunion.com/${from}/en/send-money-to-${slug}.html`,
    general: {
      US: 'https://www.westernunion.com/us/en/send-money.html',
      GB: 'https://www.westernunion.com/gb/en/send-money-abroad.html',
      DE: 'https://www.westernunion.com/de/en/send-money-online.html',
    },
  },
  moneygram: {
    routes: [['US GB CA AU ES DK CH EE CZ', '*']],
    url: (from, slug) => `https://www.moneygram.com/${from}/en/corridor/${slug}`,
    // Its own addresses differ by sending country here, so these open the list of countries.
    slugs: { KR: '', BN: '', CV: '', GM: '', HK: '', LA: '', BS: '', KG: '' },
    general: {
      ...each('US GB', (from) => `https://www.moneygram.com/${from}/en/corridor`),
      ...each('IE GR', (from) => `https://www.moneygram.com/${from}/en`),
    },
  },
  worldremit: {
    routes: [['US GB CA AU', WORLDREMIT_TO]],
    url: (from, slug) => `https://www.worldremit.com/en-${from}/${slug}`,
  },
  ria: {
    routes: [
      ['US', 'MX CO IN DO PE PH GT VN PK BD MA'],
      ['GB CA', 'DO PH'],
    ],
    url: (from, slug) => `https://www.riamoneytransfer.com/en-${from}/send-money-to-${slug}/`,
    general: {
      ...each('GB CA AU ES FR', (from) => `https://www.riamoneytransfer.com/en-${from}/`),
      US: 'https://www.riamoneytransfer.com/en-us/send-money/',
    },
  },
  xe: {
    routes: [['US GB CA AU DE', 'IN VN PH TH NZ AU DE ZA NP NG BD']],
    url: (from, slug) => `https://www.xe.com/send-money/send-money-to-${slug}/from-${SLUGS[from.toUpperCase()]}/`,
    general: { US: 'https://www.xe.com/en-us/send-money/' },
  },
  ofx: {
    routes: [['US GB CA AU', OFX_TO]],
    url: (from, slug) => `https://www.ofx.com/en-${from}/send-money/${slug}/`,
    slugs: { PH: 'the-philippines', GB: 'uk', US: 'usa' },
    general: each('US GB AU', (from) => `https://www.ofx.com/en-${from}/send-money/`),
  },
  instarem: {
    routes: [['US SG', 'IN']],
    url: (from, slug) => `https://www.instarem.com/en-${from}/send-money-to-${slug}/`,
  },
  paypal: {
    routes: [['US', 'IN PH']],
    url: (from, slug) =>
      `https://www.paypal.com/us/digital-wallet/send-receive-money/send-money-internationally/send-money-to-${slug}`,
    slugs: { PH: 'the-philippines' },
    general: {
      US: 'https://www.paypal.com/us/digital-wallet/send-receive-money/send-money-internationally',
      GB: 'https://www.paypal.com/uk/digital-wallet/send-receive-money/send-money-internationally',
    },
  },
};

/** Banks have one page for sending abroad, whatever the country. */
const ONE_PAGE: Record<string, string> = {
  'wells-fargo': 'https://www.wellsfargo.com/mobile-online-banking/wires/',
  chase: 'https://www.chase.com/digital/wire-transfer',
  barclays: 'https://www.barclays.co.uk/help/international/payments/making-and-receiving-international-payments/send-money/',
  lloyds: 'https://www.lloydsbank.com/help-guidance/everyday-banking/payments-and-transfers/send-international-payment.html',
  natwest: 'https://personal.natwest.com/personal/ways-to-bank/sending-money-abroad.html',
  nationwide: 'https://www.nationwide.co.uk/help/payments/swift-sepa-international-payments',
  hsbc: 'https://www.hsbc.co.uk/international/money-transfer/',
  rbs: 'https://www.rbs.co.uk/banking-with-royal-bank-of-scotland/how-to/send-money-abroad.html',
  anz: 'https://www.anz.com.au/personal/travel-international/international-payments/',
  'commonwealth-bank-of-australia': 'https://www.commbank.com.au/personal/international/international-money-transfer.html',
  'national-australia-bank': 'https://www.nab.com.au/help-support/personal-banking/manage-payments-transfers/international-transfers',
  westpac: 'https://www.westpac.com.au/international-travel/international-transfers/',
  'westpac-nz': 'https://www.westpac.co.nz/foreign-exchange/send-money-to-or-from-overseas/',
  'auckland-savings-bank-nz': 'https://www.asb.co.nz/foreign-exchange/international-money-transfers.html',
  'bank-of-new-zealand-nz': 'https://www.bnz.co.nz/personal-banking/international/international-payments',
  kiwibank: 'https://www.kiwibank.co.nz/help/payments/international-payments/send-money-overseas/',
  rbc: 'https://www.rbcroyalbank.com/banking-services/international-money-transfer.html',
  ocbc: 'https://www.ocbc.com/personal-banking/digital-banking/overseas-funds-transfer.page',
  'hsbc-sg': 'https://www.hsbc.com.sg/foreign-exchange/worldwide-transfers/',
  'ing-de': 'https://www.ing.de/hilfe/zahlungsverkehr/ueberweisen/auslandsueberweisung/',
  commerzbank: 'https://www.commerzbank.de/service/wie-taetige-ich-eine-auslandsueberweisung/',
  'deutsche-bank':
    'https://www.deutsche-bank.de/pk/service-und-kontakt/services/fragen-antworten/konto-und-debitkarten/wie-ueberweise-ich-ausserhalb-europas-oder-in-einer-fremdwaehrung.html',
  'la-banque-postale':
    'https://www.labanquepostale.fr/particulier/comptes-et-cartes/moyens-de-paiement/virement-international.html',
  skrill: 'https://www.skrill.com/en/transfer-money/international-money-transfers/',
};

/** The provider's page for this route, or its page for sending abroad. Null opens its website. */
export function providerPage(providerId: string, routeId: string): string | null {
  if (!routeById(routeId)) return null;
  const [from, to] = routeId.toUpperCase().split('-');
  const pages = PAGES[providerId];
  if (!pages) return ONE_PAGE[providerId] ?? null;
  const slug = pages.slugs?.[to] ?? SLUGS[to];
  const listed = pages.routes.some(
    ([senders, receivers]) => senders.split(' ').includes(from) && (receivers === '*' || receivers.split(' ').includes(to)),
  );
  if (listed && slug) return pages.url(from.toLowerCase(), slug, to.toLowerCase());
  return pages.general?.[from] ?? null;
}
