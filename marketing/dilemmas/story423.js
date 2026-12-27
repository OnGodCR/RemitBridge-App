// The paper pictures behind the "$905 billion" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, oval, poly, group, at, X, cut, rnd } = k, { CREAM, RED, page, buck, app, done } = kit(k), { cast, grip, mail, shape } = more(k);
  // 0: up to his chest in envelopes.
  page(0, C.green, (s) => { s.who(cast('sender', 0), 0.1, -2.75, 0.82, -0.2, [[-1, { ls: 142, le: 14, rs: 142, re: 14, lx: 0, ly: 0.2, mouth: 'grin', lift: 0.7 }]]); let n = 0;
    for (let row = 0; row < 7; row++) for (let i = -4; i <= 4; i++) { const x = i * 1.08 + 0.5 * (row % 2), top = -2.55 - 0.085 * x * x, y = -2.75 - row * 0.52; if (y > top + 0.05) continue; n++; s.still(mail(1.28, n, [C.snow, C.snow, '#f3e2c2', C.snow, C.gold][n % 5], ['#cfe6dd', C.pale, '#e2c892', '#cfe6dd', '#f3cd7f'][n % 5]), x + 0.2 * (rnd(n) - 0.5), y + 0.2 * (rnd(n + 9) - 0.5), 0.02 + row * 0.13 + 0.02 * (n % 3), 0.9 * (rnd(n * 3) - 0.5)); } });
  // 1: five people and five envelopes, and one of them is yours.
  page(1, CREAM, (s) => { const st = { ls: 14, le: -82, rs: 14, re: -82, mouth: 'smile', lift: 0.3 }; [['uncle', -2.0, -2.35], ['cousin', 2.0, -2.35], ['mom', -2.95, -4.0], ['friend', 2.95, -4.0]].forEach(([n, x, y], i) => { const z = i < 2 ? 0 : 0.7; s.who(cast(n, 1), x, y, 0.6, z, [[-1, { ...st, lx: x > 0 ? -0.6 : 0.6, ly: -0.2 }]]); s.still(mail(1.45, i + 3), x, y - 0.95, z + 0.75, 0.05 * (i % 2 ? 1 : -1)); }); s.who(cast('sender', 1, { top: C.green, collar: C.deep }), 0, -3.35, 0.76, 1.2, [[-1, { ...st, mouth: 'grin', lx: 0, ly: 0.1 }]]); s.still(mail(1.85, 20, C.gold, '#f3cd7f'), 0, -4.45, 2.1, -0.03); });
  // 2: dinner's on, and so is the light.
  page(2, C.mint, (s) => { s.still(rect(11, 1.6, C.deep, { th: 0.2, seed: 2 }), 0, -5.5, 0.1); s.still(rect(4.3, 0.28, C.night, { r: 0.1, th: 0.25, seed: 3 }), -0.95, -4.6, 0.2);
    s.still(cut(shape((q) => { q.moveTo(-1.9, 1.1); q.lineTo(1.9, 1.1); q.lineTo(1.8, -0.7); q.quadraticCurveTo(1.75, -1.15, 1.25, -1.15); q.lineTo(-1.25, -1.15); q.quadraticCurveTo(-1.75, -1.15, -1.8, -0.7); }), C.green, { th: 0.35, seed: 4 }), -0.95, -3.3, 0.2); [-1, 1].forEach((d) => s.still(rect(0.7, 0.32, C.gold, { r: 0.14, th: 0.2, seed: 6 + d }), -0.95 + d * 2.15, -2.75, 0.2));
    [['#c94f35', -1.7], [C.gold, -1.0], [C.mid, -0.35], ['#c94f35', 0.25]].forEach(([c, x], i) => s.still(disc(0.42, c, { th: 0.12, seed: 9 + i }), x - 0.2, -2.2, 0.1)); s.still(rect(0.2, 2.6, C.goldDk, { r: 0.08, th: 0.12, seed: 14 }), 0.75, -1.35, 0.0, -0.4);
    [-1.9, -0.9].forEach((x, i) => { const a = [], b = []; for (let j = 0; j <= 14; j++) { const y = j * 0.1, q = 0.16 * Math.sin(j * 0.75 + i); a.push([q - 0.07, y]); b.push([q + 0.07, y]); } s.still(poly([...a, ...b.reverse()], C.snow, { th: 0.03, seed: 15 + i, wob: 0.006 }), x, -1.6, 0.05); });
    s.still(disc(1.35, '#f7e3ae', { th: 0.01, seed: 19 }), 2.95, -2.35, -0.3); s.still(rect(0.14, 2.2, C.goldDk, { th: 0.08, seed: 20 }), 2.95, -3.75, 0.0); s.still(rect(1.3, 0.22, C.goldDk, { r: 0.08, th: 0.2, seed: 21 }), 2.95, -4.72, 0.35); s.still(poly([[-0.55, 0.65], [0.55, 0.65], [1.0, -0.65], [-1.0, -0.65]], C.gold, { th: 0.1, seed: 22 }), 2.95, -2.3, 0.1); });
  // 3: bees, and each one's bringing a coin.
  const bee = (i) => group(at(oval(0.32, 0.5, C.snow, { th: 0.03, seed: i }), -0.12, 0.5, -0.03, 0.4), at(oval(0.3, 0.46, '#dfeee7', { th: 0.03, seed: i + 1 }), 0.28, 0.5, -0.05, -0.3), oval(0.68, 0.44, C.gold, { th: 0.14, seed: i + 2 }), ...[-0.2, 0.12, 0.4].map((x, j) => at(rect(0.15, [0.76, 0.8, 0.66][j], C.night, { th: 0.02, r: 0.04, seed: i + 3 + j }), x, 0, 0.14)), at(disc(0.075, C.ink, { th: 0.02 }), -0.48, 0.1, 0.15));
  page(3, C.gold, (s) => { const c = ['#f3e2c2', '#e9cf9c']; [[1.0, -0.75], [1.45, -1.3], [1.8, -1.95], [2.0, -2.65], [2.05, -3.4], [1.95, -4.15]].forEach(([a, y], i) => s.still(oval(a, 0.52, c[i % 2], { th: 0.3, seed: 3 + i }), 1.75, y, 0.04 * i)); s.still(rect(5.2, 0.5, '#8a5a2c', { th: 0.5, seed: 12 }), 1.75, -4.85, 0); s.still(disc(0.55, C.night, { th: 0.04, seed: 13 }), 1.75, -3.7, 0.6);
    [[-2.95, -0.95, 1, 0.1], [-0.95, -2.2, 0.92, -0.08], [-3.05, -3.15, 0.95, 0.05], [-1.35, -4.25, 0.86, 0.12]].forEach(([x, y, q, r], i) => { const b = bee(20 + i * 7); b.scale.x = -1; s.still(group(b, at(rect(0.04, 0.4, C.night, { th: 0.02 }), 0.05, -0.55, -0.02), at(buck(i, 0.36), 0.05, -0.92, 0.03)), x, y, 0.6, r, q); }); });
  // 4: the corner's open, so some of it falls out.
  page(4, CREAM, (s) => { s.still(poly([[-2.9, 1.75], [2.9, 1.75], [2.9, -0.35], [1.35, -1.75], [-2.9, -1.75]], C.snow, { th: 0.08, seed: 2, wob: 0.02 }), -0.65, -2.15, 0.2, 0.05); s.still(poly([[-2.85, 1.7], [2.85, 1.7], [0, -0.35]], '#cfe6dd', { th: 0.05, seed: 3 }), -0.65, -2.15, 0.29, 0.05); s.still(buck(1, 0.95), 0.75, -2.75, 0.0); [[1.75, -3.3, 0.46], [2.75, -3.95, 0.5], [2.1, -4.75, 0.5]].forEach(([x, y, r], i) => s.still(buck(4 + i, r, true), x, y, 0.35, 0.3 * i)); });
  // 5: two apps, side by side.
  page(5, C.mint, (s) => { const ph = (i, screen) => group(X.phone(2.6, { seed: 5 + i, screen }), at(buck(8 + i, i ? 0.42 : 0.3), 0, 0, 0.22)); s.who(cast('sender', 5), 0, -3.75, 0.92, 0.1, [[-1, { ls: 26, le: 118, rs: 26, re: 118, lx: 0.8, ly: -0.3, mouth: 'smile', lift: 0.7 }]], undefined, (m) => { grip(m, 0, ph(0, '#cfe6dd'), 26, 118, 0.1, -0.1, 0.55); grip(m, 1, ph(1, '#cfe6dd'), 26, 118, -0.1, 0.1, 0.55); }); });
  app(6);
  return done;
}
