// node --test marketing/blog/make.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { ahead, checkHolds, fill, loadPrices, pages } from './make.mjs';

const price = (provider_id, amount_received, fee = 2) => ({ provider: provider_id.toUpperCase(), provider_id, route_id: 'us-in', receive_currency: 'INR', send_amount: 500, fee, offered_rate: 90, mid_market_rate: 100, amount_received, total_cost: 7 });
const p = loadPrices({ asked_at: '2026-12-29T12:00:00Z', prices: [price('a', 45000), price('b', 44980), price('c', 44000, 0)] });

test('a public post cannot carry a company price', () => {
  assert.throws(() => fill('{{got us-in 500 a}}', null), /public post/);
  assert.throws(() => checkHolds(['us-in 500 a > c'], null, 'x'), /public post/);
});

test('public pages hold no unfilled price token, and all of them have a date', () => {
  for (const [name, html] of pages()) {
    assert.doesNotMatch(html, /\{\{[a-z]/, name);
    assert.match(html, /article:modified_time" content="\d{4}-\d\d-\d\d"/, name);
  }
});

test('prices a hair apart have no winner', () => {
  assert.equal(ahead(p.quote('us-in', 500, 'a'), p.quote('us-in', 500, 'b')), 0);
  assert.equal(ahead(p.quote('us-in', 500, 'c'), p.quote('us-in', 500, 'a')), -1);
});

test('a claim that stopped being true stops the build', () => {
  checkHolds(['us-in 500 a > c', 'us-in 500 a ~ b'], p, 'x');
  assert.throws(() => checkHolds(['us-in 500 c > a'], p, 'x'), /no longer true/);
});

test('figures come from the prices', () => {
  assert.equal(fill('{{got us-in 500 a}}, {{fee us-in 500 c}}, {{gapusd us-in 500 a c}}, {{asked}}', p), '₹45,000, $0, $10.00, December 29, 2026');
  assert.throws(() => fill('{{got us-in 500 nobody}}', p), /no price/);
});

test('every picture and video a post shows is on the site', () => {
  for (const [name, html] of pages()) {
    for (const [, path] of html.matchAll(/(?:src|poster)="(\/(?:screens|videos|covers)\/[^"]+)"/g)) {
      assert.ok(existsSync(new URL(`../../site${path}`, import.meta.url)), `${name}: ${path} is missing`);
    }
  }
});

test('every post names its writer and shares its own picture', () => {
  for (const [name, html] of pages()) {
    if (name === 'index.html') continue;
    assert.match(html, /<meta name="author" content="Angad Kochar">/, name);
    assert.match(html, /<p class="byline"><img class="face" src="\/angad\/face\.webp"[^>]*><span class="who"><a href="\/angad-kochar">Angad Kochar</, name);
    assert.match(html, /<div class="writer"><img class="face"[^>]*><p><b>Angad Kochar</, name);
    const [, share] = html.match(/name="share-image" content="([^"]+)"/);
    assert.ok(existsSync(new URL(`../../site${share}`, import.meta.url)), `${name}: ${share} is missing`);
  }
});

test('the blog leaves the site\'s header and footer alone, and no two posts share a picture', () => {
  const css = readFileSync(new URL('../../site/blog.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /(^|[\s,}])(header|footer|body|nav)\b/m);
  const covers = [...pages()].filter(([name]) => name !== 'index.html').map(([, html]) => html.match(/name="share-image" content="([^"]+)"/)[1]);
  const seen = new Set(covers.map((path) => createHash('sha256').update(readFileSync(new URL(`../../site${path}`, import.meta.url))).digest('hex')));
  assert.equal(seen.size, covers.length);
});
