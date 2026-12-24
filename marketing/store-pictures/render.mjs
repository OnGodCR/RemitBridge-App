/**
 * Draws the store pictures from real app screens.
 *
 *   node marketing/store-pictures/render.mjs <screens folder> <out folder> [size ...]
 *
 * The screens folder holds phone/ and tablet/ with compare, quote, remmy, scan, module, learn,
 * whatsapp and yearly (.png), captured from the app. With no size, every size is drawn,
 * and the Google Play banner.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { chromium } from 'playwright-core';

import { BANNER, SCENES } from './scenes.mjs';

const SIZES = {
  'iphone-6.9': [1320, 2868, 1320],
  'ipad-13': [2064, 2752, 1760, true],
  'play-phone': [1080, 1920, 1320],
  'play-tablet': [1440, 2560, 1500, true],
};
const [screens, out, ...only] = process.argv.slice(2);
const font = (w, f) => `@font-face{font-family:J;font-weight:${w};src:url("${pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../site/fonts', f))}")}`;
const css = `${font(700, 'PlusJakartaSans_700Bold.ttf')}${font(800, 'PlusJakartaSans_800ExtraBold.ttf')}
*{box-sizing:border-box;margin:0}html,body{overflow:hidden}
.page{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;font-family:J}
h1{position:absolute;left:0;right:0;margin:0 auto;width:1160px;text-align:center;font-weight:800;font-size:128px;line-height:1.06;letter-spacing:-.03em;text-wrap:balance}
.device{position:absolute;background:#10332a;border-radius:128px;padding:24px;box-shadow:0 22px 0 rgba(16,51,42,.28)}
.device.tablet{border-radius:72px;padding:34px}
.screen{border-radius:104px;overflow:hidden;background:#f9fafb}.tablet .screen{border-radius:40px}
.screen img{display:block;width:100%}
.status{position:relative;display:flex;align-items:center;justify-content:space-between;padding:0 62px;font-weight:800;font-size:36px}.tablet .status{font-size:26px;padding:0 40px}
.status i{position:absolute;left:50%;top:24px;margin-left:-118px;width:236px;height:66px;border-radius:33px;background:#050a08}
.status i.hole{margin-left:-20px;top:32px;width:40px;height:40px}
.bubble,.chat{position:relative;background:#fff;color:#10332a;font-weight:800;font-size:50px;line-height:1.16;letter-spacing:-.015em;padding:34px 42px 38px;border-radius:44px;box-shadow:0 12px 0 rgba(16,51,42,.2)}
.bubble:before{content:"";position:absolute;left:-26px;bottom:44px;width:60px;height:46px;background:#fff;clip-path:polygon(0 62%,100% 0,100% 100%)}
.chat{display:inline-block;background:#d8fbd0;padding:28px 40px 32px;white-space:nowrap}
.source{position:absolute;left:0;right:0;bottom:0;padding:26px 60px 34px;background:#ffb3c7;color:#10332a;font-weight:700;font-size:30px;line-height:1.3;text-align:center;text-wrap:balance}
.remmy{display:block}`;

const browser = await chromium.launch({ channel: 'chrome' });
for (const [name, [w, h, W, tablet = false]] of Object.entries(SIZES)) {
  if (only.length && !only.includes(name)) continue;
  const dir = path.join(out, name), k = w / W, H = h / k;
  mkdirSync(dir, { recursive: true });
  const screen = (n) => pathToFileURL(path.resolve(screens, tablet ? 'tablet' : 'phone', `${n}.png`)).href;
  await Promise.all(SCENES.map(async (s, i) => {
    const file = path.join(path.resolve(out), `.${name}-${s.slug}.html`);
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="page" style="width:${W}px;height:${H}px;transform:scale(${k});background:${s.bg}">${s.draw({ W, H, tablet, screen, android: name.startsWith('play') })}</div>`);
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(dir, `${String(i + 1).padStart(2, '0')}-${s.slug}.png`) });
    await page.close();
  }));
  console.log(name);
}
if (!only.length || only.includes('feature-graphic')) {
  const file = path.join(path.resolve(out), '.feature-graphic.html');
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="page" style="width:1024px;height:500px;background:${BANNER.bg}">${BANNER.draw()}</div>`);
  const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, 'play-feature-graphic.png') });
}
await browser.close();
