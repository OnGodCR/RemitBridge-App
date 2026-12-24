/**
 * Draws the App Store and Google Play pictures from scenes.mjs.
 *   node marketing/store-pictures/render.mjs <screens folder> <out folder> [size...]
 * The screens come from capture.mjs, the big Remmys from remmy3d.mjs (run that first).
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { SCENES, spread, banner } from './scenes.mjs';

// [width, height, tablet]. Google Play takes nothing longer than 2:1, hence its own phone size.
const SIZES = { 'iphone-6.9': [1320, 2868, false], 'ipad-13': [2064, 2752, true], 'play-phone': [1080, 1920, false], 'play-tablet': [1440, 2560, true] };
const [raw, out, ...only] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)), url = (p) => pathToFileURL(path.resolve(p)).href;
const remmy = (n) => url(path.join(here, 'remmy', `${n}.png`));
const css = (W, H) => `@font-face{font-family:J;src:url(${url(path.join(here, '../../site/fonts/PlusJakartaSans_800ExtraBold.ttf'))})}
*{box-sizing:border-box;margin:0}html,body{overflow:hidden}
.page{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;font-family:J;font-weight:800;color:#fff}
.wide{position:absolute;top:0;height:100%}
.spread{background:radial-gradient(84% 56% at 88% 105%,#fff 0 26%,#e3f3ec 44%,#7fbfa8 66%,rgba(20,112,90,0) 96%),#14705a}
.a{background:linear-gradient(#14705a 0 30%,#e8f5ef 78%,#fff)}.b{background:linear-gradient(#0e5a47 0 30%,#e6f2ed 78%,#fff)}.c{background:linear-gradient(#2f8f73 0 30%,#ebf7f2 78%,#fff)}
b{position:absolute;line-height:1;letter-spacing:-.045em;white-space:nowrap;font-weight:800}
i{position:absolute;font-style:normal;letter-spacing:-.015em;white-space:nowrap}
h1{position:absolute;left:0;right:0;text-align:center;line-height:1.08;letter-spacing:-.03em;font-weight:800;z-index:3}
.r{position:absolute;display:block}
.ghost{position:absolute;color:#fff;opacity:.2;line-height:1}
.panel{position:absolute;overflow:hidden;border-radius:${W * 0.058}px;background:#f9fafb;box-shadow:0 0 0 ${W * 0.0045}px #bfe3d5}
.panel img{display:block}
.fade{position:absolute;left:0;right:0;bottom:0;height:${H * 0.12}px;background:linear-gradient(rgba(255,255,255,0),#fff);z-index:4}`;
const browser = await chromium.launch({ channel: 'chrome' });
async function draw(file, [w, h], W, body, cls, extra = '') { const page = await browser.newPage({ viewport: { width: w, height: h } }); const k = w / W;
  const file0 = path.join(out, '.page.html'); writeFileSync(file0, `<!DOCTYPE html><meta charset="utf-8"><style>${css(W, h / k)}${extra}</style><div class="page ${cls}" style="width:${W}px;height:${h / k}px;transform:scale(${k})">${body}</div>`); await page.goto(url(file0));
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())])); await page.screenshot({ path: file }); await page.close(); }
for (const [name, [w, h, tablet]] of Object.entries(SIZES)) { if (only.length && !only.includes(name)) continue; const W = tablet ? 1760 : 1320, H = (h / w) * W, dir = path.join(out, name); mkdirSync(dir, { recursive: true });
  const c = { W, H, tablet, remmy, screen: (n) => url(path.join(raw, tablet ? 'tablet' : 'phone', `${n}.png`)) }, wide = (i) => `<div class="wide spread" style="left:${-i * W}px;width:${2 * W}px">${spread(c)}</div>`;
  await draw(path.join(dir, '01-get-more.png'), [w, h], W, wide(0), ''); await draw(path.join(dir, '02-money-home.png'), [w, h], W, wide(1), '');
  for (const s of SCENES) await draw(path.join(dir, `${s.slug}.png`), [w, h], W, s.draw(c) + '<div class="fade"></div>', s.tone); console.log(name); }
if (!only.length || only.includes('feature-graphic')) await draw(path.join(out, 'play-feature-graphic.png'), [1024, 500], 1024, banner({ remmy }), 'spread', '.spread{background:radial-gradient(70% 90% at 78% 112%,#fff 0 20%,#e3f3ec 40%,#7fbfa8 64%,rgba(20,112,90,0) 92%),#14705a}');
rmSync(path.join(out, '.page.html'), { force: true }); await browser.close();
