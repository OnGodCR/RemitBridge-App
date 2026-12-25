/**
 * Draws the carousels in posts.mjs: node marketing/stills/render.mjs [calendar id...]
 * Slides land in out/<id>/1.jpg and up, 1080 by 1440 (Instagram's tall size, which TikTok and Facebook take too).
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { POSTS } from './posts.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), url = (p) => pathToFileURL(path.resolve(here, p)).href;
const mark = `<svg class="mark" viewBox="8 14 48 38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 33Q32 17 53 33"/><path d="M22 48v-6q10-9 20 0v6"/></svg>`;
const css = `@font-face{font-family:J;src:url(${url('../../site/fonts/PlusJakartaSans_700Bold.ttf')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1440px;overflow:hidden;position:relative;background:#0b3d31;color:#fff}
.photo{position:absolute;inset:0;width:1080px;height:1440px;object-fit:cover;filter:contrast(1.08) saturate(1.08)}
.rise{position:absolute;inset:0;background:linear-gradient(rgba(12,96,74,0) 48%,rgba(10,84,65,.5) 62%,rgba(8,66,51,.95) 78%,#0f7a5f 100%)}
.top{position:absolute;inset:0;background:linear-gradient(rgba(10,60,47,.3),rgba(10,60,47,0) 16%)}
.mark{position:absolute;right:54px;top:54px;width:86px;filter:drop-shadow(0 1px 9px rgba(5,50,38,.65))}
.source{position:absolute;left:56px;top:62px;font:700 25px J}
h1{position:absolute;left:0;right:0;bottom:70px;text-align:center;font-family:'Helvetica Neue';font-weight:900;font-stretch:condensed;line-height:calc(.93*var(--tall));--tall:1.3;letter-spacing:-.012em;white-space:nowrap}
h1 span{display:block;transform:scaleY(var(--tall));transform-origin:50% 100%}h1 em{font-style:normal;color:#6ff7bd}
.end{background:radial-gradient(74% 44% at 50% 31%,#d9f5ea,#8fd4bb 42%,#0f7a5f 92%,#0a5442)}.end .remmy{position:absolute;left:50%;top:96px;height:600px;transform:translateX(-50%)}
.end h1{bottom:210px}.end p{position:absolute;left:0;right:0;bottom:104px;text-align:center;font:700 40px/1.3 J}`;
const words = (s) => `<h1>${s.words.map((w) => `<span>${w.replace(/\*(.+?)\*/g, '<em>$1</em>')}</span>`).join('')}</h1>`;
const slide = (s) => s.end
  ? `<body class="end">${mark}<img class="remmy" src="${url('../store-pictures/remmy/wink.png')}">${words(s)}<p>RemitBridge. Free on iPhone and Android.</p>`
  : `<body><img class="photo" src="${url(s.photo)}" style="object-position:${s.at};transform:scale(${s.zoom});transform-origin:${s.at}"><div class="top"></div><div class="rise"></div>${mark}${s.source ? `<div class="source">${s.source}</div>` : ''}${words(s)}`;

const only = process.argv.slice(2), browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage({ viewport: { width: 1080, height: 1440 } });
const temp = path.join(here, 'out', '.slide.html');
for (const [id, slides] of Object.entries(POSTS)) {
  if (only.length && !only.includes(id)) continue;
  const dir = path.join(here, 'out', id); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  for (const [i, s] of slides.entries()) {
    writeFileSync(temp, `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style>${slide(s)}`); await page.goto(url(temp));
    // The words fill the slide's width, whatever they are, up to a height that leaves the photo room.
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((x) => x.decode())); const h = document.querySelector('h1'); h.style.fontSize = '100px'; h.style.width = 'max-content';
      const k = Math.min(960 / h.offsetWidth, 520 / h.offsetHeight); h.style.width = ''; h.style.fontSize = `${Math.floor(100 * k)}px`; });
    await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 92 });
  }
  console.log(`${id}: ${slides.length} slides`);
}
rmSync(temp, { force: true }); await browser.close();
