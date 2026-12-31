/**
 * Captures one language's screens through offline.mjs, for render.mjs.
 *   node marketing/store-pictures/capture-language.mjs <en|es|vi|hi> <phone|tablet> <screens folder>
 * English pictures use capture.mjs instead, so that Remmy's answer and the prices agree.
 */
import { open, tab, hideTabs, settle, sleep, APP, QUOTES } from './offline.mjs';
import { mkdirSync } from 'node:fs';
const [lang, form, folder] = process.argv.slice(2), tablet = form === 'tablet';
const out = `${folder}/${form}`; mkdirSync(out, { recursive: true });
const route = { en: 'us-in', hi: 'us-in', es: 'us-mx', vi: 'us-vn' }[lang];
const go2 = { en: 'Continue', es: 'Continuar', vi: 'Tiếp tục', hi: 'आगे बढ़ें' }[lang];
const { browser, page, errors } = await open({ lang, home: route, width: tablet ? 820 : 440, height: tablet ? 1093 : 956, scale: tablet ? 2.5 : 3 });
const shot = async (n) => { await settle(page); await sleep(500); await page.screenshot({ path: `${out}/${n}.png` }); };
const go = async (p, ms = 3000) => { await page.goto(APP + p); await sleep(ms); };
await go('/', 5000); await tab(page, 0); await shot('compare'); await tab(page, 1); await shot('scan'); await tab(page, 2); await shot('whatsapp');
const best = QUOTES.filter((q) => q.route_id === route && q.send_amount === 500).sort((a, b) => b.amount_received - a.amount_received);
await go('/quote/' + best[0].id); await hideTabs(page); await shot('quote'); console.log(lang, best.slice(0, 3).map((q) => q.provider_name + ' ' + q.amount_received));
await go('/lesson/basics?mode=match'); await hideTabs(page);
for (let k = 0; k < 5; k++) { const b = page.getByText(go2, { exact: true }).first(); if (!(await b.count())) break; await b.click({ force: true, timeout: 3000 }).catch(() => 0); await sleep(1000); }
await shot('match');
// The bank details check, with the usual made-up example numbers.
await go('/bank-details'); await hideTabs(page); if (lang === 'es') { await page.getByText('CLABE (México)').first().click(); await sleep(400); }
await page.locator('input').first().fill(lang === 'es' ? '032 180 00011835971 9' : 'GB29 NWBK 6016 1331 9268 19'); await sleep(600); await page.evaluate(() => document.activeElement.blur()); await shot('bank');
 console.log(errors.filter((e) => !e.includes('setPointer'))); await browser.close(); process.exit(0);
