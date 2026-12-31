// node --test site/countries
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { computeTransferCost } from '../../packages/formula/src/index.ts';
import { plain, questionsOf } from '../search.mjs';
import { LIVE, PAGES, countryPages } from './index.mjs';
import { arrives } from './template.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pages = countryPages();
const COMPANIES = /\b(Wise|Remitly|Western Union|MoneyGram|Xoom|Ria|Xe|WorldRemit|Instarem|OFX|Taptap|Pangea|Intermex|Viamericas|Chase|Wells Fargo)\b/;

test('two quotes use the one total-cost formula', () => {
  for (const { quotes: q } of PAGES) {
    for (const { fee, rate } of q.pair) {
      assert.equal(arrives(q.sent, fee, rate), computeTransferCost({ sent: q.sent, fee, quotedRate: rate, midRate: rate }).amountReceived);
    }
    // The heading says a $0 fee can cost more, so the example has to show it.
    assert.equal(q.pair[0].fee, 0);
    assert.ok(arrives(q.sent, q.pair[0].fee, q.pair[0].rate) < arrives(q.sent, q.pair[1].fee, q.pair[1].rate));
  }
});

test('the survey adds up', () => {
  for (const { name, survey: s } of PAGES) assert.ok(Math.abs(s.fee + s.rate - s.total) < 0.015, name);
});

test('the tax example is right', () => {
  for (const { path, html } of pages) {
    assert.match(html, /\$500 paid in cash<\/dt><dd>\$5 tax/, path); // 1% (26 USC 4475)
  }
});

test('a search result shows the whole title and description', () => {
  for (const { title, description, h1, name } of PAGES) {
    assert.ok(title.length <= 60, `${title.length}: ${title}`);
    assert.ok(description.length >= 110 && description.length <= 158, `${description.length}: ${description}`);
    assert.ok(h1.includes(name));
  }
});

test('no company, no price, no em dash, four or five questions, and every picture is there', () => {
  for (const { path, html } of pages) {
    const words = plain(html.slice(html.indexOf('<main>'), html.indexOf('</main>')));
    assert.equal(words.match(COMPANIES), null, path);
    assert.ok(!/—/.test(words), path);
    assert.ok([4, 5].includes(questionsOf(html).length), path);
    for (const [, file] of html.matchAll(/\/covers\/((?:send-money-to|thing)-[^" ]+)/g)) assert.ok(existsSync(join(here, 'pictures', file)), file);
    for (const [, slug] of html.matchAll(/href="\/blog\/([^"]+)"/g)) assert.ok(existsSync(join(here, '..', 'blog', `${slug}.html`)), slug);
  }
});

test('going live needs the privacy policy to say that store button taps are counted', () => {
  if (LIVE) assert.match(readFileSync(join(here, '..', 'privacy.html'), 'utf8'), /store button/i);
});
