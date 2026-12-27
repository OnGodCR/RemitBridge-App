// The paper pictures behind the "fixed fee" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  // 0: a big one and a little one, and it's the same $5.
  page(0, C.green, (s) => { WHO.tall = { ...WHO.dad }; WHO.kid = { ...WHO.brother }; s.who(cast('tall', 0), -2.0, -3.3, 1.0, 0, [[-1, { ls: 10, le: 8, rs: 12, re: 118, lx: 0.4, ly: -0.3, mouth: 'flat', lift: 0.2 }]], undefined, (m) => grip(m, 1, price('$5', 0.62, { seed: 3 }), 12, 118, 0, 0, 0.5)); s.who(cast('kid', 0), 2.0, -4.35, 0.72, 0.2, [[-1, { ls: 12, le: 118, rs: 10, re: 8, lx: -0.6, ly: 0.5, mouth: 'side', tiltB: 0.4 }]], undefined, (m) => grip(m, 0, price('$5', 0.86, { seed: 7 }), 12, 118, 0, 0, 0.7)); });
  // 1: it's nailed there.
  page(1, CREAM, (s) => { for (let i = 0; i < 3; i++) s.still(rect(6.6, 1.35, ['#b98f55', '#c9a56a', '#b08650'][i], { th: 0.18, seed: 2 + i }), 0, -1.35 - i * 1.4, 0, 0.012 * (i - 1)); s.still(price('$5', 1.75, { seed: 6 }), 0, -2.75, 0.25, -0.05); [[-1.15, -1.6], [1.15, -1.6], [-1.15, -3.9], [1.15, -3.9]].forEach(([x, y], i) => s.still(group(disc(0.17, '#7d8c86', { th: 0.12, seed: 9 + i }), at(rect(0.2, 0.04, C.ink, { th: 0.02 }), 0, 0, 0.12, 0.6 * i)), x, y, 0.42)); });
  // 2: one pizza or ten.
  const box = (seed) => group(rect(3.0, 0.4, '#e9dcc0', { th: 0.4, seed }), at(rect(3.0, 0.07, RED, { th: 0.02, seed: seed + 1 }), 0, 0.02, 0.4));
  page(2, C.mint, (s) => { s.still(rect(11, 0.8, C.deep, { th: 0.1, seed: 1 }), 0, -5.3, -0.3); s.still(box(3), -1.95, -4.62, 0); for (let i = 0; i < 10; i++) s.still(box(5 + i * 2), 1.95 + 0.05 * (i % 3 - 1), -4.62 + i * 0.42, 0); s.still(price('$5', 0.62, { bg: RED, c: C.snow, seed: 30 }), -1.95, -3.35, 0.2, 0.05); s.still(price('$5', 0.62, { bg: RED, c: C.snow, seed: 34 }), 1.95, -2.75, 0.5, -0.05); });
  // 3: the same weight in a little boat and a big one.
  const boat = (w, c, seed) => poly([[-w, 0.5], [w, 0.5], [w * 0.72, -0.62], [-w * 0.72, -0.62]], c, { th: 0.25, seed });
  page(3, C.gold, (s) => { s.still(X.wave(2, C.mid), 0, -3.9, -0.4); s.still(boat(1.05, C.snow, 3), -2.55, -4.15, 0, -0.16); s.still(price('$5', 0.72, { bg: RED, c: C.snow, seed: 5 }), -2.5, -3.2, 0.05, -0.16); s.still(poly([[0, 0], [0, 2.4], [1.7, 0.25]], C.snow, { th: 0.08, seed: 12 }), 1.55, -3.0, -0.1); s.still(rect(0.13, 2.7, '#6f4522', { th: 0.1, seed: 13 }), 1.42, -1.9, -0.05); s.still(boat(2.15, C.green, 9), 1.45, -3.65, 0); s.still(price('$5', 0.72, { bg: RED, c: C.snow, seed: 15 }), 0.55, -2.55, 0.05); s.still(X.wave(5, C.deep), 0, -4.75, 0.5); });
  // 4: the same paperwork for everybody.
  page(4, CREAM, (s) => { s.who(cast('clerk', 4), 0.9, -3.55, 0.85, 0, [[-1, { ls: 12, le: 20, rs: 12, re: 20, lx: -0.8, ly: -0.2, mouth: 'flat', tiltB: -0.4 }]]); s.still(rect(7.6, 1.5, '#b98f55', { th: 0.5, seed: 2 }), 0, -4.95, 0.35); [C.gold, C.mid, C.snow, C.gold, C.mid, C.snow, C.gold].forEach((c, i) => s.still(rect(2.0, 0.27, c, { th: 0.5, seed: 4 + i }), -2.35 + 0.07 * (i % 3 - 1), -4.08 + i * 0.29, 0.4)); s.still(group(rect(0.95, 0.35, RED, { r: 0.08, th: 0.3, seed: 14 }), at(rect(0.24, 0.6, '#6f4522', { th: 0.2, seed: 15 }), 0, 0.42, 0.05), at(disc(0.25, '#6f4522', { th: 0.25, seed: 16 }), 0, 0.82, 0.02)), 2.9, -3.98, 0.6); });
  // 5: one envelope with one fee, or four with four.
  page(5, C.mint, (s) => { s.still(mail(3.4, 3, C.gold, '#f3cd7f'), -2.0, -2.75, 0, 0.03); s.still(price('$5', 0.62, { bg: RED, c: C.snow, seed: 5 }), -0.65, -1.8, 0.25); [0, 1, 2, 3].forEach((i) => { const x = 1.15 + (i % 2) * 1.85, y = -1.85 - Math.floor(i / 2) * 2.0; s.still(mail(1.5, 9 + i), x, y, 0, 0.05 * (i % 2 ? 1 : -1)); s.still(price('$5', 0.42, { bg: RED, c: C.snow, seed: 15 + i * 4 }), x + 0.55, y + 0.5, 0.2); }); });
  app(6);
  return done;
}
