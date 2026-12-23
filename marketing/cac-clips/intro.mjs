// Renders the opening for one clip: node intro.mjs <clip 0..5> [t1,t2,... for stills]
// Needs work/plan.json and work/outN.mp4. Writes work/iN/000.png and on; join.py adds it to the clip.
import { createServer } from 'node:http'; import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { join, normalize, extname } from 'node:path'; import { execFileSync } from 'node:child_process';
const D = import.meta.dirname, R = join(D, '../..'), n = +process.argv[2], stills = process.argv[3]?.split(',').map(Number);
const { chromium } = createRequire(R + '/marketing/intro-video/x.js')('playwright-core');
const LEAD = 0.34; // how long the clip runs before the opening ends
// The caption over the whole video.
const HOOK = ['Remittances: one paycheck, three households', '“zero fees” still cost you 😭', 'what your old transfer really cost 👀', 'meet remmy 😎', 'sending money home? text this bot first 📲', 'how angad built remitbridge 👀'];
const p = JSON.parse(await readFile(D + '/work/plan.json'))[n], fps = p.fps, out = `${D}/work/i${n}`;
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${D}/work/out${n}.mp4`, '-frames:v', String(Math.ceil(LEAD * fps) + 2), '-start_number', '0', out + '/c%02d.png']);
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf' }, OK = ['/marketing/', '/site/fonts/'];
const sv = createServer(async (q, r) => { const u = normalize(q.url.split('?')[0]); try { if (!OK.some((a) => u.startsWith(a)) || !TYPE[extname(u)]) throw 0; const b = await readFile(R + u); r.writeHead(200, { 'content-type': TYPE[extname(u)] }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1'); await new Promise((r) => sv.once('listening', r));
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), g = await b.newPage(); g.on('pageerror', (e) => { console.log('ERR', e.message); process.exitCode = 1; }); g.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.log(m.text().slice(0, 900)); });
await g.goto(`http://127.0.0.1:${sv.address().port}/marketing/cac-clips/intro.html`); await g.waitForFunction(() => window.up); await g.evaluate(() => window.make());
const END = await g.evaluate(() => window.film.END), N = Math.round(END * fps), first = N - Math.round(LEAD * fps);
const url = (i) => `/marketing/cac-clips/work/i${n}/c${String(Math.max(0, i - first)).padStart(2, '0')}.png`;
for (const i of stills ? stills.map((t) => Math.round(t * fps)) : Array.from({ length: N }, (_, i) => i)) await writeFile(`${out}/${String(i).padStart(3, '0')}.png`, Buffer.from(await g.evaluate(([t, f, u]) => window.film.grab(t, f, u), [i / fps, fps, url(i)]), 'base64'));
await writeFile(out + '/info.json', JSON.stringify({ frames: N, first, fps })); console.log('opening', N, 'frames, clip starts at frame', first);
// The caption, with the emoji, as a transparent picture.
const h = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await h.goto(`http://127.0.0.1:${sv.address().port}/marketing/cac-clips/intro.html`);
await h.evaluate(async (s) => { const f = new FontFace('PJ', 'url(/site/fonts/PlusJakartaSans_800ExtraBold.ttf)'); document.fonts.add(await f.load()); document.body.innerHTML = '<div id=t></div>'; document.body.style.background = 'none'; const t = document.getElementById('t'); t.textContent = s; t.style.cssText = 'position:absolute;left:40px;right:40px;top:124px;text-align:center;white-space:nowrap;font:800 54px PJ;letter-spacing:-.01em;color:#fff;-webkit-text-stroke:11px #000;paint-order:stroke fill;filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))'; const r = document.createRange(); r.selectNodeContents(t); const w = r.getBoundingClientRect().width; if (w > 960) t.style.fontSize = 54 * 960 / w + 'px'; }, HOOK[n]);
await h.screenshot({ path: out + '/hook.png', omitBackground: true });
await b.close(); sv.close();
