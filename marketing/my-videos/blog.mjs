/**
 * Films a blog post from remitbridgelabs.org as a phone would show it, scrolling slowly, for the "I wrote a blog post" line:
 *   node marketing/my-videos/blog.mjs the-advertised-fee-is-not-the-true-price blog3
 * It lands in work/broll-own/<name>.mp4.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const [slug, name] = process.argv.slice(2), dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'work/broll-own');
const browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage({ viewport: { width: 480, height: 853 }, deviceScaleFactor: 2.25 });
await page.goto(`https://www.remitbridgelabs.org/blog/${slug}`, { waitUntil: 'networkidle' });
const no = page.getByRole('button', { name: /necessary|decline|reject|no thanks/i }).first(); if (await no.isVisible().catch(() => false)) await no.click();
await page.waitForTimeout(700); const shot = path.join(dir, `${name}.png`);
await page.screenshot({ path: shot, clip: { x: 0, y: 0, width: 480, height: 1750 }, fullPage: true }); console.log(await page.title(), '\n', (await page.innerText('body')).slice(0, 600)); await browser.close();
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-t', '5', '-r', '30', '-i', shot, '-vf', "crop=1080:1919:0:'min(ih-1919,max(0,(t-0.5))*300)',scale=1080:1920,format=yuv420p", '-c:v', 'h264_videotoolbox', '-b:v', '9M', path.join(dir, `${name}.mp4`)], { stdio: 'inherit' }); process.exit(r.status);
