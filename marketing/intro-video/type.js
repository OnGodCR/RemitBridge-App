// Everything lettered. Big words are cut-paper letters set down one at a time, at twelve steps a
// second like stop motion. Side notes are printed on torn strips, the labels on the bridge are
// tags on string, and the kitchen's sums are written by hand in a notebook.
import { C, W, H, clamp, p, mix, io, back, rnd } from './kit.js';

const CREAM = '#fbf6ea', PEN = '#22384f', HAND = '"Bradley Hand", "Noteworthy", cursive';
const font = (g, size, w = 800, track = w === 800 ? -0.03 : -0.005) => { g.font = `${w} ${size}px PJ`; g.letterSpacing = size * track + 'px'; };
export function text(g, s, x, y, size, color, { w = 800, align = 'left', a = 1 } = {}) { if (a <= 0) return; g.save(); g.globalAlpha *= a; font(g, size, w); g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y); g.restore(); }

// ---- paper ----
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, e = y - j, h = (a, b) => rnd(a * 57 + b * 131 + 7), u = f * f * (3 - 2 * f), v = e * e * (3 - 2 * e); return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v); };
// Turns a soft black shape into a piece of paper: a scissor-cut edge that wanders a little, grain,
// and a lighter rim along the top where the thickness catches the light.
function paper(src, color, rough, seed) {
  const w = src.width, h = src.height, g = src.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data, a = new Float32Array(w * h), n = parseInt(color.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, s = d[i * 4 + 3] / 255; if (s < 0.02) continue; const e = (vn(x / 17 + seed, y / 17) - 0.5) * 0.42 + (vn(x / 5 + seed, y / 5) - 0.5) * 0.16; a[i] = clamp((s + e * rough - 0.42) * 9); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, up = y > 2 ? a[i - 2 * w - 1] || 0 : 0, dn = y < h - 3 ? a[i + 2 * w + 1] || 0 : 0; const l = 1 + 0.09 * (vn(x / 46 + seed, y / 60) - 0.5) + 0.05 * (rnd(i % 7919) - 0.5) + 0.16 * (a[i] - up) - 0.2 * (a[i] - dn); for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.min(255, rgb[c] * l); d[i * 4 + 3] = a[i] * 255; }
  g.putImageData(im, 0, 0); return src;
}
const pieces = new Map();
function letter(ch, size, color, v, clean) {
  const key = ch + size + color + v + clean; if (pieces.has(key)) return pieces.get(key);
  const pad = size * 0.28, m = cv(10, 10).getContext('2d'); font(m, size); const w = m.measureText(ch).width, c = cv(w + pad * 2, size * 1.35 + pad), g = c.getContext('2d', { willReadFrequently: true }); g.filter = `blur(${Math.max(1, size * 0.018)}px)`; font(g, size); g.fillText(ch, pad, size * 1.02); g.filter = 'none';
  const q = { c: paper(c, color, clean ? 0.25 : 1, v * 13 + ch.charCodeAt(0)), pad, w }; pieces.set(key, q); return q;
}
const laid = (g, k = 1) => { g.shadowColor = 'rgba(0,12,9,.42)'; g.shadowBlur = 9 * k; g.shadowOffsetX = 3 * k; g.shadowOffsetY = 7 * k; };
const FPS = 12, held = (t) => Math.floor(t * FPS);
// Sets a line down letter by letter and lifts it off again. `when(i)` gives each letter its time.
function cut(g, s, x, y, size, color, t, t0, t1 = 99, { align = 'left', step = 0.03, when, was, clean = false, drift = 1 } = {}) {
  if (t < t0 - 0.05 || t > t1 + 0.6) return; g.save(); font(g, size); g.textAlign = 'left'; const gap = size * 0.03, ws = [...s].map((ch, i) => g.measureText(ch).width + gap - (s[i + 1] === '.' ? size * 0.025 : 0)), total = ws.reduce((a, b) => a + b, 0) - gap; let cx = align === 'center' ? x - total / 2 : x; laid(g, size / 120);
  [...s].forEach((ch, i) => { const w = ws[i], a = when ? when(i) : t0 + i * step; let n = held(t) - held(a); if (was && n < 0) { ch = was[i]; n = 9; } const e = held(t) - held(t1 + i * step * 0.4); if (ch !== ' ' && n >= 0 && e < 2) {
    const q = letter(ch, size, color, i % 3, clean), r = rnd(i * 3 + s.length), r2 = rnd(i * 7 + 2), rest = clean ? 0 : (r - 0.5) * 0.075, boil = clean ? 0 : (rnd(i + Math.floor(t * 4) * 17) - 0.5) * 0.012 * drift;
    const [rot, sc, dy] = e === 1 ? [0.35 * (r - 0.5), 1.18, -0.55] : e === 0 ? [0.14, 1.06, -0.1] : n === 0 ? [0.5 * (r - 0.4), 1.28, -0.2] : n === 1 ? [-0.13 * (r - 0.3), 1.05, 0.02] : [0, 1, 0];
    g.save(); g.translate(cx + w / 2, y - size * 0.35 + (clean ? 0 : (r2 - 0.5) * size * 0.05) + dy * size); g.rotate(rest + boil + rot); g.scale(sc, sc); g.drawImage(q.c, -w / 2 - q.pad, size * 0.35 - size * 1.02); g.restore(); } cx += w; });
  g.restore();
}
// A strip torn off a sheet, with a line printed on it.
const strips = new Map();
function strip(g, s, x, y, size, t, t0, t1 = 99, { bg = CREAM, fg = '#1c2a25', align = 'left', tilt = -0.012 } = {}) {
  const n = held(t) - held(t0), e = held(t) - held(t1); if (n < 0 || e >= 2) return; const key = s + size + bg;
  if (!strips.has(key)) { const m = cv(10, 10).getContext('2d'); font(m, size, 600); const w = m.measureText(s).width + size * 1.5, h = size * 1.95, c = cv(w + 30, h + 30), q = c.getContext('2d', { willReadFrequently: true }); q.filter = 'blur(3px)'; q.fillRect(15, 15, w, h); q.filter = 'none'; paper(c, bg, 1.5, s.length); font(q, size, 600); q.fillStyle = fg; q.fillText(s, 15 + size * 0.75, 15 + h * 0.66); strips.set(key, { c, w, h }); }
  const q = strips.get(key), off = n === 0 ? [26, -0.05] : n === 1 ? [-5, 0.012] : e === 1 ? [60, 0.08] : [0, 0]; g.save(); laid(g, 0.7); g.translate((align === 'center' ? x - q.w / 2 : x) + q.w / 2, y - size * 0.35 + off[0]); g.rotate(tilt + off[1]); g.drawImage(q.c, -q.w / 2 - 15, -q.h / 2 - 15); g.restore();
}
const hand = (g, s, x, y, size, { color = PEN, align = 'left', k = 1, rot = 0 } = {}) => { if (k <= 0) return; g.save(); g.font = `700 ${size}px ${HAND}`; g.letterSpacing = '0px'; g.textAlign = 'left'; const w = g.measureText(s).width; g.translate(align === 'right' ? x - w : align === 'center' ? x - w / 2 : x, y); g.rotate(rot); if (k < 1) { g.beginPath(); g.rect(-6, -size * 1.2, 6 + (w + 6) * k, size * 1.8); g.clip(); } g.fillStyle = color; g.fillText(s, 0, 0); g.restore(); };

// ---- the edges the transitions in film.js cut along, so the lettering tears with the picture ----
const eo = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const ragged = (x) => 6 * Math.sin(x * 0.021) + 3 * Math.sin(x * 0.063 + 2) + 2 * Math.sin(x * 0.17), tearX = (y) => 40 + 60 * Math.sin(y * 0.006 + 1) + 22 * Math.sin(y * 0.021) + 9 * Math.sin(y * 0.063 + 2) + 4 * Math.sin(y * 0.17);
function underSheet(g, t, draw) { const l = mix(1.35, -0.4, eo(p(t + 0.0046, 33.35, 33.95))); g.save(); g.beginPath(); for (let x = 0; x <= W; x += 12) g.lineTo(x, (1 - l - (x / W - 0.5) * -0.16) * H - 2 * (x / W - 0.5) * 0.16 * H - ragged(x)); g.lineTo(W, H * 3); g.lineTo(0, H * 3); g.closePath(); g.clip(); draw(); g.restore(); }
function torn(g, t, draw) { const k = p(t + 0.0046, 37.4, 38.05); if (k <= 0) return draw(); [-1, 1].forEach((s) => { g.save(); g.translate(W / 2 + s * 1260 * k * k, H / 2); g.rotate(s * 0.16 * k * k); g.beginPath(); for (let y = -900; y <= 900; y += 8) g.lineTo(tearX(-y), y); g.lineTo(s * 3000, 900); g.lineTo(s * 3000, -900); g.closePath(); g.clip(); g.translate(-W / 2, -H / 2); draw(); g.restore(); }); }

// ---- the notebook ----
let page = null;
function notebook(g, t, MONTHS, TICK0, TICK) {
  const n = held(t) - held(14.1), e = held(t) - held(18.05); if (n < 0 || e > 4) return; const w = 560, h = 800;
  if (!page) { page = cv(w + 40, h + 40); const q = page.getContext('2d', { willReadFrequently: true }); q.filter = 'blur(2px)'; q.fillRect(20, 20, w, h); q.filter = 'none'; paper(page, '#f1e8d3', 0.8, 5); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = 'rgba(70,120,130,.3)'; q.lineWidth = 2; for (let i = 0; i < 15; i++) { q.beginPath(); q.moveTo(20, 122 + i * 46); q.lineTo(w + 20, 122 + i * 46 + 1); q.stroke(); } q.strokeStyle = 'rgba(181,101,74,.45)'; q.beginPath(); q.moveTo(92, 20); q.lineTo(92, h + 20); q.stroke(); const l = q.createLinearGradient(0, h, w, 0); l.addColorStop(0, 'rgba(12,26,18,.4)'); l.addColorStop(0.7, 'rgba(60,34,8,.06)'); l.addColorStop(1, 'rgba(255,214,150,.12)'); q.fillStyle = l; q.fillRect(0, 0, w + 40, h + 40); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 17; i++) { q.beginPath(); q.arc(50 + i * 31.5, 44, 8, 0, 7); q.fill(); } q.globalCompositeOperation = 'source-over'; }
  const dy = n === 0 ? 90 : n === 1 ? -8 : e > 0 ? [0, 60, 260, 620, 1100][e] : 0; g.save(); g.translate(400, 500 + dy); g.rotate(-0.026 + (n === 0 ? 0.05 : 0) + (e > 0 ? e * 0.035 : 0)); laid(g, 2.4); g.drawImage(page, -w / 2 - 20, -h / 2 - 20); g.shadowColor = 'transparent'; g.translate(-w / 2, -h / 2);
  for (let i = 0; i < 17; i++) { g.strokeStyle = '#59645f'; g.lineWidth = 4.5; g.beginPath(); g.ellipse(30 + i * 31.5, 10, 7, 19, 0.12, 0.6, 5.6); g.stroke(); }
  hand(g, 'Cost of sending $200 home', 84, 92, 34);
  for (let i = 0; i < 12; i++) { const k = p(t, TICK0 + i * TICK, TICK0 + i * TICK + 0.2), y = 141 + i * 46, j = (rnd(i * 5) - 0.5) * 8; hand(g, MONTHS[i], 86 + j, y + (rnd(i) - 0.5) * 4, 36, { k: k * 2, rot: (rnd(i + 4) - 0.5) * 0.02 }); hand(g, '12.72', 502 + j * 0.6, y + (rnd(i + 9) - 0.5) * 4, 36, { k: k * 2 - 1, align: 'right', rot: (rnd(i + 2) - 0.5) * 0.02 }); }
  const u = p(t, 17.3, 17.45), T = p(t, 17.42, 17.7), o = p(t, 17.72, 18.0); g.strokeStyle = PEN; g.lineCap = 'round'; g.lineWidth = 4; if (u > 0) { g.beginPath(); g.moveTo(330, 660); g.quadraticCurveTo(330 + 95 * u, 655, 330 + 190 * u, 662); g.stroke(); }
  hand(g, '$152.64', 512, 742, 78, { k: T, align: 'right', rot: -0.015 }); if (o > 0) { g.strokeStyle = '#b5482f'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 60 * o; i++) { const a = -2.4 + i / 60 * 6.75, r = 1 + 0.05 * Math.sin(a * 1.5) + i * 0.0011; g.lineTo(372 + Math.cos(a) * 172 * r, 716 + Math.sin(a) * 56 * r); } g.stroke(); }
  g.restore();
}
// A paper tag on a string, tied where the piece came off.
let tagPaper = {};
function tag(g, s, [x, y], d, t, c, t1, up) {
  const n = held(t) - held(c), e = held(t) - held(t1); if (n < 0 || e >= 2 || x < -80) return; g.save(); g.font = `700 50px ${HAND}`; const w = g.measureText(s).width + 118, h = 92;
  if (!tagPaper[s]) { const q = cv(w + 30, h + 30), o = q.getContext('2d', { willReadFrequently: true }); o.filter = 'blur(2px)'; o.beginPath(); o.moveTo(15, 15 + 28); o.lineTo(15 + 26, 15); o.lineTo(15 + w, 15); o.lineTo(15 + w, 15 + h); o.lineTo(15 + 26, 15 + h); o.lineTo(15, 15 + h - 28); o.closePath(); o.fill(); o.filter = 'none'; paper(q, '#ead9b5', 0.7, s.length); o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(15 + 34, 15 + h / 2, 8, 0, 7); o.fill(); o.globalCompositeOperation = 'source-over'; o.strokeStyle = '#a5542f'; o.lineWidth = 5; o.beginPath(); o.arc(15 + 34, 15 + h / 2, 12, 0, 7); o.stroke(); hand(o, s, 15 + 72, 15 + 62, 50, { color: '#2a1f16' }); tagPaper[s] = q; }
  const hx = d < 0 ? Math.max(x - 70, w + 10) - w : x + 60, hy = y - up, sw = (n < 1 ? 0.3 : 0.05 * Math.exp(-(t - c)) * Math.sin((t - c) * 9)) - 0.035, off = n === 0 ? -40 : e === 1 ? -50 : 0;
  g.strokeStyle = '#d9c7a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(mix(x, hx, 0.35), mix(y, hy, 0.25) + 34, hx, hy + off); g.stroke(); laid(g, 0.9); g.translate(hx, hy + off); g.rotate(sw); g.drawImage(tagPaper[s], -15 - 34, -15 - h / 2); g.restore();
}
const src = (g, s, t, a, b, color = C.mint) => text(g, s, 120, 1012, 25, color, { w: 600, a: 0.8 * p(t, a, a + 0.4) * (1 - p(t, b, b + 0.3)) });
let dim = null;

export function overlay(g, t, { img, anchors, BITE_T, MONTHS, TICK0, TICK }) {
  if (t < 14) {
    cut(g, "It's payday.", 110, 560, 118, CREAM, t, 0.9, 2.5);
    cut(g, 'You send $200 home.', 960, 215, 118, CREAM, t, 3.5, 5.8, { align: 'center' });
    // The amount: only the digits that change are swapped for new pieces.
    if (t > 6.4) { const v = (k) => '$' + (200 - 12.72 * k / 6).toFixed(2), n = BITE_T.filter((b) => t > b).length, now = v(n), was = v(Math.max(0, n - 1)), ch = n ? BITE_T[n - 1] : 6.4; cut(g, now, 960, 205, 168, CREAM, t, 6.4, 12.6, { align: 'center', was: n ? was : null, when: (i) => (n && now[i] !== was[i] ? ch + (6 - i) * 0.03 : 6.4 + i * 0.04) }); }
    if (anchors) { tag(g, 'Upfront fee', anchors[0], -1, t, BITE_T[0], 10.1, 150); tag(g, 'Exchange-rate markup', anchors[1], 1, t, BITE_T[2], 11.4, 235); }
    cut(g, '$12.72 never makes it.', 110, 930, 104, CREAM, t, 11.7, 12.75, { step: 0.02 });
    src(g, 'World average cost of sending $200: 6.36%. World Bank, Remittance Prices Worldwide, Q3 2025.', t, 11.9, 12.75);
  } else if (t < 20) {
    notebook(g, t, MONTHS, TICK0, TICK);
    cut(g, 'That was', 740, 330, 96, CREAM, t, 16.7, 17.95); cut(g, 'groceries.', 740, 434, 96, CREAM, t, 16.9, 17.95);
    cut(g, 'That was medicine.', 110, 560, 112, CREAM, t, 18.35, 19.5);
    src(g, '$200 a month at the 6.36% world average. World Bank, Q3 2025.', t, 14.3, 19.2);
  } else if (t < 24) {
    cut(g, 'The fee is easy to see.', 960, 500, 112, CREAM, t, 20.15, 22.1, { align: 'center' });
    // The second line is there all along; a passing light is what shows it.
    if (t > 20.9 && t < 22.5) { dim ||= cv(W, H); const q = dim.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); cut(q, "The markup isn't.", 960, 660, 112, CREAM, t, 20, 99, { align: 'center', when: () => 20 }); const x = mix(380, 1560, io(p(t, 20.95, 22.05))), l = q.createRadialGradient(x, 622, 60, x, 622, 330); l.addColorStop(0, 'rgba(0,0,0,.95)'); l.addColorStop(0.55, 'rgba(0,0,0,.7)'); l.addColorStop(1, 'rgba(0,0,0,.04)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = l; q.fillRect(0, 0, W, H); g.save(); g.globalAlpha = 1 - p(t, 22.1, 22.4); g.drawImage(dim, 0, 0); g.restore(); }
  } else if (t < 30) {
    strip(g, 'Remmy reads the fine print with you.', 960, 1000, 46, t, 27.45, 28.75, { align: 'center' });
  } else if (t < 42) {
    const note = (x, a, color, b = 99, y = 1024) => text(g, 'App screens from 2026. Prices change, so check before you send.', x, y, 24, color, { w: 600, a: 0.8 * p(t, a, a + 0.4) * (1 - p(t, b, b + 0.2)) });
    if (t < 33.95) underSheet(g, t, () => { cut(g, 'Scan the', 112, 330, 162, '#0e4a3c', t, 30.1, 99, { step: 0.05 }); cut(g, 'receipt.', 112, 500, 162, '#0e4a3c', t, 30.45, 99, { step: 0.05 }); strip(g, 'Your name and number get covered first.', 116, 604, 33, t, 31.2); note(126, 30.9, '#0e3a30'); });
    else if (t < 38.05) torn(g, t, () => { cut(g, 'See the', 1122, 330, 162, CREAM, t, 34.15, 99, { step: 0.04 }); cut(g, 'rate.', 1122, 500, 162, CREAM, t, 34.4, 35.0, { step: 0.04 }); cut(g, 'markup.', 1122, 500, 162, CREAM, t, 35.2, 99, { step: 0.045 }); strip(g, "The cost that's tucked into the rate.", 1126, 608, 33, t, 35.7); note(1136, 34.9, '#fff'); });
    else { cut(g, 'Compare', 112, 250, 142, CREAM, t, 38.12, 41.3, { step: 0.03 }); cut(g, 'what arrives.', 112, 400, 142, CREAM, t, 38.38, 41.3, { step: 0.03 }); strip(g, 'Ranked by what your family receives.', 116, 502, 33, t, 39.0, 41.3); note(126, 39.2, '#fff', 41.05, 590); }
  } else {
    cut(g, 'So more of it gets home.', 960, 172, 116, '#0b3d31', t, 42.35, 44.95, { align: 'center' });
    cut(g, 'RemitBridge', 960, 545, 196, '#ffffff', t, 46.0, 99, { align: 'center', step: 0.05, clean: true }); text(g, 'See what really arrives.', 960, 650, 66, '#fff', { align: 'center', a: p(t, 46.7, 47) }); text(g, 'Free. No ads. It never touches your money.', 960, 722, 38, C.mint, { align: 'center', w: 600, a: p(t, 46.95, 47.25) });
    [[img.apple, 0], [img.google, 0.12]].forEach(([im, d], i) => { const k = back(p(t, 47.2 + d, 47.65 + d), 1.4); if (k <= 0) return; const y = 780 + (1 - k) * 360; if (i === 0) g.drawImage(im, 632, y, 311, 104); else g.drawImage(im, 957, y - 23.2, 388, 150.2); });
    text(g, 'app.remitbridgelabs.org', 960, 966, 36, '#fff', { w: 600, align: 'center', a: p(t, 47.8, 48.2) });
  }
}
