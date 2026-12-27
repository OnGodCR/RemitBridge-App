// The paper pictures behind the "check a rate in three steps" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  // 0: measuring it.
  page(0, C.green, (s) => { s.still(buck(3, 1.75), 0, -2.3, 0, 0.05); const r = group(rect(7.0, 1.25, C.gold, { th: 0.12, seed: 4 })); for (let i = 0; i < 21; i++) r.add(at(rect(0.06, i % 5 ? 0.3 : 0.6, C.ink, { th: 0.012, r: 0.01, seed: 5 + i, wob: 0.003 }), -3.2 + i * 0.32, 0.6 - (i % 5 ? 0.18 : 0.33), 0.125)); s.still(r, 0, -4.45, 0.2, 0.03); });
  // 1: looking it up.
  page(1, CREAM, (s) => { s.still(rect(7.2, 1.55, C.snow, { r: 0.75, th: 0.16, seed: 2 }), 0, -1.35, 0, 0.01); s.still(rect(0.14, 0.55, C.deep, { th: 0.04 }), -2.55, -1.62, 0.17, 0.8); s.still(disc(0.34, C.deep, { th: 0.04 }), -2.85, -1.27, 0.17); s.still(disc(0.21, C.snow, { th: 0.03 }), -2.85, -1.27, 0.2); s.still(L('pesos', 0.8, C.ink, { seed: 4, th: 0.03 }), 0.2, -1.6, 0.17); s.still(finger(undefined, C.green), 1.15, -2.45, 0.4, 0.2, 0.8); });
  // 2: it's in the small letters.
  page(2, C.mint, (s) => { s.still(X.phone(7.0, { seed: 4, screen: '#cfe6dd' }), 0.6, -3.95, -0.1, -0.03); s.still(card('$200', 2.4, 0.95, 0.7, { bg: C.snow, seed: 5 }), 0.65, -1.4, 0.12, -0.03); s.still(lens(1.7, '#fbfcf9'), -0.7, -3.6, 0.4); s.still(L('19.50', 0.66, C.deep, { seed: 6, th: 0.03 }), -0.7, -3.88, 0.47); });
  // 3: marks on the wall, like for kids.
  page(3, C.gold, (s) => { WHO.big = { ...WHO.cousin }; WHO.small = { ...WHO.brother, top: RED, collar: '#7d2417' }; s.who(cast('big', 3), -2.35, -3.3, 0.8, 0, [[-1, { lx: 0.4, ly: 0.3, mouth: 'smile', lift: 0.5 }]]); s.who(cast('small', 3), 2.35, -3.95, 0.8, 0, [[-1, { lx: -0.8, ly: 0.7, mouth: 'side', tiltB: -0.4 }]]); [[-2.35, -0.72, '20'], [2.35, -1.38, '19.50']].forEach(([x, y, t], i) => { s.still(rect(3.2, 0.12, C.deep, { th: 0.05, seed: 6 + i }), x + (i ? -0.5 : 0.5), y, 0.3); s.still(L(t, i ? 0.55 : 0.75, C.snow, { seed: 8 + i, th: 0.03 }), x, i ? -4.75 : -4.45, 0.75); }); });
  // 4: ants, and they've got one.
  const ant = (seed) => group(...[[-0.35, -0.5, 0.5], [0, -0.55, 0], [0.35, -0.5, -0.5]].map(([x, y, r], i) => at(rect(0.07, 0.5, C.night, { th: 0.03, seed: seed + i }), x, y + 0.12, -0.02, -r)), at(oval(0.42, 0.28, C.night, { th: 0.12, seed: seed + 4 }), -0.5, 0, 0), at(oval(0.24, 0.2, C.night, { th: 0.12, seed: seed + 5 }), 0.05, 0, 0), at(disc(0.26, C.night, { th: 0.12, seed: seed + 6 }), 0.48, 0.08, 0), at(rect(0.05, 0.4, C.night, { th: 0.03, seed: seed + 7 }), 0.68, 0.42, 0, -0.5), at(disc(0.05, C.snow, { th: 0.02 }), 0.56, 0.14, 0.13));
  page(4, CREAM, (s) => { s.still(rect(11, 1.3, C.pale, { th: 0.06, seed: 1 }), 0, -5.35, -0.3); s.still(buck(3, 1.45, true), 0.35, -2.55, -0.05, 0.12); [-0.85, 1.55].forEach((x, i) => s.still(ant(5 + i * 9), x, -4.3, 0.05, 0, 1.05)); s.still(ant(40), -3.2, -4.3, 0.05, 0, 0.95); });
  // 5: the apple looks great, and there's a worm.
  page(5, C.mint, (s) => { s.still(cut(shape((q) => { q.moveTo(0, 1.35); q.bezierCurveTo(1.3, 2.2, 2.75, 1.2, 2.45, -0.6); q.bezierCurveTo(2.2, -2.1, 1.1, -2.6, 0, -2.15); q.bezierCurveTo(-1.1, -2.6, -2.2, -2.1, -2.45, -0.6); q.bezierCurveTo(-2.75, 1.2, -1.3, 2.2, 0, 1.35); }), '#c0402e', { th: 0.3, seed: 2 }), -0.4, -2.95, 0); s.still(rect(0.2, 1.1, '#6f4522', { th: 0.12, seed: 3 }), -0.3, -1.15, -0.05, -0.2); s.still(oval(0.75, 0.32, C.green, { th: 0.08, seed: 4 }), 0.55, -0.85, 0.05, 0.4); s.still(oval(0.28, 0.55, '#dd8a78', { th: 0.012, seed: 5 }), -1.85, -2.35, 0.3, -0.25);
    s.still(disc(0.5, '#6d1f14', { th: 0.02, seed: 6 }), 0.75, -3.25, 0.3); [[0.8, -3.2, 0.36], [1.2, -2.95, 0.37], [1.65, -2.85, 0.38], [2.1, -2.95, 0.39], [2.5, -3.2, 0.42]].forEach(([x, y, r], i) => s.still(disc(r, i % 2 ? '#a9d08a' : '#8dbf6d', { th: 0.16, seed: 7 + i }), x, y, 0.32 + i * 0.03)); s.still(disc(0.08, C.ink, { th: 0.03 }), 2.4, -3.1, 0.62); s.still(disc(0.08, C.ink, { th: 0.03 }), 2.65, -3.1, 0.62); s.still(rect(0.26, 0.05, C.ink, { th: 0.03 }), 2.53, -3.35, 0.62); s.still(card('$10', 1.6, 0.85, 0.58, { bg: C.snow, seed: 15 }), 2.75, -4.3, 0.5, -0.1); });
  app(6);
  return done;
}
