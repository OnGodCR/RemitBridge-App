// The paper pictures behind the "bank or app" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  // 0: which one.
  page(0, C.green, (s) => { s.who(cast('sender', 0), 0, -4.35, 0.88, 0.1, [[-1, { ls: 10, le: 8, rs: 10, re: 8, lx: -0.7, ly: 0.35, mouth: 'side', tiltB: 0.4, lift: 0.5 }]]); s.still(bank(2), -2.7, -2.0, 0, 0.03, 0.55); s.still(X.phone(3.4, { seed: 5, screen: '#cfe6dd' }), 2.75, -2.15, 0, -0.05); s.still(buck(4, 0.5), 2.75, -2.15, 0.25); });
  // 1: 15 high and 4.6 high.
  page(1, CREAM, (s) => { [[-1.95, 15, '15%'], [1.95, 4.6, '4.6%']].forEach(([x, n, t], i) => { const h = n * 0.2; s.still(rect(2.9, h, RED, { th: 0.2, seed: 2 + i }), x, -5.05 + h / 2, 0); s.still(L(t, i ? 0.55 : 0.85, C.snow, { seed: 4 + i, th: 0.03 }), x, i ? -4.8 : -3.9, 0.21); }); s.still(rect(11, 0.5, C.deep, { th: 0.1, seed: 9 }), 0, -5.28, 0.1); s.still(bank(3), -1.95, -1.15, 0.1, 0, 0.42); s.still(X.phone(2.5, { seed: 6, screen: '#cfe6dd' }), 1.95, -2.8, 0.1, 0.02); });
  // 2: the bank won this one.
  page(2, C.mint, (s) => { [[-1.6, 2.5, 3.3, '1', C.gold], [1.7, 1.5, 3.2, '2', C.pale]].forEach(([x, h, w, t, c], i) => { s.still(rect(w, h, c, { th: 0.4, seed: 2 + i }), x, -5.3 + h / 2, 0.1 - 0.1 * i); s.still(L(t, 0.9, C.deep, { seed: 5 + i, th: 0.04 }), x, -5.3 + h / 2 - 0.4, 0.52 - 0.1 * i); }); s.still(bank(5), -1.6, -1.72, 0.1, 0, 0.62); s.still(stall(RED, 8), 1.75, -2.75, 0, 0, 0.4); });
  // 3: a safe, for the big ones.
  page(3, CREAM, (s) => { [-1.9, 1.9].forEach((x, i) => s.still(rect(0.8, 0.5, C.night, { th: 0.3, seed: 2 + i }), x, -5.0, -0.1)); s.still(rect(5.4, 4.5, C.deep, { r: 0.25, th: 0.4, seed: 4 }), 0, -2.8, -0.1); s.still(rect(4.6, 3.8, C.green, { r: 0.18, th: 0.1, seed: 5 }), 0, -2.8, 0.3); s.still(disc(1.15, C.gold, { th: 0.12, seed: 6 }), -0.4, -2.8, 0.4); for (let i = 0; i < 3; i++) s.still(rect(3.0, 0.2, C.goldDk, { r: 0.1, th: 0.12, seed: 7 + i }), -0.4, -2.8, 0.52, i * Math.PI / 3); s.still(disc(0.5, '#f3cd7f', { th: 0.15, seed: 11 }), -0.4, -2.8, 0.62); s.still(rect(0.28, 1.3, C.goldDk, { r: 0.1, th: 0.2, seed: 12 }), 1.7, -2.8, 0.4); });
  // 4: hers comes right to her phone.
  page(4, C.gold, (s) => { s.who(cast('mama', 4), -1.1, -4.0, 0.98, 0.1, [[-1, { ls: 10, le: 8, rs: 15, re: 115, lx: 0.85, ly: -0.1, mouth: 'grin', lift: 0.7 }]], undefined, (m) => { grip(m, 1, group(X.phone(3.3, { seed: 5, screen: '#cfe6dd' }), at(buck(6, 0.55), 0, 0, 0.24)), 15, 115, -0.05, 0.3, 0.95); }); });
  // 5: the same $200 at both.
  page(5, C.mint, (s) => { s.still(poly([[-3.3, 0], [3.3, 0], [3.9, -1.0], [-3.9, -1.0]], '#a9bdb4', { th: 0.2, seed: 2 }), 0, -4.05, 0.3); s.still(poly([[-2.9, -0.15], [2.9, -0.15], [3.1, -0.6], [-3.1, -0.6]], C.night, { th: 0.02, seed: 3 }), 0, -4.05, 0.5); s.still(rect(6.6, 4.1, C.night, { r: 0.2, th: 0.15, seed: 4 }), 0, -2.05, 0); s.still(rect(3.0, 3.6, '#f3ecd9', { th: 0.03, seed: 5 }), -1.55, -2.05, 0.15); s.still(rect(3.0, 3.6, '#cfe6dd', { th: 0.03, seed: 6 }), 1.55, -2.05, 0.15); s.still(bank(6), -1.55, -1.45, 0.2, 0, 0.36); s.still(X.phone(1.6, { seed: 7, screen: C.snow }), 1.55, -1.4, 0.2); [-1.55, 1.55].forEach((x, i) => s.still(card('$200', 2.0, 0.8, 0.55, { bg: C.snow, seed: 9 + i }), x, -3.1, 0.22)); });
  app(6);
  return done;
}
