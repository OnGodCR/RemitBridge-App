// Steps index.html frame by frame.
//   node render.mjs stills <dir> t1 t2 ...
//   node render.mjs video <out.mp4> <soundtrack.wav>
// Needs Playwright's Chromium (or CHROME=<path to Chrome>) and ffmpeg.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('playwright-core'); }
const [mode, dest, ...rest] = process.argv.slice(2), FPS = 60, here = path.dirname(fileURLToPath(import.meta.url));
const browser = await pw.chromium.launch({ executablePath: process.env.CHROME });
async function open() { const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); page.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; }); await page.goto(pathToFileURL(path.join(here, 'index.html')).href + '?render'); await page.evaluate(() => window.ready); return page; }
const shoot = async (page, t, file) => { await page.evaluate(async (x) => { seek(x); await Promise.all([...document.images].filter((i) => !i.complete).map((i) => i.decode())); }, t); await page.screenshot({ path: file, type: 'jpeg', quality: 96 }); };
if (mode === 'stills') { mkdirSync(dest, { recursive: true }); const page = await open(); for (const t of rest.map(Number)) await shoot(page, t, path.join(dest, `${t.toFixed(2).padStart(5, '0')}.jpg`)); }
else { const tmp = dest + '.frames', n = 20 * FPS; mkdirSync(tmp, { recursive: true }); let next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { const page = await open(); while (next < n) { const i = next++; await shoot(page, i / FPS, path.join(tmp, `${String(i).padStart(4, '0')}.jpg`)); } }));
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), '-i', rest[0], '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-c:a', 'aac', '-b:a', '256k', '-t', '20', '-movflags', '+faststart', dest], { stdio: 'inherit' }); rmSync(tmp, { recursive: true }); process.exitCode ||= r.status; }
await browser.close();
