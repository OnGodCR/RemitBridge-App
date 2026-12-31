/**
 * The app's web export, plus a small stand-in for Supabase that answers with real prices the
 * engine fetched on this machine. For places that can't reach Supabase, such as the cloud.
 *
 *   cd mobile && EXPO_PUBLIC_SUPABASE_URL=https://mock.test EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=x npx expo export -p web --output-dir /tmp/web
 *   the engine, run without Supabase keys, writes engine/.local/store.json (engine/README.md)
 *
 * PLAYWRIGHT_DIR is a folder that `playwright` can be required from; WEB is the export's folder.
 */
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import http from 'node:http';

const pw = createRequire(process.env.PLAYWRIGHT_DIR ?? '/opt/node22/lib/node_modules/')('playwright');
export const { chromium } = pw;
const st = JSON.parse(readFileSync(new URL('../../engine/.local/store.json', import.meta.url)));
const name = (id) => ({ wise: 'Wise' })[id] ?? (st.providers?.[id]?.name || st.providers?.[id]) ?? id;
const plist = Array.isArray(st.providers) ? Object.fromEntries(st.providers.map((p) => [p.id, p.name])) : Object.fromEntries(Object.entries(st.providers).map(([k, v]) => [k, v.name ?? v]));
export const QUOTES = Object.values(st.quotes).filter((q) => q.validation_status === 'published').map((q, i) => ({ ...q, id: i + 1, provider_name: q.provider_id === 'wise' ? 'Wise' : plist[q.provider_id] ?? q.provider_id, is_stale: false, is_older: false }));
const sites = { wise: 'https://wise.com' };
const TABLES = {
  compare_quotes: QUOTES, latest_quotes: QUOTES, quotes: QUOTES,
  available_routes: [...new Map(QUOTES.map((q) => [q.route_id + q.delivery_method, { route_id: q.route_id, delivery_method: q.delivery_method }])).values()],
  providers: [...new Set(QUOTES.map((q) => q.provider_id))].map((id) => ({ id, name: id === 'wise' ? 'Wise' : plist[id], website: sites[id] ?? 'https://example.com/' })),
  app_settings: [{ key: 'whatsapp_number', value: '16019801089' }, { key: 'whatsapp_live', value: 'true' }],
};
const cache = new Map();
function query(url) {
  const u = new URL(url), t = u.pathname.split('/').pop();
  let rows = TABLES[t]; if (!rows) return [];
  for (const [k, v] of u.searchParams) {
    if (['select', 'order', 'limit', 'offset'].includes(k)) continue;
    const [, op, x] = /^(\w+)\.(.*)$/s.exec(v) ?? [];
    if (op === 'eq') rows = rows.filter((r) => String(r[k]) === x);
    if (op === 'in') { const s = new Set(x.slice(1, -1).split(',').map((y) => y.replace(/"/g, ''))); rows = rows.filter((r) => s.has(String(r[k]))); }
  }
  return rows;
}
const WEB = process.env.WEB ?? '/tmp/web';
export const APP = 'http://localhost:8099';
const types = { js: 'text/javascript', html: 'text/html', png: 'image/png', ttf: 'font/ttf', json: 'application/json', webp: 'image/webp' };
http.createServer((q, s) => {
  let p = WEB + decodeURIComponent(q.url.split('?')[0]); if (!existsSync(p) || p.endsWith('/')) p = WEB + '/index.html';
  let b = readFileSync(p); if (p.endsWith('.js')) b = b.toString().replace(/\.getLastNotificationResponse\(\)/g, '.getLastNotificationResponse&&null').replace(/\.isBoldTextEnabled\(\)/g, '.isBoldTextEnabled&&Promise.resolve(false)').replace(/[\w$]+(?:\.[\w$]+)*\.resolveAssetSource\(/g, 'globalThis.__ras(');
  s.writeHead(200, { 'content-type': types[p.split('.').pop()] ?? 'application/octet-stream' }); s.end(b);
}).listen(8099);
export async function open({ width = 440, height = 956, scale = 1, lang = 'en', dark = false, home = 'us-in', extra = {} } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true, colorScheme: dark ? 'dark' : 'light', locale: 'en-US', timezoneId: 'America/Los_Angeles' });
  await ctx.route((u) => !u.href.startsWith(APP), async (r) => {
    const q = r.request(), url = q.url(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    if (url.includes('mock.test')) {
      if (url.includes('rate_alerts')) return r.fulfill({ status: 400, headers: h, body: JSON.stringify({ code: '42703', message: 'column rate_alerts.kind does not exist' }) });
      let rows = query(url); const one = (q.headers().accept ?? '').includes('vnd.pgrst.object');
      return r.fulfill({ status: one && !rows.length ? 406 : 200, headers: h, body: JSON.stringify(one ? rows[0] ?? {} : rows) });
    }
    if (url.includes('api.frankfurter.dev')) { if (!cache.has(url)) cache.set(url, execFileSync('curl', ['-sS', '-m', '20', url])); return r.fulfill({ status: 200, headers: h, body: cache.get(url) }); }
    return r.abort();
  });
  await ctx.addInitScript(([home, lang, extra]) => {
    globalThis.__ras = (x) => (x && typeof x === 'object' && x.width ? x : { width: 4, height: 3, uri: x && x.uri });
    if (!localStorage.getItem('rb.onboarded')) for (const [k, v] of Object.entries({ 'rb.onboarded': '1', 'rb.homeRoute': home, 'rb.language': lang, 'rb.ageGate': 'ok', 'rb.remmyConsent.v2': '1', ...extra })) localStorage.setItem(k, v);
  }, [home, lang, extra]);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  return { browser, ctx, page, errors };
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function tab(page, i) {
  await page.evaluate((i) => { const b = document.querySelectorAll('button[role=tab]')[i]; b?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b?.click(); }, i);
  await sleep(1500);
  await page.evaluate((i) => { const root = document.querySelector('[class*="nativeTabsContainer"]'); if (!root) return; let n = 0; for (const c of root.children) { if (String(c.className).includes('navigationMenuRoot')) { c.style.display = 'none'; continue; } c.style.display = n === i ? 'flex' : 'none'; c.style.height = '100vh'; n++; } }, i);
}
export const hideTabs = (page) => page.addStyleTag({ content: '[class*="navigationMenuRoot"]{display:none!important}' });
export const settle = (page) => page.evaluate(() => { for (const el of document.querySelectorAll('div')) { const s = el.style; if (s.opacity === '0' || (s.opacity && Number(s.opacity) < 1 && s.transform)) { s.opacity = '1'; s.transform = 'none'; } } });
