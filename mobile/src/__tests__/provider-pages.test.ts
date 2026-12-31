/** The provider's own page for the route being compared, with a safe fallback. */
import { providerPage } from '@/lib/provider-pages';
import { ROUTES } from '@/lib/routes';

const PROVIDERS = [
  'wise', 'remitly', 'xoom', 'western-union', 'moneygram', 'worldremit', 'ria', 'xe', 'ofx', 'instarem', 'paypal',
  'wells-fargo', 'chase', 'hsbc', 'skrill',
];

// Each of these addresses was seen in search results or on the provider's site on 2026-12-31.
it.each([
  ['wise', 'us-in', 'https://wise.com/us/send-money/send-money-to-india'],
  ['wise', 'fr-ma', 'https://wise.com/fr/send-money/send-money-to-morocco'],
  ['wise', 'us-gb', 'https://wise.com/us/send-money/send-money-to-the-uk'],
  ['remitly', 'us-in', 'https://www.remitly.com/us/en/money-transfer/send-money-to-india'],
  ['remitly', 'de-pk', 'https://www.remitly.com/de/en/money-transfer/send-money-to-pakistan'],
  ['xoom', 'us-ph', 'https://www.xoom.com/philippines/send-money'],
  ['xoom', 'ca-do', 'https://www.xoom.com/en-us/cad/send-money/transfer?countryCode=DO&selectCountry=true'],
  ['western-union', 'us-in', 'https://www.westernunion.com/us/en/send-money-to-india.html'],
  ['moneygram', 'us-cz', 'https://www.moneygram.com/us/en/corridor/czech-republic'],
  ['worldremit', 'ca-in', 'https://www.worldremit.com/en-ca/india'],
  ['ria', 'gb-ph', 'https://www.riamoneytransfer.com/en-gb/send-money-to-philippines/'],
  ['xe', 'us-vn', 'https://www.xe.com/send-money/send-money-to-vietnam/from-united-states/'],
  ['ofx', 'au-ph', 'https://www.ofx.com/en-au/send-money/the-philippines/'],
  ['instarem', 'sg-in', 'https://www.instarem.com/en-sg/send-money-to-india/'],
])('%s on %s opens the page for that route', (provider, route, url) => {
  expect(providerPage(provider, route)).toBe(url);
});

it('opens the page for sending abroad when there is none for the country', () => {
  expect(providerPage('western-union', 'us-fj')).toBe('https://www.westernunion.com/us/en/send-money.html');
  expect(providerPage('chase', 'us-in')).toBe('https://www.chase.com/digital/wire-transfer');
});

it('leaves the rest to the provider’s website', () => {
  expect(providerPage('uob', 'sg-in')).toBeNull();
  expect(providerPage('ria', 'jp-ph')).toBeNull();
  expect(providerPage('wise', 'us-zz')).toBeNull();
});

it('only ever makes plain, secure addresses', () => {
  for (const provider of PROVIDERS)
    for (const route of ROUTES) {
      const url = providerPage(provider, route.id);
      if (!url) continue;
      expect(url).toMatch(/^https:\/\/[a-z.]+\/[\w\-./]*(\?countryCode=[A-Z]{2}&selectCountry=true)?$/);
      expect(url).not.toMatch(/undefined|--|[^:]\/\//);
    }
});
