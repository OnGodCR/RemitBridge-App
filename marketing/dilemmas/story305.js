// The paper pictures behind the "small amounts, a lot of times" carousel (D258), one second a slide. The shared props are in story303.js.
import { kit } from './story303.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, TAU, rect, disc, oval, poly, group, at, X, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, app, done } = kit(k);
  WHO.kid = { skin: '#bd8860', style: 'long', top: C.gold, seed: 13, earrings: true };
  // 0: sixteen envelopes, and every one of them has its own fee.
  page(0, C.green, (s) => { for (let i = 0; i < 16; i++) { const x = -3.15 + (i % 4) * 2.1, y = -1.15 - Math.floor(i / 4) * 1.22, r = 0.05 * ((i * 7) % 5 - 2) / 2; s.still(buck(i, 0.36, true), x + 0.1 * (i % 3 - 1), y + 0.5, 0.0, r); s.still(rect(1.72, 0.92, C.snow, { th: 0.05, seed: i + 3 }), x, y, 0.12, r); s.still(poly([[-0.84, 0.44], [0.84, 0.44], [0, -0.14]], '#cfe6dd', { th: 0.03, seed: i + 30 }), x, y, 0.18, r); } });
  // One page for each section of the blog post. 1: groceries.
  page(1, CREAM, (s) => { const leaf = (h, c, seed) => poly([[0, 0], [0.34, h * 0.35], [0.4, h * 0.7], [0, h], [-0.4, h * 0.7], [-0.34, h * 0.35]], c, { th: 0.06, seed, wob: 0.04 });
    s.still(rect(0.95, 4.0, C.gold, { r: 0.46, th: 0.2, seed: 2 }), -1.05, -2.05, -0.1, 0.16); for (let i = 0; i < 3; i++) s.still(rect(0.62, 0.12, '#f3cd7f', { th: 0.03, r: 0.05, seed: 3 + i }), -1.24 - i * 0.09, -0.95 - i * 0.55, 0.12, 0.55);
    [[-0.1, 0.12, C.green], [0.35, -0.1, C.mid], [0.75, -0.3, C.green]].forEach(([x, r, c], i) => s.still(leaf(2.6, c, 6 + i), x, -3.3, -0.15 + i * 0.06, r)); s.still(group(rect(1.25, 2.2, C.snow, { th: 0.14, seed: 10 }), at(poly([[-0.62, 0], [0.62, 0], [0.4, 0.55], [-0.4, 0.55]], '#cfe6dd', { th: 0.14, seed: 11 }), 0, 1.1), at(rect(1.24, 0.5, C.mid, { th: 0.02, seed: 12 }), 0, 0.3, 0.14)), 1.45, -2.6, 0, -0.08);
    const top = []; for (let i = 0; i <= 16; i++) top.push([2.15 - i * 4.3 / 16, i % 2 ? 1.7 : 1.92]); s.still(poly([[-1.95, -2.4], [1.95, -2.4], ...top], '#d3ae76', { th: 0.2, seed: 13 }), 0.1, -4.3, 0.25); s.still(poly([[0, -2.4], [0.5, -2.4], [0.62, 1.7], [0, 1.7]], '#c49d63', { th: 0.02, seed: 14 }), 1.55, -4.3, 0.46); s.still(disc(0.52, RED, { th: 0.2, seed: 15 }), -2.75, -4.95, 0.4); s.still(rect(0.09, 0.4, C.deep, { th: 0.06, seed: 16 }), -2.7, -4.35, 0.42, -0.2); });
  // 2: already set up, so it goes out right away.
  page(2, C.mint, (s) => { s.who('sender', -1.45, -4.05, 1.08, 0.1, [[-1, { ls: 10, le: 8, rs: 58, re: 88, lx: 0.85, ly: 0.5, mouth: 'smile', lift: 0.6 }]], undefined, inHand(1, phoneBack(), -0.15, 0, 0.35)); s.still(X.plane(), 2.45, -0.9, 0.9, 0.35, 1.15); [[1.35, -1.9], [0.85, -2.2]].forEach(([x, y], i) => s.still(rect(0.5 - i * 0.14, 0.11, C.mid, { th: 0.04, seed: 5 + i }), x - 0.1, y + 0.3, 0.5, 0.45)); });
  // 3: eight eggs in a carton and one broke. Eight times $200 is $1,600.
  page(3, CREAM, (s) => { s.still(rect(8.1, 4.5, C.deep, { r: 0.5, th: 0.25, seed: 2 }), 0, -3.2, -0.1); for (let i = 0; i < 8; i++) { const x = -2.94 + (i % 4) * 1.96, y = i < 4 ? -2.2 : -4.2; s.still(disc(0.9, C.green, { th: 0.04, seed: 4 + i }), x, y, 0.16);
      if (i !== 5) { s.still(oval(0.62, 0.8, i % 3 ? '#fbf6e8' : '#f3e2c2', { th: 0.24, seed: 20 + i }), x, y + 0.04, 0.2, 0.06 * (i % 3 - 1)); continue; }
      s.still(oval(0.78, 0.6, C.snow, { th: 0.03, wob: 0.09, seed: 31 }), x, y - 0.12, 0.2); s.still(disc(0.3, C.gold, { th: 0.1, seed: 32 }), x + 0.02, y - 0.12, 0.24); s.still(poly([[-0.56, 0], [-0.3, 0.26], [-0.08, -0.02], [0.16, 0.24], [0.36, 0], [0.56, 0.16], [0.4, 0.66], [0, 0.86], [-0.42, 0.62]], '#fbf6e8', { th: 0.16, seed: 33 }), x - 0.16, y + 0.2, 0.28, 0.5); } });
  // 4: the two of them on the phone.
  page(4, C.mint, (s) => { s.who('kid', -2.35, -4.4, 0.98, 0.2, [[-1, { ...EAR, ls: 12, le: 10, lx: 0.8, ly: 0.1, mouth: 'grin', lift: 0.5 }]], undefined, inHand(1, phoneBack(), 0.1)); s.who('mama', 2.15, -4.4, 0.98, 0.5, [[-1, { rs: 12, re: 10, ls: 128, le: 98, lx: -0.8, ly: 0.1, mouth: 'smile', lift: 0.5 }]], undefined, inHand(0, phoneBack(), -0.1)); });
  // 5: a calendar with a coin in the same spot every week.
  page(5, C.gold, (s) => { const g = group(rect(6.6, 5.5, C.snow, { th: 0.1, seed: 2 }), at(rect(6.6, 1.1, C.green, { th: 0.06, seed: 3 }), 0, 2.2, 0.1)); for (let i = 0; i < 6; i++) g.add(at(rect(0.16, 0.7, C.night, { th: 0.12, r: 0.07, seed: 4 + i }), -2.5 + i, 2.75, 0.14)); for (let i = 0; i < 28; i++) { const x = -2.7 + (i % 7) * 0.9, y = 1.08 - Math.floor(i / 7) * 0.98; g.add(at(rect(0.72, 0.8, '#dcebe4', { th: 0.02, seed: 10 + i }), x, y, 0.1)); if (i % 7 === 5) g.add(at(buck(i, 0.42), x, y, 0.14)); } s.still(g, 0, -2.95, 0, 0.03); });
  // 6: one slice out of ten is the fee.
  page(6, C.green, (s) => { const N = 10, slice = (r, a, b, c, th, seed) => { const pts = [[0, 0]]; for (let i = 0; i <= 5; i++) { const q = a + (b - a) * i / 5; pts.push([Math.cos(q) * r, Math.sin(q) * r]); } return poly(pts, c, { th, seed, wob: 0.012 }); }; s.still(disc(2.72, C.snow, { th: 0.06, seed: 2 }), -0.35, -2.8, -0.3);
    for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, m = (a + b) / 2, on = i === 0, o = on ? 1.5 : 0.05, x = -0.35 + Math.cos(m) * o, y = -2.8 + Math.sin(m) * o; s.still(slice(2.35, a, b, on ? '#7d2417' : '#b97a2c', 0.14, 5 + i), x, y, on ? 0.2 : -0.1); s.still(slice(2.02, a + 0.02, b - 0.02, on ? RED : i % 2 ? C.gold : '#f0bb5c', 0.05, 25 + i), x, y, on ? 0.35 : 0.05); } });
  app(7);
  return done;
}
