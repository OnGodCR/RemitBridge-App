// The paper pictures behind the "one big transfer or four small ones" carousel (D258), one second a slide. The shared props are in story463.js.
import { extra } from './story463.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, TAU, rect, disc, oval, poly, group, at, X } = k, E = extra(k), { CREAM, RED, page, buck, coinOf, app, done, man, line, say, box } = E;
  // A cardboard box with how much is in it.
  const amt = (w, h, t, size, n, c = E.TAN) => group(box(w, h, c, n), at(rect(w * 0.9, size * 1.45, C.snow, { r: 0.08, th: 0.03, seed: n + 5 }), 0, -h * 0.1, 0.34), at(say(t, size, C.ink, { th: 0.03 }), 0, -h * 0.1, 0.38));
  const truck = (z, c, n, big) => { const L = big ? 4.6 : 2.0, g = group(at(rect(L, 2.0, C.snow, { r: 0.1, th: 0.3, seed: n }), -0.2, 0.35), at(rect(L, 0.3, c, { th: 0.03, seed: n + 1 }), -0.2, -0.35, 0.3), at(poly([[0, -0.65], [1.45, -0.65], [1.45, 0.2], [0.95, 1.0], [0, 1.0]], c, { th: 0.28, seed: n + 2 }), L / 2 - 0.12, 0, 0), at(poly([[0.2, 0.2], [1.15, 0.2], [0.8, 0.75], [0.2, 0.75]], '#dff0e9', { th: 0.03, seed: n + 3 }), L / 2 - 0.12, 0, 0.28)); [-L / 2 + 0.5, L / 2 + 0.7].forEach((x, i) => g.add(at(disc(0.42, C.night, { th: 0.14, seed: n + 4 + i }), x, -0.75, 0.25), at(disc(0.18, '#c9d6d0', { th: 0.03 }), x, -0.75, 0.4))); g.scale.setScalar(z); return group(g); };
  // 0: one big one or four little ones.
  page(0, C.green, (s) => { s.still(rect(11, 0.9, C.deep, { th: 0.3, seed: 2 }), 0, -5.85, -0.2); s.still(amt(3.6, 3.3, '$400', 0.8, 3), -2.3, -3.75, 0, 0.02); [[1.1, -4.75], [3.05, -4.75], [1.15, -3.2], [3.0, -3.2]].forEach(([x, y], i) => s.still(amt(1.75, 1.42, '$100', 0.4, 12 + i * 7), x, y, 0.05 * i, 0.03 * (i % 2 ? -1 : 1))); });
  // 1: one truck, one toll.
  page(1, CREAM, (s) => { s.still(rect(11, 1.5, '#4c5a54', { th: 0.1, seed: 2 }), 0, -5.7, -0.3); s.still(truck(1.12, C.green, 3, 1), -0.75, -3.75, 0.1); s.still(say('$400', 0.95, C.green, { th: 0.05 }), -0.95, -3.05, 0.6); s.still(coinOf('$5', 0.72, 20, true), 3.4, -1.75, 0.5, 0.08); });
  // 2: four trucks, four tolls.
  page(2, C.gold, (s) => { s.still(rect(11, 5.4, '#4c5a54', { th: 0.06, seed: 2 }), 0, -4.35, -0.4); [-3.25].forEach((y) => { for (let i = -4; i <= 4; i++) s.still(rect(0.7, 0.1, C.snow, { th: 0.02, seed: 3 + i }), i * 1.2, y - 0.35, -0.3); }); [[-2.5, -2.45, C.green], [1.8, -2.45, RED], [-2.5, -4.75, C.mid], [1.8, -4.75, C.deep]].forEach(([x, y, c], i) => { s.still(truck(0.86, c, 14 + i * 9), x, y, 0.1); s.still(coinOf('$5', 0.5, 60 + i, true), x - 0.2, y + 0.32, 0.6, 0.08 * (i % 2 ? 1 : -1)); }); });
  // 3: the seesaw stays flat.
  page(3, C.mint, (s) => { s.still(rect(11, 0.8, C.mid, { th: 0.2, seed: 2 }), 0, -5.85, -0.3); s.still(poly([[-1.0, 0], [1.0, 0], [0, 1.5]], C.green, { th: 0.4, seed: 3 }), 0, -5.5, 0); s.still(rect(8.4, 0.32, E.BROWN, { r: 0.1, th: 0.35, seed: 4 }), 0, -3.95, 0.05); s.still(coinOf('$8', 1.15, 8, true), -2.6, -2.65, 0.2); [[1.85, -3.2], [3.1, -3.2], [1.85, -2.0], [3.1, -2.0]].forEach(([x, y], i) => s.still(coinOf('$2', 0.58, 14 + i, true), x, y, 0.2, 0.06 * (i % 2 ? 1 : -1))); });
  // 4: there's one egg left.
  page(4, CREAM, (s) => { s.still(rect(3.9, 5.7, '#b9c6c0', { r: 0.25, th: 0.3, seed: 2 }), 1.7, -3.45, -0.4); s.still(rect(3.3, 5.1, '#eef6f2', { r: 0.12, th: 0.03, seed: 3 }), 1.7, -3.45, -0.1); [-2.55, -4.15].forEach((y, i) => s.still(rect(3.3, 0.14, '#9fb5ab', { th: 0.25, seed: 4 + i }), 1.7, y, -0.05)); s.still(rect(0.95, 5.7, '#cad5d0', { r: 0.15, th: 0.4, seed: 6 }), 4.2, -3.45, -0.2); s.still(oval(0.24, 0.3, '#f3dcc3', { th: 0.14, seed: 7 }), 0.75, -2.18, 0.1); s.still(oval(0.62, 0.3, C.goldDk, { th: 0.12, seed: 8 }), 2.3, -3.8, 0.1, 0.3); man(s, 4, 'mama', -2.2, -4.25, 0.92, 0.4, { lx: 0.95, ly: 0.2, mouth: 'sad', tiltB: -0.8, lift: 0.5 }, { l: [-1.6, -5.3], r: [-3.3, -6.3] }); });
  // 5: two's kinda perfect.
  page(5, C.mint, (s) => { const bow = (n) => group(...[-1, 1].map((d) => at(poly([[0, 0], [d * 0.6, 0.42], [d * 0.75, -0.02], [d * 0.55, -0.32]], RED, { th: 0.08, seed: n + d }), 0, 0)), at(disc(0.16, '#7d2417', { th: 0.12, seed: n + 3 }), 0, 0, 0.03)); s.still(rect(11, 0.8, C.green, { th: 0.2, seed: 2 }), 0, -5.85, -0.2); [-2.15, 2.15].forEach((x, i) => { s.still(amt(3.2, 2.7, '$200', 0.76, 3 + i * 10, C.gold), x, -4.05, 0.05); s.still(bow(30 + i * 6), x, -2.55, 0.4); }); });
  app(6);
  return done;
}
