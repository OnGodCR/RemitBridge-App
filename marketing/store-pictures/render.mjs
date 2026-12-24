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
.page{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;font-family:J;background:#e4f1ec}
h1{position:absolute;left:0;right:0;top:90px;text-align:center;font-weight:800;font-size:122px;line-height:1.06;letter-spacing:-.03em;color:#fff}
h1 span{display:inline-block;width:1200px;padding:44px 30px 56px;border-radius:64px;background:#14705a;box-shadow:0 18px 0 #0d5443}
h1.banner{left:56px;right:auto;top:64px;text-align:left;font-size:70px;color:#10332a}
.ground{position:absolute;left:0;right:0;bottom:0;height:92px;background:#14705a}
.panel{position:absolute;bottom:0;overflow:hidden;border-radius:72px 72px 0 0;box-shadow:0 0 0 14px #fff}
.panel img{display:block;width:100%}
.bubble,.chat{position:relative;background:#fff;color:#10332a;font-weight:800;font-size:58px;line-height:1.14;letter-spacing:-.015em;padding:38px 46px 42px;border-radius:48px;box-shadow:0 12px 0 #bcdccf}
.bubble:before{content:"";position:absolute;left:-26px;bottom:48px;width:60px;height:46px;background:#fff;clip-path:polygon(0 62%,100% 0,100% 100%)}
.chat{display:inline-block;background:#d8fbd0;white-space:nowrap}
.source{position:absolute;left:0;right:0;bottom:0;padding:58px 60px 38px;background:#e4f1ec;color:#10332a;font-weight:700;font-size:32px;line-height:1.3;text-align:center;text-wrap:balance}
.remmy{display:block}`;

const browser = await chromium.launch({ channel: 'chrome' });
for (const [name, [w, h, W, tablet = false]] of Object.entries(SIZES)) {
  if (only.length && !only.includes(name)) continue;
  const dir = path.join(out, name), k = w / W, H = h / k;
  mkdirSync(dir, { recursive: true });
  const screen = (n) => pathToFileURL(path.resolve(screens, tablet ? 'tablet' : 'phone', `${n}.png`)).href;
  await Promise.all(SCENES.map(async (s, i) => {
    const file = path.join(path.resolve(out), `.${name}-${s.slug}.html`);
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="page" style="width:${W}px;height:${H}px;transform:scale(${k});">${s.draw({ W, H, tablet, screen })}</div>`);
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
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="page" style="width:1024px;height:500px;">${BANNER.draw()}</div>`);
  const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, 'play-feature-graphic.png') });
}
await browser.close();
