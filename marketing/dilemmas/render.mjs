// Steps a story frame by frame. STORY=1, 2 or 3 picks which one.
//   node render.mjs stills <dir> <quality> t1 t2 ...
//   node render.mjs video <out.mp4> <soundtrack.wav> [from] [to]
//                                    (- in place of the soundtrack makes a silent piece)
//   node render.mjs events <out.json>          every move on the table, for soundtrack.py
//   node render.mjs serve            a live preview at http://localhost:4178/marketing/dilemmas/
// Needs Google Chrome and ffmpeg. On a cloud machine with no graphics card: PW=<path to playwright> OPENTYPE=<opentype.module.js from the opentype.js npm package>.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright-core');

const [mode, out, ...rest] = process.argv.slice(2), FPS = 12, root = fileURLToPath(new URL('../..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const ALLOWED = ['/marketing/dilemmas/', '/marketing/story-video/', '/site/', '/marketing/intro-video/', '/marketing/store-pictures/screens/']; // nothing else in the repo is served
const server = createServer(async (q, s) => { let u = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (u.endsWith('/')) u += 'index.html'; try { if (!ALLOWED.some((a) => u.startsWith(a)) || !TYPES[extname(u)]) throw 0; const b = await readFile(join(root, u)); s.writeHead(200, { 'content-type': TYPES[extname(u)] }); s.end(b); } catch { s.writeHead(404); s.end(); } });
server.listen(mode === 'serve' ? 4178 : 0, '127.0.0.1'); await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}/marketing/dilemmas/`;
if (mode === 'serve') console.log(url);
else {
  const browser = await chromium.launch(process.env.PW ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : { channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await browser.newPage();
  page.on('pageerror', (e) => { console.error('PAGE ERROR', e.stack || e.message); process.exitCode = 1; });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.error(m.type(), m.text().slice(0, 600)); });
  if (process.env.OPENTYPE) await page.route('https://cdn.jsdelivr.net/**', async (r) => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: await readFile(process.env.OPENTYPE) }));
  await page.goto(url + '?render&story=' + (process.env.STORY || 1)); await page.evaluate(() => window.ready);
  const grab = async (t, q = Number(process.env.Q || 40)) => Buffer.from(await page.evaluate(([x, y]) => window.grab(x, y), [t, q]), 'base64');
  if (mode === 'events') await writeFile(out, JSON.stringify(await page.evaluate(() => ({ moves: window.EVENTS, sfx: window.SFX, duration: window.DURATION, cue: window.CUE }))));
  else if (mode === 'stills') { const [q, ...ts] = rest.map(Number); for (const t of ts) { const s = Date.now(); await writeFile(`${out}/${t.toFixed(2).padStart(5, '0')}.jpg`, await grab(t, q)); if (process.env.TIME) console.log(t, Date.now() - s, 'ms'); } }
  else { const from = Number(rest[1] ?? 0), to = Number(rest[2] ?? (await page.evaluate(() => window.DURATION))), a = Math.round(from * FPS), b = Math.round(to * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', ...(rest[0] === '-' ? [] : ['-ss', String(from), '-t', String(to - from), '-i', rest[0]]), '-r', '24', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] }), done = once(ff, 'close');
    for (let i = a; i < b; i++) { if (!ff.stdin.write(await grab(i / FPS))) await once(ff.stdin, 'drain'); if ((i - a) % 120 === 0) console.log(`${i - a}/${b - a}`); } ff.stdin.end(); const [code] = await done; if (code) process.exitCode = code; }
  await browser.close(); server.close();
}
