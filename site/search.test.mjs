// node --test site/search.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { pagesIn } from '../.github/scripts/indexnow.mjs';
import { checkDashes, loadConfig, render } from './build.mjs';
import { isListed, questionsOf, sitemapXml, structuredData } from './search.mjs';

const page = (extra = '', body = '') =>
  `<head><title>A &amp; B | RemitBridge</title><meta name="description" content="What it is.">${extra}</head>${body}`;
const graphOf = (html, path) =>
  JSON.parse(structuredData(html, path, 'RemitBridge Labs').replace(/^<script[^>]*>|<\/script>$/g, ''))['@graph'];

test('a page is listed unless it says noindex', () => {
  assert.equal(isListed(page()), true);
  assert.equal(isListed(page('<meta name="robots" content="index, follow">')), true);
  assert.equal(isListed(page('<meta name="robots" content="noindex">')), false);
});

test('only the .qa list counts as questions', () => {
  const html = `<details><summary>Read the trailer</summary><p>x</p></details><section><div class="qa">
    <details id="q"><summary>Is it free?</summary><p>Yes. See <a href="/x">this</a>.</p></details></div></section>`;
  assert.deepEqual(questionsOf(html), [{ question: 'Is it free?', answer: 'Yes. See this.' }]);
});

test('a dated page carries its date, and a made-up one is refused', () => {
  const dated = page('<meta property="article:published_time" content="2026-12-29">');
  const xml = sitemapXml([{ path: '/a', html: dated }, { path: '/b', html: page() }]);
  assert.match(xml, /\/a<\/loc><lastmod>2026-12-29</);
  assert.match(xml, /\/b<\/loc><\/url>/);
  assert.deepEqual(pagesIn(xml, '2026-12-28'), ['https://app.remitbridgelabs.org/a']);
  assert.equal(pagesIn(xml).length, 2);
  assert.throws(() => sitemapXml([{ path: '/c', html: page('<meta property="article:modified_time" content="today">') }]));
});

test('blog posts are marked as posts, and no page claims a rating', () => {
  const dated = page('<meta property="article:published_time" content="2026-12-29">');
  const post = graphOf(dated, '/blog/x').find((n) => n['@type'] === 'BlogPosting');
  assert.equal(post.headline, 'A & B');
  assert.equal(post.datePublished, '2026-12-29T12:00:00Z');
  assert.ok(!graphOf(dated, '/x').some((n) => n['@type'] === 'BlogPosting'));
  assert.ok(!JSON.stringify(graphOf(page(), '/')).match(/aggregateRating|"review/i));
});

test('a post points to the page about its writer, and that page is a profile', () => {
  const post = graphOf(page('<meta name="author" content="Angad Kochar"><meta property="article:published_time" content="2026-12-29">'), '/blog/x').find((n) => n['@type'] === 'BlogPosting');
  const profile = graphOf(page(), '/angad-kochar').find((n) => n['@type'] === 'ProfilePage');
  assert.equal(post.author.url, 'https://app.remitbridgelabs.org/angad-kochar');
  assert.equal(profile.mainEntity['@id'], post.author['@id']);
});

test('About carries the bio from the page about Angad', () => {
  const about = render('<!--BIO-->', loadConfig());
  assert.match(about, /^<p>Angad is /);
  assert.ok(readFileSync(new URL('./about.html', import.meta.url), 'utf8').includes('<!--BIO-->'));
});

test('text in a page cannot close the script tag early', () => {
  const html = page('', '<div class="qa"><details><summary>q</summary><p>&lt;/script&gt;</p></details></div></section>');
  assert.equal(structuredData(html, '/', 'x').match(/<\/script>/g).length, 1);
});

test("the site's vercel.app address sends people and search engines to the real one", () => {
  const { redirects } = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
  const [first] = redirects;
  assert.equal(first.has[0].value, 'remitbridge-app-site.vercel.app');
  assert.equal(first.destination, 'https://app.remitbridgelabs.org/:path*');
  assert.equal(first.permanent, true);
});

test('a dash in a title, heading or preview stops the build, and a hyphen does not', () => {
  const page = (title, h1 = 'Ok', description = 'Ok') => `<title>${title}</title><meta name="description" content="${description}"><h1 class="x">${h1}</h1>`;
  for (const bad of ['Fees \u2014 explained', 'Fees &mdash; explained', 'Fees \u2013 explained']) {
    assert.throws(() => checkDashes('x.html', page(bad)), /dash/);
    assert.throws(() => checkDashes('x.html', page('Ok', `<em>${bad}</em>`)), /dash/);
    assert.throws(() => checkDashes('x.html', page('Ok', 'Ok', bad)), /dash/);
  }
  checkDashes('x.html', page('Bre-B and M-PESA, 2025\u20132026'));
});
