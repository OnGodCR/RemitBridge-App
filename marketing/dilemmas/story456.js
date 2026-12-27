// The paper pictures behind the "before you pick cash pickup" carousel (D258), one second a slide. The shared props are in story303.js and story443.js.
import { kit } from './story303.js';
import { props } from './story443.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, rect, disc, oval, poly, cut, group, at, X, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), P = props(k);
  // 0: she's at the store.
  page(0, C.green, (s) => { s.still(rect(5.4, 4.6, CREAM, { th: 0.2, seed: 2 }), 1.35, -3.35, -0.4); for (let i = 0; i < 7; i++) s.still(poly([[-0.42, 0.6], [0.42, 0.6], [0.46, -0.35], [0.23, -0.62], [-0.23, -0.62], [-0.46, -0.35]], i % 2 ? C.snow : RED, { th: 0.1, seed: 3 + i }), -1.25 + i * 0.87, -1.35, 0.1 + 0.02 * (i % 2)); s.still(rect(2.4, 2.0, '#cfe6dd', { th: 0.05, seed: 11 }), 2.4, -3.3, -0.18); s.still(buck(3, 0.7), 2.4, -3.35, -0.1, 0.05); s.still(rect(1.5, 3.2, C.deep, { th: 0.08, seed: 12 }), 0.1, -4.0, -0.18); s.still(disc(0.1, C.gold, { th: 0.1 }), 0.6, -4.0, -0.08); s.who('mama', -2.45, -4.1, 0.95, 0.6, [[-1, { ls: 12, le: 8, rs: 10, re: 6, lx: 0.9, ly: 0.2, mouth: 'smile', lift: 0.5 }]]); });
  // 1: the card, with both last names.
  page(1, CREAM, (s) => { s.still(P.idCard(6.8, { glasses: true }), 0, -2.95, 0, 0.03); s.still(group(disc(0.75, C.green, { th: 0.1, seed: 5 }), at(P.check(0.42, C.snow), 0, -0.05, 0.1)), 3.0, -4.6, 0.4, 0.05); });
  // 2: the sign on the door.
  page(2, C.mint, (s) => { s.still(rect(5.2, 6.2, C.deep, { r: 0.08, th: 0.2, seed: 2 }), -0.7, -3.4, -0.3); s.still(rect(4.1, 5.1, '#dfeee7', { th: 0.03, seed: 3 }), -0.7, -3.4, -0.09); s.still(P.sign('OPEN', 3.0, C.green, C.snow, 0.72), -0.7, -2.9, 0.1, -0.05); s.still(rect(0.22, 1.5, C.gold, { r: 0.1, th: 0.3, seed: 4 }), 1.65, -3.7, -0.05); s.still(P.clock(0.85, 9, 0), 3.2, -1.75, 0.1); });
  // 3: a key made out of the money.
  page(3, CREAM, (s) => { const g = group(at(rect(0.5, 3.6, C.gold, { th: 0.2, seed: 2 }), 0, -2.6), at(rect(0.95, 0.42, C.gold, { th: 0.2, seed: 3 }), 0.6, -4.1), at(rect(0.7, 0.42, C.gold, { th: 0.2, seed: 4 }), 0.5, -3.35), at(buck(3, 1.25), 0, 0, 0.12)); s.still(g, -2.9, -2.2, 0.2, 1.05); s.still(rect(1.9, 2.9, C.green, { r: 0.35, th: 0.2, seed: 5 }), 3.15, -4.0, -0.2); s.still(disc(0.4, C.night, { th: 0.02 }), 3.15, -3.7, 0.01); s.still(poly([[-0.16, 0], [0.16, 0], [0.32, -1.0], [-0.32, -1.0]], C.night, { th: 0.02, seed: 6 }), 3.15, -3.8, 0.01); });
  // 4: one bill left in the drawer.
  page(4, C.gold, (s) => { s.still(rect(8.0, 1.35, C.deep, { r: 0.12, th: 0.4, seed: 2 }), 0, -4.75, 0.25); s.still(rect(1.3, 0.24, C.gold, { r: 0.1, th: 0.12, seed: 3 }), 0, -4.75, 0.66); s.still(poly([[-3.9, 0], [3.9, 0], [3.5, 2.9], [-3.5, 2.9]], P.BROWN, { th: 0.1, seed: 4 }), 0, -4.1, -0.1); for (let i = 0; i < 4; i++) { const x = -2.72 + i * 1.815; s.still(poly([[-0.82, 0], [0.82, 0], [0.82 - 0.09, 2.4], [-0.82 + 0.09, 2.4]].map(([a, b]) => [a + (b ? -x * 0.09 : 0), b]), '#5d3a19', { th: 0.02, seed: 5 + i }), x, -3.95, 0.02); } s.still(P.cash(2.1, 5), -2.6, -2.85, 0.1, 1.5); [[1.0, -3.5], [2.5, -3.3]].forEach(([x, y], i) => s.still(buck(i, 0.36), x, y, 0.1)); });
  // 5: the same money, two piles.
  page(5, C.mint, (s) => { [[-2.1, 6, 0], [2.1, 4, 1]].forEach(([x, n, k0]) => { for (let i = 0; i < n; i++) s.still(rect(2.3, 0.4, i % 2 ? '#f0bb5c' : C.gold, { r: 0.16, th: 0.35, seed: 3 + i + k0 * 9 }), x + 0.06 * (i % 3 - 1), -5.05 + i * 0.42, 0); }); s.still(bank(4), -2.1, -1.65, 0, 0, 0.52); s.still(stall(RED, 6), 2.1, -2.35, 0, 0, 0.42); s.still(buck(5, 0.4), 2.1, -2.5, 0); });
  app(6);
  return done;
}
