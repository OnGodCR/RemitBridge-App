// The paper pictures behind the "before you trust an ad" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  // 0: somebody's yelling $0.
  page(0, C.green, (s) => { s.still(rect(0.5, 1.7, C.night, { r: 0.15, th: 0.2, seed: 2 }), -1.85, -4.15, -0.1, 0.15); s.still(rect(1.1, 1.5, RED, { r: 0.15, th: 0.35, seed: 3 }), -2.75, -2.85, 0, 0.15); s.still(poly([[-2.2, 0.65], [1.2, 1.9], [1.2, -1.9], [-2.2, -0.65]], C.gold, { th: 0.3, seed: 4 }), -0.15, -2.55, 0.05, 0.15); s.still(oval(0.5, 1.95, '#f3cd7f', { th: 0.15, seed: 5 }), 1.05, -2.37, 0.25, 0.15); s.still(L('$0', 1.15, C.snow, { seed: 6, th: 0.07 }), 2.8, -2.75, 0.2, 0.1); [[2.0, -0.85, 0.85], [2.9, -1.2, 0.5], [2.35, -4.25, -0.75]].forEach(([x, y, r], i) => s.still(rect(0.75, 0.17, C.pale, { r: 0.07, th: 0.06, seed: 7 + i }), x, y, 0.1, r)); });
  // 1: the free one's tiny.
  const cone = (w, h, seed) => poly([[-w, 0], [w, 0], [0, -h]], '#d9a35c', { th: 0.25, seed });
  page(1, CREAM, (s) => { s.still(cone(0.42, 1.1, 2), -2.4, -3.75, 0); s.still(disc(0.46, PINK, { th: 0.3, seed: 3 }), -2.4, -3.5, 0.02); s.still(L('$0', 0.85, C.green, { seed: 4, th: 0.04 }), -2.4, -2.65, 0.1); s.still(cone(1.05, 2.5, 6), 0.75, -2.75, 0); [[-0.55, 0.1, RED], [0.6, 0.1, C.gold], [0, 0.95, PINK]].forEach(([x, y, c], i) => s.still(disc(0.85, c, { th: 0.35, seed: 7 + i }), 0.75 + x, -2.45 + y, 0.03 + 0.03 * i)); s.still(L('$5', 0.9, RED, { seed: 12, th: 0.04 }), 3.05, -3.95, 0.1); });
  // 2: the box is huge and there's barely anything in it.
  page(2, C.mint, (s) => { s.still(rect(4.0, 4.6, C.green, { th: 0.5, seed: 2 }), 0, -2.9, 0, -0.02); s.still(rect(2.9, 3.3, '#e3f1eb', { r: 0.2, th: 0.04, seed: 3 }), 0, -3.2, 0.5, -0.02); s.still(L('$0', 0.6, C.gold, { seed: 4, th: 0.04 }), 0, -1.4, 0.52); [[-1.0, -4.5], [-0.35, -4.55], [0.35, -4.5], [1.0, -4.55], [-0.65, -4.05], [0.7, -4.05]].forEach(([x, y], i) => s.still(buck(6 + i, 0.33), x, y, 0.56, 0.2 * i)); });
  // 3: an eye chart.
  page(3, C.gold, (s) => { s.still(rect(4.6, 4.7, C.snow, { th: 0.12, seed: 2 }), 0, -2.85, 0, 0.015); s.still(L('$0', 1.3, C.ink, { seed: 3, th: 0.05 }), 0, -1.95, 0.13); s.still(L('but', 0.75, C.ink, { seed: 5, th: 0.03 }), 0, -3.0, 0.13); s.still(L('only once', 0.42, C.ink, { seed: 7, th: 0.02 }), 0, -3.75, 0.13); s.still(L('for new customers', 0.24, RED, { seed: 9, th: 0.015 }), 0, -4.3, 0.13); });
  // 4: a phone in a disguise.
  page(4, CREAM, (s) => { s.still(X.phone(5.6, { seed: 3, screen: '#f3dcd3' }), 0, -3.25, 0, 0.03); [-0.62, 0.62].forEach((x, i) => { s.still(disc(0.62, C.night, { th: 0.12, seed: 4 + i }), x, -2.35, 0.3); s.still(disc(0.46, C.snow, { th: 0.03, seed: 6 + i }), x, -2.35, 0.42); s.still(disc(0.17, C.ink, { th: 0.03, seed: 8 + i }), x + 0.16, -2.35, 0.46); s.still(rect(0.8, 0.17, C.night, { r: 0.07, th: 0.08, seed: 10 + i }), x, -1.5, 0.35, i ? -0.2 : 0.2); }); s.still(oval(0.34, 0.55, '#d99a77', { th: 0.25, seed: 12 }), 0, -2.85, 0.45); [-1, 1].forEach((d) => s.still(poly([[0, 0.24], [0.6 * d, 0.2], [1.15 * d, -0.12], [0.55 * d, -0.26], [0, -0.16]], '#4a2f1d', { th: 0.14, seed: 14 + d }), 0, -3.55, 0.45)); });
  // 5: it's at her door.
  page(5, C.mint, (s) => { s.still(rect(11, 1.0, C.pale, { th: 0.06, seed: 1 }), 0, -5.3, -0.3); s.still(rect(3.4, 4.6, C.snow, { th: 0.12, seed: 2 }), -1.2, -2.65, -0.2); s.still(rect(2.7, 4.2, RED, { th: 0.12, seed: 3 }), -1.2, -2.85, -0.08); [[-1.8, -1.75], [-0.6, -1.75], [-1.8, -3.4], [-0.6, -3.4]].forEach(([x, y], i) => s.still(rect(0.85, 1.2, '#7d2417', { th: 0.03, seed: 4 + i }), x, y, 0.05)); s.still(disc(0.14, C.gold, { th: 0.14, seed: 9 }), -0.08, -2.75, 0.05); s.still(oval(2.3, 0.3, C.gold, { th: 0.08, seed: 10 }), -0.9, -4.95, 0.1); s.still(parcel(2.2, 1.7, 12), 1.55, -4.15, 0.25, -0.02); s.still(buck(20, 0.42), 1.55, -4.2, 0.7); });
  app(6);
  return done;
}
