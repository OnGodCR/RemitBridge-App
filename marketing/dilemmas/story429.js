// The paper pictures behind the "the Philippines: five things to check" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  const wheel = (r, seed) => group(disc(r, C.night, { th: 0.18, seed }), at(disc(r * 0.45, C.snow, { th: 0.03, seed: seed + 1 }), 0, 0, 0.18));
  // 0: a jeepney with a box on the roof.
  page(0, C.green, (s) => { s.still(rect(11, 1.0, C.deep, { th: 0.06, seed: 1 }), 0, -5.35, -0.3); s.still(parcel(1.9, 1.15, 30), -1.55, -0.95, -0.1, 0.02); s.still(rect(5.6, 0.3, RED, { r: 0.1, th: 0.35, seed: 2 }), -0.85, -1.7, 0); s.still(rect(5.3, 2.7, C.gold, { th: 0.25, seed: 3 }), -0.95, -3.05, 0); for (let i = 0; i < 4; i++) s.still(rect(0.98, 0.95, i % 2 ? '#cfe6dd' : '#e3f1eb', { r: 0.12, th: 0.03, seed: 4 + i }), -2.95 + i * 1.18, -2.45, 0.26); s.still(rect(5.25, 0.26, RED, { th: 0.03, seed: 10 }), -0.95, -3.25, 0.26); s.still(rect(5.25, 0.26, C.green, { th: 0.03, seed: 11 }), -0.95, -3.62, 0.26);
    s.still(poly([[0, 0], [1.95, 0], [1.95, 1.15], [1.6, 1.4], [0.35, 1.45], [0, 2.35]], C.snow, { th: 0.28, seed: 18 }), 1.7, -4.4, 0.02); s.still(rect(0.3, 0.85, '#a9bdb4', { th: 0.05, seed: 19 }), 3.4, -3.75, 0.3); s.still(disc(0.24, C.gold, { th: 0.12, seed: 20 }), 3.05, -3.35, 0.3); s.still(rect(7.4, 0.24, C.night, { th: 0.2, seed: 21 }), 0.05, -4.45, 0.0); [-2.4, 2.45].forEach((x, i) => s.still(wheel(0.72, 22 + 3 * i), x, -4.55, 0.3)); });
  // 1: a bank, a phone, or cash.
  page(1, CREAM, (s) => { s.still(bank(2), -2.6, -2.9, 0, 0.02, 0.5); s.still(X.phone(3.3, { seed: 5, screen: '#cfe6dd' }), 0.1, -2.95, 0, -0.03); s.still(buck(4, 0.5), 0.1, -2.95, 0.25); s.still(rect(1.5, 0.8, C.pale, { th: 0.05, seed: 14 }), 2.6, -2.6, -0.05, 0.08); s.still(mail(2.0, 10, C.gold, '#f3cd7f'), 2.6, -3.35, 0.1, -0.06); });
  // 2: day or night.
  page(2, C.mint, (s) => { s.still(poly([[0, 0], [11, 0], [11, -7], [-1.6, -7]], C.night, { th: 0.04, seed: 2 }), 0.65, -0.1, -0.45); s.still(X.sun(0.62), -2.75, -1.6, -0.2); s.still(disc(0.7, '#f6e7bf', { th: 0.06, seed: 3 }), 2.85, -1.6, -0.3); s.still(disc(0.62, C.night, { th: 0.03, seed: 13 }), 3.15, -1.42, -0.2); [[2.2, -2.9], [3.4, -3.3], [2.6, -4.4], [3.6, -4.7]].forEach(([x, y], i) => s.still(disc(0.08, C.snow, { th: 0.02, seed: 4 + i }), x, y, -0.3)); s.still(X.phone(5.0, { seed: 5, screen: '#cfe6dd' }), 0, -3.2, 0.1, 0.02); s.still(poly([[0.35, 1.7], [-1.0, -0.2], [-0.1, -0.2], [-0.4, -1.7], [1.0, 0.35], [0.12, 0.35]], C.gold, { th: 0.2, seed: 9 }), 0, -3.2, 0.35); });
  // 3: they all go in one sack.
  page(3, CREAM, (s) => { [[-1.7, -1.75, 0.5], [-0.55, -1.25, 0.15], [0.7, -1.3, -0.2], [1.75, -1.85, -0.5], [-0.9, -2.0, 0.3], [0.95, -2.05, -0.1]].forEach(([x, y, r], i) => s.still(mail(1.9, 3 + i, [C.snow, C.gold, C.snow, C.snow, C.snow, C.gold][i], ['#cfe6dd', '#f3cd7f', C.pale, '#cfe6dd', C.pale, '#f3cd7f'][i]), x, y, -0.3 + i * 0.08, r)); s.still(cut(shape((q) => { q.moveTo(-2.3, 1.55); q.lineTo(2.3, 1.55); q.bezierCurveTo(2.0, 0.9, 3.3, -0.4, 2.9, -1.9); q.bezierCurveTo(2.7, -2.5, -2.7, -2.5, -2.9, -1.9); q.bezierCurveTo(-3.3, -0.4, -2.0, 0.9, -2.3, 1.55); }), '#c9a56a', { th: 0.3, seed: 12 }), 0, -3.55, 0.25); s.still(rect(4.7, 0.42, '#b98f55', { r: 0.18, th: 0.4, seed: 13 }), 0, -2.15, 0.25); });
  // 4: the nickname won't work.
  page(4, C.gold, (s) => { s.still(id(5.3, { skin: '#bd8860', hair: C.ink, top: C.green, bun: false, seed: 3 }), -0.55, -1.95, 0.05, 0.04); s.still(scrap('Mimi', 3.3, 1.8, 0.95, { ring: null, seed: 5 }), 1.5, -4.2, 0.35, -0.08); s.still(rect(2.7, 0.17, RED, { r: 0.08, th: 0.04, seed: 6 }), 1.5, -4.15, 0.43, 0.12); });
  // 5: she's got the number.
  page(5, C.mint, (s) => { WHO.lola = { ...WHO.mama, top: C.green }; s.who(cast('lola', 5), 1.35, -4.0, 0.95, 0.1, [[-1, { ls: 15, le: 115, rs: 10, re: 8, lx: -0.85, ly: -0.1, mouth: 'smile', lift: 0.7 }]], undefined, (m) => { grip(m, 0, group(X.phone(3.6, { seed: 5, screen: '#cfe6dd' }), at(card('48213', 1.6, 0.8, 0.46, { bg: C.snow, seed: 6 }), 0, 0.35, 0.25)), 15, 115, 0.05, -0.35, 1.05); }); });
  app(6);
  return done;
}
