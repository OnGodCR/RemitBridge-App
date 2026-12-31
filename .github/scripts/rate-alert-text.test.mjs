/** Run by CI: node --test .github/scripts/rate-alert-text.test.mjs */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ROUTES } from '../../mobile/src/lib/routes.ts';
import { country, pushText, whatsappText } from './rate-alert-text.mjs';

// "NGN 700,000" has a no-break space, in the app too, so a phone never splits it over two lines.
const spaced = (x) => JSON.parse(JSON.stringify(x).replaceAll('\u00a0', ' '));
const push = (o) => spaced(pushText(alert(o)));
const alert = (o) => ({
  route_id: 'us-ng', language: 'en', provider_name: 'Wise', send_amount: 500,
  best_received: 700000, target_received: 699000, receive_currency: 'NGN', ...o,
});

test('every route names its country in every language, never a code', () => {
  for (const r of ROUTES) {
    for (const lang of ['en', 'es', 'hi', 'tl', 'vi']) {
      const name = country(r.id, lang);
      assert.ok(name && name !== r.receiveCurrency && name !== r.id.slice(3).toUpperCase(), `${r.id} in ${lang}: ${name}`);
      if (lang === 'hi') assert.match(name, /[\u0900-\u097F]/, `${r.id} in Hindi: ${name}`);
    }
  }
});

test('names are the ones the app shows', () => {
  assert.equal(country('us-ph', 'en'), 'the Philippines');
  assert.equal(country('us-hk', 'en'), 'Hong Kong');
  assert.equal(country('us-mx', 'hi'), 'मेक्सिको');
});

test('a push says the country, and money the way the app writes it', () => {
  assert.deepEqual(push(), {
    title: 'Rate alert: Nigeria',
    body: 'Wise now gives NGN 700,000 for $500, above your NGN 699,000 target.',
  });
  // Small amounts keep their cents: rounded, "£371 is above your £371 target" reads as a mistake.
  assert.match(push({ route_id: 'us-gb', receive_currency: 'GBP', best_received: 371.42, target_received: 371 }).body, /£371\.42 for \$500, above your £371 target/);
});

test('a route from outside the US uses the money it pays in', () => {
  assert.match(push({ route_id: 'gb-in', receive_currency: 'INR', best_received: 60500, target_received: 60000 }).body, /₹60,500 for £500/);
});

test('the other kinds of alert say what happened, in every language, with no target', () => {
  assert.equal(push({ kind: 'two_week_best' }).body, 'Best in two weeks: Wise gives NGN 700,000 for $500.');
  assert.equal(push({ kind: 'new_leader' }).body, 'Wise now pays the most: NGN 700,000 for $500.');
  assert.equal(push({ kind: 'fortnightly' }).body, 'Best price today: NGN 700,000 for $500, with Wise.');
  assert.match(push({ kind: 'target' }).body, /above your NGN 699,000 target/);
  for (const kind of ['two_week_best', 'new_leader', 'fortnightly']) {
    for (const language of ['en', 'es', 'hi', 'tl', 'vi']) {
      const { body } = push({ kind, language });
      assert.ok(body.includes('Wise') && body.includes('NGN 700,000') && body.includes('$500'), body);
      assert.ok(!body.includes('699,000'), body);
    }
  }
});

test('an unknown language falls back to English, and WhatsApp has English and Hindi', () => {
  assert.equal(push({ language: 'fr' }).title, 'Rate alert: Nigeria');
  assert.deepEqual(spaced(whatsappText(alert({ language: 'es' }))), { language: 'en', params: ['Wise', 'NGN 700,000', '$500', 'Nigeria', 'NGN 699,000'] });
  assert.equal(whatsappText(alert({ language: 'hi' })).params[3], 'नाइजीरिया');
});
