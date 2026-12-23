// Steps index.html frame by frame, so the motion is exact.
//   node marketing/intro-video/render.mjs stills <dir> [t ...]
//   node marketing/intro-video/render.mjs video <out.mp4> <soundtrack.wav>
// Needs Google Chrome and ffmpeg.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core');

const [mode, out, ...rest] = process.argv.slice(2);
const FPS = 60;
// The page reads fonts and screenshots from elsewhere in the repo; file:// access keeps the canvas readable.
const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
page.on('pageerror', (e) => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
await page.goto(new URL('index.html?render', import.meta.url).href);
await page.evaluate(() => window.ready);
const grab = async (t) => Buffer.from(await page.evaluate((x) => window.grab(x), t), 'base64');

if (mode === 'stills') {
  for (const t of rest.map(Number)) writeFileSync(`${out}/${t.toFixed(2).padStart(5, '0')}.jpg`, await grab(t));
} else {
  const total = (await page.evaluate(() => window.DURATION)) * FPS;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-i', rest[0],
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ff, 'close');
  for (let i = 0; i < total; i++) {
    if (!ff.stdin.write(await grab(i / FPS))) await once(ff.stdin, 'drain');
    if (i % 600 === 0) console.log(`${i}/${total}`);
  }
  ff.stdin.end();
  const [code] = await done;
  if (code) process.exitCode = code;
}
await browser.close();
