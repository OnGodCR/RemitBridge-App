/**
 * The app's tool screens (Fair rate, TrueCost, Rate history, Scam check) for the two websites, with
 * live rates, from any machine that can reach Supabase and Frankfurter. TrueCost is filled in with
 * $200, a $4.99 fee and 19.40 pesos to the dollar. Nothing is written: every write is answered here.
 *
 *   cd mobile && EXPO_PUBLIC_SUPABASE_URL=... EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=... npx expo export -p web --output-dir /tmp/web
 *   node marketing/store-pictures/capture-tools.mjs /tmp/shots fair-rate true-cost rate-history scam-check
 */
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import http from 'node:http';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const WEB = process.env.WEB ?? '/tmp/web',
  types = {
    js: 'text/javascript',
    html: 'text/html',
    png: 'image/png',
    ttf: 'font/ttf',
    json: 'application/json',
    webp: 'image/webp',
  };
http
  .createServer((q, s) => {
    let p = WEB + decodeURIComponent(q.url.split('?')[0]);
    if (!existsSync(p) || p.endsWith('/')) p = WEB + '/index.html';
    let b = readFileSync(p);
    if (p.endsWith('.js'))
      b = b
        .toString()
        .replace(/\.getLastNotificationResponse\(\)/g, '.getLastNotificationResponse&&null')
        .replace(/\.isBoldTextEnabled\(\)/g, '.isBoldTextEnabled&&Promise.resolve(false)')
        .replace(/[\w$]+(?:\.[\w$]+)*\.resolveAssetSource\(/g, 'globalThis.__ras(');
    s.writeHead(200, { 'content-type': types[p.split('.').pop()] ?? 'application/octet-stream' });
    s.end(b);
  })
  .listen(8099);
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const browser = await chromium.launch();
const [OUT, ...shots] = process.argv.slice(2);
await Promise.all(
  shots.map(async (n) => {
    const ctx = await browser.newContext({
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      hasTouch: true,
      colorScheme: 'light',
      locale: 'en-US',
      timezoneId: 'America/Los_Angeles',
    });
    await ctx.route(
      (u) => !u.href.startsWith('http://localhost:8099'),
      async (r) => {
        const q = r.request(),
          h = {
            'access-control-allow-origin': '*',
            'access-control-allow-headers': '*',
            'access-control-allow-methods': '*',
            'content-type': 'application/json',
          };
        if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
        if (q.method() !== 'GET' || /events/.test(q.url())) return r.fulfill({ status: 201, headers: h, body: '' });
        if (!/supabase\.co|frankfurter/.test(q.url())) return r.abort();
        const a = ['-sS', '-m', '25'];
        for (const k of ['apikey', 'accept', 'range']) if (q.headers()[k]) a.push('-H', `${k}: ${q.headers()[k]}`);
        try {
          const { stdout } = await run('curl', [...a, q.url()], { maxBuffer: 5e7 });
          return r.fulfill({ status: 200, headers: h, body: stdout });
        } catch (e) {
          console.log('fail', q.url().slice(0, 90));
          return r.abort();
        }
      },
    );
    await ctx.addInitScript(() => {
      globalThis.__ras = (x) => (x && typeof x === 'object' && x.width ? x : { width: 4, height: 3, uri: x && x.uri });
      for (const [k, v] of Object.entries({
        'rb.onboarded': '1',
        'rb.homeRoute': 'us-in',
        'rb.language': 'en',
        'rb.ageGate': 'ok',
        'rb.remmyConsent.v2': '1',
      }))
        localStorage.setItem(k, v);
    });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(n, String(e).slice(0, 200)));
    await page.goto('http://localhost:8099/' + n);
    await page.waitForTimeout(9000);
    await page.addStyleTag({ content: '[class*="navigationMenuRoot"]{display:none!important}' });
    if (n === 'true-cost') {
      const i = page.locator('input');
      await i.nth(1).fill('4.99');
      await i.nth(2).fill('19.40');
      await page.waitForTimeout(2500);
      await page.evaluate(() => {
        const e = [...document.querySelectorAll('*')]
          .filter((x) => x.children.length === 0 && /really cost/i.test(x.textContent))
          .pop();
        let p = e;
        while (p && !(p.scrollHeight > p.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(p).overflowY)))
          p = p.parentElement;
        p.scrollTop += e.getBoundingClientRect().top - 250;
      });
      await page.waitForTimeout(500);
    }
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('div')) {
        const s = el.style;
        if (s.opacity === '0' || (s.opacity && Number(s.opacity) < 1 && s.transform)) {
          s.opacity = '1';
          s.transform = 'none';
        }
      }
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/${n}.png` });
  }),
);
await browser.close();
process.exit(0);
