/**
 * Draws the carousels in posts.mjs and posts/: node marketing/stills/render.mjs [calendar id...]
 * Slides land in out/<id>/1.jpg and up, 1080 by 1350 (4:5), the tallest a carousel can be everywhere: Instagram on the web and
 * in the app, Facebook and TikTok. They were 1080 by 1440 until 2026-12-26, and Instagram cut them (D272).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const here = path.dirname(fileURLToPath(import.meta.url)), url = (p) => pathToFileURL(path.resolve(here, p)).href;
// December is in posts.mjs. January on is in posts/, one file per batch, so two people can write at once.
const POSTS = {}; for (const f of ['posts.mjs', ...readdirSync(path.join(here, 'posts')).filter((f) => f.endsWith('.mjs')).sort().map((f) => `posts/${f}`)]) for (const [id, slides] of Object.entries((await import(url(f))).POSTS)) { if (POSTS[id]) throw new Error(`${id} is in two files`); POSTS[id] = slides; }
const mark = `<svg class="mark" viewBox="8 14 48 38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 33Q32 17 53 33"/><path d="M22 48v-6q10-9 20 0v6"/></svg>`;
const css = `${[['600', '600SemiBold'], ['700', '700Bold'], ['800', '800ExtraBold']].map(([w, f]) => `@font-face{font-family:J;font-weight:${w};src:url(${url(`../../site/fonts/PlusJakartaSans_${f}.ttf`)})}`).join('')}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#0b3d31;color:#fff}
.photo{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;filter:contrast(1.08) saturate(1.08)}
.rise{position:absolute;inset:0;background:linear-gradient(rgba(12,96,74,0) 48%,rgba(10,84,65,.5) 62%,rgba(8,66,51,.95) 78%,#0f7a5f 100%)}
.top{position:absolute;inset:0;background:linear-gradient(rgba(10,60,47,.3),rgba(10,60,47,0) 16%)}
.mark{position:absolute;right:54px;top:54px;width:86px;filter:drop-shadow(0 1px 9px rgba(5,50,38,.65))}
.source{position:absolute;left:56px;top:62px;font:700 25px J}
h1{position:absolute;left:0;right:0;bottom:70px;text-align:center;font-family:'Helvetica Neue';font-weight:900;font-stretch:condensed;line-height:calc(.93*var(--tall));--tall:1.3;letter-spacing:-.012em;white-space:nowrap}
h1 span{display:block;transform:scaleY(var(--tall));transform-origin:50% 100%}h1 em{font-style:normal;color:#6ff7bd}
.end{background:radial-gradient(74% 44% at 50% 31%,#d9f5ea,#8fd4bb 42%,#0f7a5f 92%,#0a5442)}.end .remmy{position:absolute;left:50%;top:96px;height:600px;transform:translateX(-50%)}
.info{color:#1c2a26;background:#f3ecd9;font-family:J}.info.dark{color:#fbfcf9}.info .photo{filter:none;object-position:50% 50%}
.info h2{position:absolute;left:76px;right:76px;top:164px;font:800 108px/1.04 J;letter-spacing:-.025em;text-wrap:balance}.info .under{position:absolute;left:76px;right:90px;font:600 46px/1.34 J;text-wrap:pretty}
.stores img{height:136px;display:block}.stores{display:grid;grid-template-columns:auto auto;gap:34px 26px;justify-content:start;margin-top:26px}.stores span{height:136px;overflow:hidden;width:457px;position:relative}.stores span img{position:absolute;height:202px;left:-33px;top:-33px}.stores p{grid-column:1/-1;font:800 54px/1.2 J}
.read .wall{position:absolute;inset:0;background-size:1900px auto;background-position:0 0}.read .under img{width:900px;display:block;border:16px solid #fff;transform:rotate(-1.4deg);box-shadow:0 26px 40px rgba(40,28,8,.34);margin:14px 0 58px 12px}.read .under p{font:800 56px/1.16 J;letter-spacing:-.015em;text-wrap:balance}.read .under b{display:block;font:800 42px/1.2 J;color:#0c5f48;margin-top:30px;white-space:nowrap}
.info .mark{right:70px;top:62px;width:74px;filter:none}.info.cover h2{left:120px;right:110px;font-size:98px}.info.cover .under{left:120px;right:120px}.info.cover .mark{right:120px}.info:not(.dark) .mark{stroke:#14705a}
.end h1{bottom:210px}.end p{position:absolute;left:0;right:0;bottom:104px;text-align:center;font:700 40px/1.3 J}`;
// A carousel about a blog post shows that post right before the app: its cover, its title and a link short enough to type (Angad, 2026-12-25). Other carousels don't.
const plan = Object.fromEntries(JSON.parse(readFileSync(path.join(here, '../dashboard/calendar.json'))).map((r) => [r.id, r]));
const COVERS = '../../../RemitBridge-System-Labs---Website/public/og';
const withPost = (id, slides) => plan[id]?.blog && !slides.some((s) => s.photo) ? [...slides.slice(0, -1), { blog: plan[id].blog, title: Object.values(plan).find((r) => r.series === 'Blog post' && r.blog === plan[id].blog).title, wall: slides.find((s) => s.art && !s.tone).art[1] }, slides.at(-1)] : slides;
const read = (s) => `<body class="info read"><div class="wall" style="background-image:url(${url(`art/${still(s.wall)}.jpg`)})"></div>${mark}<h2>Read the whole post</h2><div class="under"><img src="${url(`${COVERS}/post-${s.blog}.jpg`)}"><p>${s.title}</p><b>app.remitbridgelabs.org/blog/${s.blog}</b></div>`;
const words = (s) => `<h1>${s.words.map((w) => `<span>${w.replace(/\*(.+?)\*/g, '<em>$1</em>')}</span>`).join('')}</h1>`;
// Google's picture has clear space around the badge, so it's cropped to match Apple's.
const stores = `<div class="under stores"><img src="${url('../../site/app-store-badge.svg')}"><span><img src="${url('../../site/google-play-badge.png')}"></span><p>Link in bio</p></div>`;
// Facebook shows the first slide cropped to 900 wide in the feed, so its words stay 120 in from each side (D272).
const info = (s, i, first) => `<body class="info ${s.tone || ''}${first ? ' cover' : ''}"><img class="photo" src="${url(`art/${i}.jpg`)}">${mark}<h2>${s.title}</h2>${s.badges ? stores : `<p class="under">${s.body}</p>`}`;
// The paper art comes from the video engine, one still per slide.
const paper = (slides) => { const [n] = slides.find((s) => s.art).art, dir = path.join(here, 'art'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir); const r = spawnSync('node', ['render.mjs', 'stills', dir, '40', ...slides.filter((s) => s.art).map((s) => String(s.art[1]))], { cwd: path.join(here, '../dilemmas'), env: { ...process.env, STORY: String(n) }, stdio: ['ignore', 'inherit', 'ignore'] }); if (r.status) throw new Error('the paper art did not draw'); };
const still = (t) => t.toFixed(2).padStart(5, '0');
const slide = (s, i) => s.blog ? read(s) : s.art ? info(s, still(s.art[1]), i === 0) : s.end
  ? `<body class="end">${mark}<img class="remmy" src="${url('../store-pictures/remmy/wink.png')}">${words(s)}<p>RemitBridge. Free on iPhone and Android.</p>`
  : `<body><img class="photo" src="${url(s.photo)}" style="object-position:${s.at};transform:scale(${s.zoom});transform-origin:${s.at}"><div class="top"></div><div class="rise"></div>${mark}${s.source ? `<div class="source">${s.source}</div>` : ''}${words(s)}`;

const only = process.argv.slice(2), browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
const temp = path.join(here, 'out', '.slide.html');
for (const [id, own] of Object.entries(POSTS)) {
  if (only.length && !only.includes(id)) continue; const slides = withPost(id, own);
  const dir = path.join(here, 'out', id); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); if (slides.some((s) => s.art)) paper(slides);
  for (const [i, s] of slides.entries()) {
    writeFileSync(temp, `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style>${slide(s, i)}`); await page.goto(url(temp));
    // The words fill the slide's width, whatever they are, up to a height that leaves the photo room.
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((x) => x.decode())); const h2 = document.querySelector('h2'); if (h2) { document.querySelector('.under').style.top = `${h2.offsetTop + h2.offsetHeight + 34}px`; return; } const h = document.querySelector('h1'); h.style.fontSize = '100px'; h.style.width = 'max-content';
      const k = Math.min(960 / h.offsetWidth, 520 / h.offsetHeight); h.style.width = ''; h.style.fontSize = `${Math.floor(100 * k)}px`; });
    await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 92 });
  }
  console.log(`${id}: ${slides.length} slides`);
}
rmSync(temp, { force: true }); await browser.close();
