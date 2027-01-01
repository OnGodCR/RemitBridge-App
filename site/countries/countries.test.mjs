// node --test site/countries
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { computeTransferCost } from '../../packages/formula/src/index.ts';
import { plain, questionsOf } from '../search.mjs';
import { HUB, LIVE, PAGES, countryPages } from './index.mjs';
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
  for (const { name, survey: s } of PAGES.filter((c) => c.survey)) assert.ok(Math.abs(s.fee + s.rate - s.total) < 0.015, name);
});

test('a country the survey leaves out shows the market rate instead, in order and through the year', () => {
  for (const { name, survey, worth } of PAGES) {
    assert.ok(!survey !== !worth, `${name} needs one of survey and worth`);
    if (!worth) continue;
    const dates = worth.days.map(([d]) => d);
    assert.deepEqual(dates, [...dates].sort(), name);
    assert.ok(dates.length >= 52 && dates[0] < '01-08' && dates.at(-1) > '12-24', name);
  }
});

test('the tax example is right', () => {
  for (const { path, html } of pages.filter((p) => p.path !== HUB)) {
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

test('no company, no price, no em dash, five to seven questions, and every picture is there', () => {
  for (const { path, html } of pages) {
    const words = plain(html.slice(html.indexOf('<main>'), html.indexOf('</main>')));
    assert.equal(words.match(COMPANIES), null, path);
    assert.ok(!/—/.test(words), path);
    if (path !== HUB) assert.ok([5, 6, 7].includes(questionsOf(html).length), path);
    for (const [, file] of html.matchAll(/\/covers\/((?:send-money-to|thing)-[^" ]+)/g)) assert.ok(existsSync(join(here, 'pictures', file)), file);
    for (const [, slug] of html.matchAll(/href="\/blog\/([^"]+)"/g)) assert.ok(existsSync(join(here, '..', 'blog', `${slug}.html`)), slug);
  }
});

test('going live needs the privacy policy to say that store button taps are counted', () => {
  if (LIVE) assert.match(readFileSync(join(here, '..', 'privacy.html'), 'utf8'), /store button/i);
});

test('every country is one click from the list, and leads to three others', () => {
  const list = pages.find((p) => p.path === HUB).html;
  for (const { slug, near } of PAGES) {
    assert.ok(list.includes(`<a href="/send-money-to-${slug}">`), slug);
    assert.equal(new Set(near).size, 3, slug);
    assert.ok(!near.includes(slug), slug);
    assert.ok(PAGES.some((c) => c.near.includes(slug)), `nothing leads to ${slug}`);
  }
});

test('no two countries tell the same story', () => {
  // Google calls pages that only change a country's name doorway pages, and takes them down.
  // Answers about the US tax are the one thing that is the same everywhere.
  const seen = new Map();
  for (const c of PAGES) {
    const own = [c.costLead, c.waysLead, c.hiddenLead, c.check.title, c.check.text, c.pictureAlt, c.card, ...c.ways.map((w) => w.text), ...c.numbers.cards.map((n) => n.text), ...c.questions.map((q) => q[1])];
    for (const text of own) {
      assert.ok(!seen.has(text), `${c.slug} and ${seen.get(text)}: ${text}`);
      seen.set(text, c.slug);
    }
  }
});
