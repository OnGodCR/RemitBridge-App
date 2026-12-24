/**
 * Captures the app's real screens for the store pictures (render.mjs), from the web render at
 * http://localhost:8088 (`npx expo start --web --port 8088` in mobile/), with live prices.
 *
 *   node marketing/store-pictures/capture.mjs <group> <width> <height> <scale> <out folder>
 *
 * Groups: tabs, games, remmy, quote. Phone is 440 956 3, tablet 820 1093 2.5. They can run at the
 * same time. The remmy group asks the real assistant one question. The web render pushes "USD"
 * out of the amount box on phones; it was painted over by hand on 2026-12-23.
 */
// Setup: system Chrome through playwright-core, the web render of the app with two
// native-only calls patched out at load, and analytics writes blocked so captures leave no
// events in production.
import { mkdirSync } from 'node:fs';

import { chromium } from 'playwright-core';

const APP = 'http://localhost:8088';

async function open({ width = 440, height = 956, scale = 3, home = 'us-in' } = {}) {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    isMobile: false,
    hasTouch: true,
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles',
  });
  const blocked = [];
  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (url.includes('entry.bundle')) {
      const res = await route.fetch();
      let body = await res.text();
      body = body
        .replace(/\.getLastNotificationResponse\(\)/g, '.getLastNotificationResponse&&null')
        .replace(/\.isBoldTextEnabled\(\)/g, '.isBoldTextEnabled&&Promise.resolve(false)')
        .replace(/[\w$]+(?:\.[\w$]+)*\.resolveAssetSource\(/g, 'globalThis.__ras(');
      return route.fulfill({ response: res, body });
    }
    if (url.includes('supabase.co') && req.method() !== 'GET' && /\/rest\/v1\/events/.test(url)) {
      blocked.push(url);
      return route.fulfill({ status: 201, body: '' });
    }
    return route.continue();
  });
  await context.addInitScript((home) => {
    globalThis.__ras = (x) => (x && typeof x === 'object' && x.width ? x : { width: 4, height: 3, uri: x && x.uri });
    localStorage.setItem('rb.onboarded', '1');
    localStorage.setItem('rb.homeRoute', home);
    localStorage.setItem('rb.language', 'en');
    localStorage.setItem('rb.ageGate', 'ok');
    localStorage.setItem('rb.remmyConsent.v2', '1');
  }, home);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  return { browser, context, page, errors, blocked };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Shows only tab i (0 Compare, 1 Scan, 2 WhatsApp, 3 Tools, 4 Learn), full height, no web tab buttons. */
async function showTab(page, i) {
  await page.evaluate((i) => {
    const btn = document.querySelectorAll('button[role=tab]')[i];
    btn?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    btn?.click();
  }, i);
  await new Promise((r) => setTimeout(r, 2500));
  await page.evaluate((i) => {
    const root = document.querySelector('[class*="nativeTabsContainer"]');
    if (!root) return;
    let n = 0;
    for (const c of root.children) {
      if (String(c.className).includes('navigationMenuRoot')) { c.style.display = 'none'; continue; }
      c.style.display = n === i ? 'flex' : 'none';
      c.style.height = '100vh';
      n++;
    }
  }, i);
}
/** Hides the web tab button row on pushed screens (kept in the DOM under the stack). */
async function hideTabButtons(page) {
  await page.addStyleTag({ content: '[class*="navigationMenuRoot"]{display:none!important}' });
}

/** Ends entrance animations that the web render leaves at their first frame (opacity 0, scaled). */
async function settle(page) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('div')) {
      const s = el.style;
      if (s.opacity === '0' || (s.opacity && Number(s.opacity) < 1 && s.transform)) { s.opacity = '1'; s.transform = 'none'; }
    }
  });
}

const [group, w, h, s, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const { browser, page } = await open({ width: +w, height: +h, scale: +s, home: 'us-in' });
page.setDefaultTimeout(60000);
const shot = async (n) => { await settle(page); await sleep(600); await page.screenshot({ path: `${out}/${n}.png` }); console.log(n); };
const go = async (p, ms = 7000) => { await page.goto(APP + p); await sleep(ms); };
if (group === 'tabs') {
  await go('/', 9000);
  await showTab(page, 0); await sleep(1500); await shot('compare');
  await showTab(page, 1); await sleep(1200); await shot('scan');
  await showTab(page, 2); await sleep(1200); await shot('whatsapp');
  await showTab(page, 4); await sleep(1200); await shot('learn');
}
if (group === 'games') {
  await go('/module/basics'); await hideTabButtons(page); await shot('module');
  await go('/lesson/basics?mode=match'); await hideTabButtons(page);
  for (let k = 0; k < 5; k++) { await page.getByText(/^Continue$/).first().click({ force: true }); await sleep(1200); }
  await shot('match');
  await go('/yearly-cost', 6000); await hideTabButtons(page); await shot('yearly');
}
if (group === 'remmy') {
  await go('/remmy'); await hideTabButtons(page);
  await page.getByPlaceholder('Ask Remmy').fill('Who gives my mom the most for $500 to India?');
  await page.getByLabel('Send', { exact: true }).click({ force: true });
  await sleep(25000); await shot('remmy');
}
if (group === 'quote') {
  await go('/', 9000); await showTab(page, 0); await sleep(1500);
  await page.getByText('WorldRemit').first().click({ force: true }); await sleep(6000);
  await hideTabButtons(page); await shot('quote');
}
process.exit(0);
