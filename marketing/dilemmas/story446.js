// The paper pictures behind the "send a big amount" carousel (D258), one second a slide. The shared props are in story303.js and story443.js.
import { kit } from './story303.js';
import { props } from './story443.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, oval, poly, group, at, X } = k, { CREAM, RED, page, buck, app, done } = kit(k), P = props(k);
  // 0: way more than he can carry.
  page(0, C.green, (s) => { s.who('sender', 0, -3.15, 0.9, 0, [[-1, { ls: 52, le: -74, rs: 52, re: -74, lx: 0.2, ly: -0.7, mouth: 'o', wide: 0.6, lift: 0.8 }]]); s.still(buck(3, 1.75), 0, -4.75, 0.42, 0.05); });
  // 1: a line it can't go over, and an ID.
  page(1, CREAM, (s) => { s.still(rect(0.5, 5.2, C.deep, { th: 0.16, seed: 2 }), -3.4, -3.0, -0.1); for (let i = 0; i < 9; i++) s.still(rect(i % 2 ? 0.22 : 0.36, 0.08, C.snow, { th: 0.02, seed: 3 + i }), -3.3, -5.0 + i * 0.52, 0.07); s.still(rect(3.1, 0.26, RED, { th: 0.12, seed: 12 }), -2.1, -1.6, 0.35); for (let i = 0; i < 6; i++) s.still(rect(1.9, 0.52, i % 2 ? '#f0bb5c' : C.gold, { r: 0.2, th: 0.3, seed: 14 + i }), -1.8 + 0.06 * (i % 3 - 1), -5.05 + i * 0.56, 0.1);
    s.still(P.idCard(4.1, { skin: '#b9835a', hair: C.ink, top: C.gold }), 2.05, -3.85, 0.5, -0.07); });
  // 2: 50 coins of $100, and one of them is gone. That's 2%.
  page(2, C.mint, (s) => { for (let i = 0; i < 50; i++) { const c = i % 10, r = Math.floor(i / 10); s.still(buck(i, 0.36, i === 27), -3.65 + c * 0.81, -4.95 + r * 0.86, i === 27 ? 0.3 : 0, 0.15 * (i % 3 - 1)); } });
  // 3: the little one goes over the bridge first.
  page(3, CREAM, (s) => { s.still(rect(11, 1.5, C.pale, { th: 0.04, seed: 2 }), 0, -5.3, -0.4); s.still(X.wave(2, C.mid), 0, -4.95, -0.3); s.still(poly([[-5, -3], [-1.6, -3], [-1.35, 0], [-5, 0]], C.green, { th: 0.2, seed: 3 }), 0, -3.75, 0); s.still(poly([[5, -3], [2.5, -3], [2.3, 0], [5, 0]], C.green, { th: 0.2, seed: 4 }), 0, -3.75, 0);
    s.still(P.line([[-1.6, -3.7, 0.12], [0.5, -4.05, 0.12], [2.6, -3.7, 0.12]], 0.12, '#6f4522', { th: 0.1 }), 0, 0, 0.1); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; s.still(rect(0.36, 0.2, i % 2 ? P.TAN : '#c49d63', { th: 0.24, seed: 5 + i }), 0.5 + u * 1.95, -3.98 + 0.27 * u * u, 0.15, u * 0.26); } s.still(P.line([[-1.6, -2.75, 0.08], [0.5, -3.15, 0.08], [2.6, -2.75, 0.08]], 0.08, '#6f4522', { th: 0.06 }), 0, 0, 0.3); [-1.55, 2.55].forEach((x, i) => s.still(rect(0.2, 1.25, P.BROWN, { th: 0.16, seed: 20 + i }), x, -3.2, 0.3)); [-0.55, 0.5, 1.55].forEach((x, i) => s.still(rect(0.06, 0.88, '#6f4522', { th: 0.05, seed: 24 + i }), x, -3.5, 0.28));
    s.still(buck(1, 0.42), 1.05, -3.42, 0.42, -0.2); s.still(buck(2, 1.25), -3.05, -2.5, 0.2, 0.05); s.still(X.house(), 3.38, -3.0, 0.05, 0, 0.36); });
  // 4: a credit card with a fire under it.
  const flame = (z, c, seed) => poly([[0, 1.3], [0.35, 0.7], [0.75, 0.35], [0.8, -0.3], [0.45, -0.8], [-0.45, -0.8], [-0.8, -0.3], [-0.62, 0.35], [-0.3, 0.2], [-0.2, 0.8]].map(([x, y]) => [x * z, y * z]), c, { th: 0.08, seed, wob: 0.02 });
  page(4, C.gold, (s) => { s.still(group(rect(5.6, 3.5, C.deep, { r: 0.35, th: 0.12, seed: 2 }), at(rect(5.6, 0.7, C.night, { th: 0.02, r: 0.02, seed: 3 }), 0, 0.95, 0.12), at(rect(1.0, 0.75, '#f3cd7f', { r: 0.12, th: 0.05, seed: 4 }), -1.8, -0.2, 0.12), ...[0, 1, 2, 3].map((i) => at(rect(0.85, 0.17, C.pale, { r: 0.05, th: 0.02, seed: 5 + i }), -1.85 + i * 1.12, -1.1, 0.12))), 0, -2.55, 0, 0.09); [[-2.9, 1.05], [-1.5, 1.35], [0.05, 1.15], [1.55, 1.4], [2.95, 1.05]].forEach(([x, z], i) => { s.still(flame(z, RED, 10 + i), x, -4.85, 0.4 + 0.05 * (i % 2)); s.still(flame(z * 0.58, '#e9813a', 20 + i), x, -5.1, 0.55 + 0.05 * (i % 2)); }); });
  // 5: pinned up on the board next to a picture of home.
  page(5, C.mint, (s) => { s.still(rect(7.4, 5.1, P.BROWN, { th: 0.2, seed: 2 }), 0, -2.95, -0.3); s.still(rect(6.8, 4.5, P.TAN, { th: 0.03, seed: 3 }), 0, -2.95, -0.09); s.still(P.slip(2.7, 3.7), -1.3, -3.0, 0, 0.05); s.still(disc(0.24, RED, { th: 0.3, seed: 5 }), -1.38, -1.35, 0.1); s.still(group(rect(2.3, 2.5, C.snow, { th: 0.04, seed: 6 }), at(rect(2.0, 1.8, C.pale, { th: 0.01, seed: 7 }), 0, 0.2, 0.04), at(X.house(), 0, 0.05, 0.06, 0, 0.3)), 1.9, -2.6, 0, -0.08); s.still(disc(0.2, C.green, { th: 0.28, seed: 8 }), 1.85, -1.5, 0.1); });
  app(6);
  return done;
}
