// The paper pictures behind the "4.85% or 7.16%" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  // 0: two ways to go.
  const sign = (t, d, bg, seed) => { const p = [[-1.9, 0.6], [1.5, 0.6], [2.1, 0], [1.5, -0.6], [-1.9, -0.6]].map(([x, y]) => [x * d, y]); return group(poly(d > 0 ? p : p.reverse(), bg, { th: 0.18, seed }), at(L(t, 0.78, C.snow, { seed: seed + 1, th: 0.04 }), -0.08 * d, -0.28, 0.19)); };
  page(0, C.green, (s) => { s.still(oval(4.6, 0.9, C.deep, { th: 0.1, seed: 1 }), 0, -5.35, -0.2); s.still(rect(0.42, 4.7, '#b98f55', { th: 0.25, seed: 2 }), 0, -2.95, -0.05); s.still(sign('4.85%', 1, C.gold, 4), 0.75, -1.45, 0.25, 0.03); s.still(sign('7.16%', -1, RED, 8), -0.75, -3.1, 0.25, 0.03); });
  // 1: about 10 coins, and about 14.
  page(1, CREAM, (s) => { s.still(rect(11, 0.7, C.pale, { th: 0.1, seed: 1 }), 0, -5.35, -0.2); [[-1.9, 9.7, false, '$9.70'], [1.9, 14.32, true, '$14.32']].forEach(([x, n, hot, t], j) => { const H = 0.3; for (let i = 0; i < Math.ceil(n); i++) { const f = Math.min(1, n - i); s.still(rect(2.0, H * f - 0.03, i % 2 ? (hot ? '#c25a45' : '#f3cd7f') : hot ? RED : C.gold, { r: 0.08 * f, th: 0.5, seed: 3 + i + j * 20 }), x + 0.05 * (i % 3 - 1), -4.95 + i * H + H * f / 2, 0); } s.still(L(t, 0.62, C.ink, { seed: 60 + j, th: 0.03 }), x, -4.95 + n * H + 0.0 + 0.18, 0.2); }); });
  // 2: school shoes.
  const shoe = (seed, c) => group(cut(shape((q) => { q.moveTo(-1.6, 1.1); q.lineTo(-0.45, 1.1); q.bezierCurveTo(-0.2, 0.4, 0.8, 0.35, 1.5, 0.05); q.bezierCurveTo(2.0, -0.15, 2.0, -0.6, 1.95, -0.7); q.lineTo(-1.65, -0.7); q.bezierCurveTo(-1.8, 0, -1.75, 0.6, -1.6, 1.1); }), c, { th: 0.35, seed }), at(rect(3.8, 0.3, C.snow, { r: 0.12, th: 0.45, seed: seed + 1 }), 0.12, -0.8, -0.03), at(rect(0.95, 0.24, '#f3cd7f', { r: 0.08, th: 0.06, seed: seed + 2 }), -0.02, 0.32, 0.35, -0.45), at(disc(0.13, C.gold, { th: 0.04, seed: seed + 3 }), 0.32, 0.12, 0.41));
  page(2, C.mint, (s) => { s.still(rect(11, 0.9, C.pale, { th: 0.06, seed: 1 }), 0, -5.3, -0.4); s.still(shoe(3, C.deep), -1.0, -2.35, -0.05, 0.12, 0.95); s.still(shoe(9, C.green), 0.7, -3.9, 0.3, 0, 1.12); });
  // 3: a counter needs a person, and a light, and rent.
  page(3, C.gold, (s) => { s.still(stall(RED, 4), 0, -3.0, -0.2, 0, 0.98); s.who(cast('clerk', 3), 0, -3.5, 0.62, 0.1, [[-1, { ls: 12, le: 8, rs: 12, re: 8, mouth: 'smile', lift: 0.3 }]]); [-1.55, 1.55].forEach((x, i) => { s.still(rect(0.05, 0.55, C.ink, { th: 0.02, seed: 6 + i }), x, -1.85, 0.3); s.still(group(poly([[-0.15, 0.2], [0.15, 0.2], [0.42, -0.2], [-0.42, -0.2]], C.deep, { th: 0.15, seed: 8 + i }), at(disc(0.18, '#fbf0cf', { th: 0.1, seed: 10 + i }), 0, -0.28, 0.02)), x, -2.25, 0.32); }); });
  // 4: she needs the cash.
  page(4, CREAM, (s) => { s.who(cast('mom', 4), -1.05, -3.95, 0.98, 0.1, [[-1, { ls: 10, le: 8, rs: 15, re: 115, lx: 0.8, ly: -0.2, mouth: 'smile', lift: 0.5 }]], undefined, (m) => { grip(m, 1, group(at(rect(1.7, 0.95, C.pale, { th: 0.04, seed: 5 }), 0, 0.55, -0.06, 0.06), mail(2.3, 6, C.gold, '#f3cd7f')), 15, 115, -0.05, 0.3, 0.75); }); });
  // 5: one out of a hundred.
  page(5, C.mint, (s) => { for (let i = 0; i < 100; i++) { const on = i === 37; s.still(disc(0.19, on ? RED : C.gold, { th: on ? 0.2 : 0.08, seed: 2 + i }), -2.95 + (i % 10) * 0.655, -0.75 - Math.floor(i / 10) * 0.46, on ? 0.2 : 0); } });
  // 6: Remmy's holding up a phone.
  page(6, C.gold, (s) => { remmy(s, -1.95, -3.55, 1.5, { lx: 0.9, ly: 0.1 }, 0.3); s.still(X.phone(4.9, { seed: 5, screen: '#cfe6dd' }), 1.95, -3.0, 0.1, -0.05); s.still(card('$200', 1.75, 0.8, 0.55, { bg: C.snow, seed: 7 }), 1.95, -2.15, 0.34, -0.05); s.still(poly([[-0.2, 0.45], [0.2, 0.45], [0.2, 0], [0.45, 0], [0, -0.5], [-0.45, 0], [-0.2, 0]], C.green, { th: 0.06, seed: 9 }), 1.95, -3.05, 0.34); s.still(buck(12, 0.5), 1.95, -4.15, 0.34); });
  app(7);
  return done;
}
