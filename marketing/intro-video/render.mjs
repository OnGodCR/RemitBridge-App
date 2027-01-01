// Steps the film frame by frame.
//   node render.mjs stills <dir> <quality> t1 t2 ...
//   node render.mjs video <out.mp4> <soundtrack.wav> [from] [to]
//   node render.mjs frames <dir> <quality> <from> <to> [n] [of]   numbered pictures, for a machine with no
//       graphics card: start one for each n from 0 to of - 1. A frame already there is skipped.
//   node render.mjs serve            a live preview at http://localhost:4178/marketing/intro-video/
// Needs Google Chrome and ffmpeg.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright-core');

const [mode, out, ...rest] = process.argv.slice(2), FPS = 60, root = fileURLToPath(new URL('../..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const ALLOWED = ['/marketing/intro-video/', '/site/']; // nothing else in the repo is served
const server = createServer(async (q, s) => { let u = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (u.endsWith('/')) u += 'index.html'; try { if (!ALLOWED.some((a) => u.startsWith(a)) || !TYPES[extname(u)]) throw 0; const b = await readFile(join(root, u)); s.writeHead(200, { 'content-type': TYPES[extname(u)] }); s.end(b); } catch { s.writeHead(404); s.end(); } });
server.listen(mode === 'serve' ? 4178 : 0, '127.0.0.1'); await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}/marketing/intro-video/`;
if (mode === 'serve') console.log(url);
else {
  const browser = await chromium.launch({ channel: 'chrome', args: [`--use-angle=${process.platform === 'darwin' ? 'metal' : 'swiftshader'}`, '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), page = await browser.newPage();
  page.on('pageerror', (e) => { console.error('PAGE ERROR', e.stack || e.message); process.exitCode = 1; });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.error(m.type(), m.text().slice(0, 600)); });
  // Without a graphics card, the many offset sub-frames already smooth the edges, and this is quicker.
  if (mode === 'frames') await page.addInitScript(() => { window.SAMPLES = 0; });
  await page.goto(url + '?render'); await page.evaluate(() => window.ready);
  const grab = async (t, q = 1) => Buffer.from(await page.evaluate(([x, y]) => window.grab(x, y), [t, q]), 'base64');
  if (mode === 'frames') { const [q, from, to, n = 0, of = 1] = rest.map(Number); for (let i = Math.round(from * FPS) + n; i < Math.round(to * FPS); i += of) { const f = `${out}/${String(i).padStart(5, '0')}.jpg`; if (!existsSync(f)) { await writeFile(f + '.part', await grab(i / FPS, q)); await rename(f + '.part', f); } } }
  else if (mode === 'stills') { const [q, ...ts] = rest.map(Number); for (const t of ts) { const s = Date.now(); await writeFile(`${out}/${t.toFixed(2).padStart(5, '0')}.jpg`, await grab(t, q)); if (process.env.TIME) console.log(t, Date.now() - s, 'ms'); } }
  else { const from = Number(rest[1] ?? 0), to = Number(rest[2] ?? (await page.evaluate(() => window.DURATION))), a = Math.round(from * FPS), b = Math.round(to * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-ss', String(from), '-t', String(to - from), '-i', rest[0], '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] }), done = once(ff, 'close');
    for (let i = a; i < b; i++) { if (!ff.stdin.write(await grab(i / FPS))) await once(ff.stdin, 'drain'); if ((i - a) % 120 === 0) console.log(`${i - a}/${b - a}`); } ff.stdin.end(); const [code] = await done; if (code) process.exitCode = code; }
  await browser.close(); server.close();
}
