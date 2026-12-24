/**
 * Renders the big 3D Remmys the store pictures use, as transparent PNGs.
 *   node marketing/store-pictures/remmy3d.mjs [size]
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const POSES = {
  unimpressed: { say: 'flat', eye: 1.42, lid: 1, lidTilt: 0.13, lidDrop: -0.01, lx: -1.05, ly: -0.55, browUp: -0.5, rot: [0.02, -0.46, 0.04] },
  peek: { say: 'smile', eye: 1.42, lx: 0.1, ly: -1.1, browUp: 0.8, rot: [0.2, 0.1, -0.06] },
  wink: { say: 'smirk', wink: 1, lx: 0, ly: 0.1, browUp: 0.7, rot: [0, -0.24, 0.08] },
  proud: { say: 'smirk', lid: 1, lidTilt: -0.14, lidDrop: 0.05, lx: 0.1, ly: 1.1, browUp: 0.5, rot: [-0.12, 0.16, -0.06] },
};
const root = fileURLToPath(new URL('../..', import.meta.url)), here = fileURLToPath(new URL('.', import.meta.url)), size = Number(process.argv[2] ?? 2400);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' }, ALLOWED = ['/marketing/intro-video/', '/marketing/store-pictures/remmy3d.html'];
const server = createServer(async (q, s) => { const u = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!ALLOWED.some((a) => u.startsWith(a)) || !TYPES[extname(u)]) { s.writeHead(404); return s.end(); } try { const b = await readFile(join(root, u)); s.writeHead(200, { 'content-type': TYPES[extname(u)] }); s.end(b); } catch { s.writeHead(404); s.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', (e) => console.error(e.message)); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 400)); });
await p.goto(`http://127.0.0.1:${server.address().port}/marketing/store-pictures/remmy3d.html`); await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
await mkdir(here + 'remmy', { recursive: true });
for (const [k, v] of Object.entries(POSES)) await writeFile(`${here}remmy/${k}.png`, Buffer.from(await p.evaluate(([v, n]) => window.shoot(v, n), [v, size]), 'base64'));
await b.close(); server.close(); process.exit(0);
