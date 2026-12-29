/**
 * Films the real app picking a country and typing an amount, for "all you have to do is pick a country":
 *   node marketing/my-videos/appfilm.mjs pick Mexico 300
 * Needs the web render at http://localhost:8088 (see ../store-pictures/capture.mjs, which this copies its setup from).
 * Every frame goes to work/broll-own/<name>/ with the moment it was drawn, and the moments of each tap are printed.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const [name, country, amount] = process.argv.slice(2), dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'work/broll-own', name);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: 'dark', locale: 'en-US', timezoneId: 'America/Los_Angeles' });
await context.route('**/*', async (route) => {
  const req = route.request(), url = req.url();
  if (url.includes('entry.bundle')) {
    const res = await route.fetch(); let body = await res.text();
    body = body.replace(/\.getLastNotificationResponse\(\)/g, '.getLastNotificationResponse&&null').replace(/\.isBoldTextEnabled\(\)/g, '.isBoldTextEnabled&&Promise.resolve(false)').replace(/[\w$]+(?:\.[\w$]+)*\.resolveAssetSource\(/g, 'globalThis.__ras(');
    return route.fulfill({ response: res, body });
  }
  if (url.includes('supabase.co') && req.method() !== 'GET' && /\/rest\/v1\/events/.test(url)) return route.fulfill({ status: 201, body: '' });
  return route.continue();
});
await context.addInitScript(() => {
  globalThis.__ras = (x) => (x && typeof x === 'object' && x.width ? x : { width: 4, height: 3, uri: x && x.uri });
  for (const [k, v] of [['rb.onboarded', '1'], ['rb.homeRoute', 'us-in'], ['rb.language', 'en'], ['rb.ageGate', 'ok'], ['rb.remmyConsent.v2', '1']]) localStorage.setItem(k, v);
});
const page = await context.newPage(); page.setDefaultTimeout(60000);
await page.goto('http://localhost:8088/'); await sleep(9000);
await page.addStyleTag({ content: '[class*="navigationMenuRoot"]{display:none!important} input{outline:none!important;min-width:0!important;max-width:100%!important} html,body{overflow-x:clip}' });
await page.evaluate(() => { const root = document.querySelector('[class*="nativeTabsContainer"]'); let n = 0; for (const c of root?.children ?? []) { if (String(c.className).includes('navigationMenuRoot')) continue; c.style.display = n === 0 ? 'flex' : 'none'; c.style.height = '100vh'; n++; } });
const settle = () => page.evaluate(() => { for (const el of document.querySelectorAll('div')) { const s = el.style; if (s.opacity === '0' || (s.opacity && Number(s.opacity) < 1 && s.transform)) { s.opacity = '1'; s.transform = 'none'; } } });
await settle(); await sleep(800);
let n = 0; const snap = async (label) => { const f = `${String(n++).padStart(2, '0')}-${label}.png`; await settle(); await page.evaluate(() => { for (const el of document.querySelectorAll('*')) if (el.scrollLeft) el.scrollLeft = 0; }); await page.screenshot({ path: path.join(dir, f) }); console.log(f); };
await snap('start');
if (process.env.LOOK) { writeFileSync(path.join(dir, 'aria.txt'), await page.locator('body').ariaSnapshot()); process.exit(0); }
await page.getByRole('button', { name: /^To: / }).first().click({ force: true }); await sleep(1500); await snap('sheet');
await page.getByText(country, { exact: true }).last().click({ force: true }); await sleep(3500); await snap('picked');
const box = page.locator('input').first(); await box.click({ force: true }); await box.fill(''); await sleep(500); await snap('typed0');
for (let k = 1; k <= amount.length; k++) { await box.pressSequentially(amount[k - 1]); await sleep(250); await snap(`typed${k}`); }
await sleep(3000); await snap('result');
await browser.close();
