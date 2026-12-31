// Draws the blog's pictures (D324): a landscape with a bridge in it, in five kinds of light, with
// what the post is about in front. Everything is drawn here or is our own, so there's no photo
// to license and no company's logo.
//
//   node marketing/blog/covers.mjs            draws the ones that are missing
//   node marketing/blog/covers.mjs all        draws every one again
//   node marketing/blog/covers.mjs SLUG ...   draws these
//
// Writes site/covers/: SLUG.webp (1600x900), SLUG-small.webp (640x360, for cards), SLUG.jpg
// (1200x630, for shared links) and hero.webp. Needs Playwright, and Python with Pillow.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, '../../site');
const OUT = join(SITE, 'covers');

/** Sky from top to horizon, hills from far to near, water, and the light in the sky. */
const LIGHT = {
  day: { sky: ['#3f86c9', '#8fc3e6', '#dff1f1'], hills: ['#a3cbd3', '#6fa9ac', '#3f8579', '#1f6552', '#0f4a3b'], sun: ['#ffffff', 0.72, 0.3, 46], glow: '#ffffff' },
  dawn: { sky: ['#5d86b8', '#f0b99a', '#fde8cf'], hills: ['#c9a9a6', '#94929f', '#5a7c80', '#2f6157', '#12463a'], sun: ['#fff3d6', 0.3, 0.52, 54], glow: '#ffd9a8' },
  dusk: { sky: ['#1f2f6b', '#7a5a9c', '#f0a48a'], hills: ['#9a7a9e', '#65608f', '#3c4c72', '#1d3f50', '#0c2e33'], sun: ['#ffd7ae', 0.68, 0.56, 50], glow: '#ff9f7a' },
  night: { sky: ['#071a33', '#0f3f55', '#3b8a86'], hills: ['#3d7f82', '#235f68', '#15484f', '#0b343a', '#062427'], sun: ['#f3f8ee', 0.74, 0.24, 34], glow: '#bfe9dc', stars: true },
  mist: { sky: ['#8fb3b8', '#c5d9d8', '#eef4f1'], hills: ['#bdd2cf', '#93b5b0', '#5f928a', '#357165', '#174f43'], sun: ['#ffffff', 0.5, 0.36, 60], glow: '#ffffff' },
};

function random(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  };
}

/** A ridge line: a few waves of different length, with small bumps when it's a mountain. */
function ridge(r, w, base, height, rough) {
  const waves = Array.from({ length: 4 }, (_, i) => [r() * 7, (0.6 + r()) * (i + 1), height / (i + 1.4)]);
  let d = '';
  for (let x = 0; x <= w; x += 8) {
    const t = (x / w) * Math.PI * 2;
    let y = waves.reduce((sum, [phase, f, a]) => sum + Math.sin(t * f + phase) * a, 0);
    y += rough * (Math.abs(Math.sin(t * 5.3 + waves[0][0])) + 0.5 * Math.abs(Math.sin(t * 13.1 + waves[1][0]))) * -height;
    d += `${x ? 'L' : 'M'}${x} ${(base + y).toFixed(1)}`;
  }
  return d;
}

/** The bridge from our logo: one long arch and its deck, over the water. */
function bridge(w, y, span, color) {
  const x0 = w / 2 - span / 2;
  const x1 = w / 2 + span / 2;
  const rise = span * 0.2;
  const at = (t) => [x0 + span * t, y - 4 * rise * t * (1 - t)];
  const hangers = Array.from({ length: 23 }, (_, i) => at((i + 1) / 24)).map(([x, top]) => `M${x} ${top}V${y}`).join('');
  const arch = Array.from({ length: 61 }, (_, i) => at(i / 60)).map(([x, top], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${top.toFixed(1)}`).join('');
  return `<g fill="none" stroke="${color}" stroke-linecap="round"><path d="${hangers}" stroke-width="2"/><path d="${arch}" stroke-width="9"/><path d="M-20 ${y}H${w + 20}" stroke-width="8"/><path d="M${x0} ${y - 6}V${y + 70}M${x1} ${y - 6}V${y + 70}" stroke-width="15"/></g>`;
}

export function landscape(seed, light, w, h) {
  const c = LIGHT[light];
  const r = random(seed);
  const horizon = h * 0.6;
  const water = h * 0.79;
  const [sun, sx, sy, size] = c.sun;
  const layers = [
    [horizon - h * 0.05, h * 0.075, 0.9],
    [horizon + h * 0.0, h * 0.06, 0.6],
    [horizon + h * 0.07, h * 0.05, 0.3],
  ];
  const hills = layers.map(([base, height, rough], i) => `<path d="${ridge(r, w, base, height, rough)}V${h}H0Z" fill="url(#h${i})"/>`).join('');
  const stars = c.stars ? Array.from({ length: 130 }, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h * 0.45).toFixed(0)}" r="${(0.6 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(0.25 + r() * 0.7).toFixed(2)}"/>`).join('') : '';
  const clouds = Array.from({ length: 7 }, () => {
    const cw = w * (0.12 + r() * 0.24);
    return `<ellipse cx="${r() * w}" cy="${h * (0.12 + r() * 0.36)}" rx="${cw}" ry="${h * (0.008 + r() * 0.02)}" fill="${c.glow}" opacity="${0.12 + r() * 0.3}"/>`;
  }).join('');
  const near = (side) => {
    const edge = w * (0.2 + r() * 0.07);
    const x = (v) => (side ? w - v : v);
    return `<path d="M${x(-10)} ${water - h * 0.16}C${x(edge * 0.4)} ${water - h * 0.15} ${x(edge * 0.7)} ${water - h * 0.015} ${x(edge * 1.25)} ${water + h * 0.03}L${x(-10)} ${water + h * 0.05}Z" fill="${c.hills[3]}"/>`;
  };
  const glints = Array.from({ length: 46 }, () => {
    const y = water + 8 + r() * (h - water);
    const spread = 1 + ((y - water) / (h - water)) * 2.4;
    return `<rect x="${w * sx + (r() - 0.5) * 210 * spread}" y="${y}" width="${16 + r() * 66 * spread}" height="${1.4 + spread}" rx="2" fill="${sun}" opacity="${0.1 + r() * 0.3}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${c.glow}" stop-opacity=".95"/><stop offset=".35" stop-color="${c.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
${[0, 1, 2].map((i) => `<linearGradient id="h${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${horizon - h * 0.16 + i * h * 0.07}" x2="0" y2="${water}"><stop offset="0" stop-color="${c.hills[i]}"/><stop offset="1" stop-color="${c.sky[2]}" stop-opacity="1"/></linearGradient>`).join('')}
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[2]}"/><stop offset=".45" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[0]}"/></linearGradient>
<filter id="soft" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="22 7"/></filter>
<filter id="ripple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="26"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .5 0"/></filter>
</defs>
<rect width="${w}" height="${h * 0.8}" fill="url(#sky)"/>${stars}
<circle cx="${w * sx}" cy="${h * sy}" r="${size * 7}" fill="url(#glow)"/><circle cx="${w * sx}" cy="${h * sy}" r="${size}" fill="${sun}"/>
<g filter="url(#soft)">${clouds}</g>${hills}
<rect y="${water}" width="${w}" height="${h - water}" fill="url(#water)"/>
<g opacity=".34" filter="url(#ripple)" transform="translate(0 ${2 * water + 20}) scale(1 -1)">${bridge(w, water - h * 0.05, w * 0.62, c.hills[4])}</g>
<g>${glints}</g>${near(0)}${near(1)}
${bridge(w, water - h * 0.05, w * 0.62, c.hills[4])}
<rect width="${w}" height="${h}" filter="url(#grain)" opacity=".13" style="mix-blend-mode:overlay"/>
</svg>`;
}

const file = (path, type) => `data:${type};base64,${readFileSync(join(SITE, path)).toString('base64')}`;
const phone = (name) => `<div class="phone"><img src="${file(`screens/${name}.webp`, 'image/webp')}"></div>`;
const versus = (a, b, small = '') => `<div class="versus"><span>${a}</span><i>vs</i><span>${b}</span></div>${small && `<div class="small">${small}</div>`}`;

/** slug: [light, what stands in front]. Company names are plain words, never their logos. */
export const COVERS = {
  'remitbridge-vs-monito': ['day', versus('RemitBridge', 'Monito')],
  'remitly-vs-western-union-mexico': ['dawn', versus('Remitly', 'Western Union', 'to Mexico')],
  'wise-vs-remitly': ['night', versus('Wise', 'Remitly')],
  'moneygram-vs-western-union': ['dusk', versus('MoneyGram', 'Western Union')],
  'xoom-vs-remitly': ['day', versus('Xoom', 'Remitly')],
  'wise-vs-western-union': ['mist', versus('Wise', 'Western Union')],
  'ria-vs-western-union': ['dawn', versus('Ria', 'Western Union')],
  'monito-alternatives': ['night', versus('Monito', '6 others')],
  'check-before-you-send': ['day', '<div class="card"><p>You send</p><b>$300</b><hr><p>They get</p><b class="q">?</b></div>'],
  'scan-your-receipt': ['dawn', phone('scan')],
  'compare-on-whatsapp': ['mist', '<div class="chat"><p class="me">500 to India</p><p>Here’s who gets the most money there.</p></div>'],
  'meet-remmy': ['night', `<img class="remmy" src="${file('screens/remmy-proud.webp', 'image/webp')}">`],
  'nobody-pays-us': ['dusk', '<div class="card"><p>What companies pay us</p><b>$0</b></div>'],
  'what-it-costs-in-a-year': ['mist', phone('yearly-cost')],
  'scam-check': ['dusk', '<div class="chat"><p>You won $10,000! Just send $200 first.</p><p class="me">No.</p></div>'],
  'learn-with-games': ['day', phone('match')],
  'in-your-language': ['dawn', '<div class="words"><span>English</span><span lang="hi">हिन्दी</span><span>Español</span><span>Tagalog</span><span>Tiếng Việt</span></div>'],
  remittok: ['night', `<div class="phone"><img src="${file('videos/2026-12-25-1.jpg', 'image/jpeg')}"></div>`],
};

const page = (seed, light, front, w, h) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:G;src:url(${file('fonts/EBGaramond.woff2', 'font/woff2')});font-weight:400 800}
@font-face{font-family:S;src:url(${file('fonts/Geist.woff2', 'font/woff2')});font-weight:100 900}
*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:S,sans-serif;color:#10191a}
svg{position:absolute;inset:0}.front{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}
.versus{display:flex;align-items:center;gap:30px;font:500 104px/1 G;letter-spacing:-.02em}
.versus span,.small,.card,.words span{background:rgba(255,255,255,.96);border:1.5px solid #fff;box-shadow:0 30px 70px -20px rgba(5,30,40,.5)}
.versus span{padding:34px 54px 42px;border-radius:36px;white-space:nowrap}.versus i{color:#fff;font-size:76px;text-shadow:0 2px 18px rgba(5,30,40,.55)}
.small{font:500 44px/1 S;padding:20px 34px;border-radius:99px;letter-spacing:-.02em}
.card{border-radius:44px;padding:48px 64px;min-width:560px}.card p{font-size:36px;color:#4d5a5c;letter-spacing:-.01em}.card b{display:block;font:500 150px/1 G;letter-spacing:-.03em;margin-top:8px}.card .q{color:#14705a}.card hr{border:0;border-top:2px solid rgba(16,25,26,.12);margin:28px 0}
.phone{position:absolute;top:120px;width:480px;height:1100px;border:13px solid #10191a;border-radius:74px;overflow:hidden;background:#fff;box-shadow:0 50px 100px -20px rgba(5,30,40,.6)}.phone img{width:100%;display:block}
.chat{width:900px;display:flex;flex-direction:column;gap:24px;font-size:52px;line-height:1.25;letter-spacing:-.02em}.chat p{background:rgba(255,255,255,.94);border-radius:44px 44px 44px 12px;padding:32px 44px;align-self:flex-start;max-width:760px;box-shadow:0 30px 70px -20px rgba(5,30,40,.5)}.chat .me{align-self:flex-end;background:#14705a;color:#fff;border-radius:44px 44px 12px 44px}
.words{display:flex;flex-wrap:wrap;gap:26px;justify-content:center;width:1200px;font:500 84px/1.1 G}.words span{border-radius:36px;padding:24px 48px 32px}
.remmy{width:560px;filter:drop-shadow(0 40px 50px rgba(3,20,25,.55))}
</style>${landscape(seed, light, w, h)}<div class="front">${front}</div>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const posts = readdirSync(join(HERE, 'posts')).map((f) => f.replace(/\.html$/, ''));
  for (const slug of posts) if (!COVERS[slug]) throw new Error(`${slug} has no picture: add it to COVERS`);
  const asked = process.argv.slice(2);
  const names = asked[0] === 'all' ? ['hero', ...posts] : asked.length ? asked : ['hero', ...posts].filter((s) => !existsSync(join(OUT, `${s}.webp`)));
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  await Promise.all(Array.from({ length: 3 }, async () => {
    const tab = await browser.newPage();
    for (let slug; (slug = names.shift()); ) {
      const [w, h] = slug === 'hero' ? [2400, 1100] : [1600, 900];
      const [light, front] = slug === 'hero' ? ['day', ''] : COVERS[slug];
      const png = join(tmpdir(), `cover-${slug}.png`);
      await tab.setViewportSize({ width: w, height: h });
      await tab.setContent(page(slug, light, front, w, h));
      await tab.evaluate(() => document.fonts.ready);
      await tab.screenshot({ path: png });
      execFileSync('python3', ['-c', `
import sys
from PIL import Image
png, out, slug = sys.argv[1:]
im = Image.open(png).convert('RGB')
im.save(f'{out}/{slug}.webp', quality=80, method=6)
if slug != 'hero':
    im.resize((640, 360), Image.LANCZOS).save(f'{out}/{slug}-small.webp', quality=80, method=6)
    im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(f'{out}/{slug}.jpg', quality=82, optimize=True)
`, png, OUT, slug]);
      rmSync(png);
      console.log(slug);
    }
  }));
  await browser.close();
}
