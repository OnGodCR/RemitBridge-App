// The paper pictures behind the "total cost" carousel (D258), one second a slide. The shared props are in story463.js.
import { extra } from './story463.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X } = k, E = extra(k), { CREAM, RED, page, buck, coinOf, stall, app, done, man, line, say } = E;
  // 0: a much bigger one's behind it.
  page(0, C.green, (s) => { s.still(coinOf('$9', 2.35, 3, true), 0.95, -2.95, -0.1, 0.06); s.still(coinOf('$3', 1.1, 9), -2.15, -4.3, 0.5, -0.08); });
  // 1: the two pieces go together.
  page(1, CREAM, (s) => { const p = (T, side) => { const o = new T(), w = 3.2, h = 3.2; o.moveTo(0, h / 2); o.lineTo(side * w, h / 2); o.lineTo(side * w, -h / 2); o.lineTo(0, -h / 2); if (side < 0) { o.lineTo(0, -0.35); o.absarc(0.38, 0, 0.52, -Math.PI * 0.76, Math.PI * 0.76, false); o.lineTo(0, 0.35); } else { o.lineTo(0, -0.35); o.absarc(0.38, 0, 0.52, -Math.PI * 0.76, Math.PI * 0.76, false); o.lineTo(0, 0.35); } o.closePath(); return o; };
    s.still(group(cut(p(THREE.Shape, -1), C.green, { th: 0.16, seed: 3, wob: 0.006 }), at(say('$', 1.9, C.snow, { th: 0.06 }), -1.7, 0, 0.17)), -0.15, -3.15, 0.1, 0.02); s.still(group(cut(p(THREE.Shape, 1), RED, { th: 0.16, seed: 5, wob: 0.006 }), at(say('%', 1.5, C.snow, { th: 0.06 }), 2.05, 0, 0.17)), 0.3, -3.2, 0.0, -0.02); });
  // 2: the ticket, the bag and the seat.
  page(2, C.mint, (s) => { const pl = group(at(oval(2.6, 0.62, C.snow, { th: 0.2, seed: 2 }), 0, 0), at(poly([[-2.45, 0.1], [-3.0, 1.25], [-2.45, 1.25], [-1.65, 0.35]], C.green, { th: 0.12, seed: 3 }), 0, 0, 0.03), at(poly([[-0.5, -0.1], [0.6, -0.1], [-0.55, -1.35], [-1.1, -1.35]], C.green, { th: 0.1, seed: 4 }), 0, 0, 0.22), at(rect(0.5, 0.26, '#9fd0ba', { r: 0.1, th: 0.03, seed: 5 }), 2.0, 0.18, 0.2), ...[-1.3, -0.75, -0.2, 0.35, 0.9].map((x, i) => at(disc(0.13, '#9fd0ba', { th: 0.03, seed: 6 + i }), x, 0.2, 0.2))); s.still(pl, -0.6, -1.65, 0, 0.1, 0.95);
    s.still(group(at(line([[-0.4, 0.85], [-0.35, 1.4], [0.35, 1.4], [0.4, 0.85]], 0.15, E.BROWN, { th: 0.07 }), 0, 0), rect(2.4, 1.8, C.gold, { r: 0.22, th: 0.28, seed: 14 }), ...[-0.7, 0.7].map((x, i) => at(rect(0.2, 1.8, C.goldDk, { th: 0.05, seed: 15 + i }), x, 0, 0.28))), -2.2, -4.6, 0.2); s.still(group(rect(1.5, 2.5, C.green, { r: 0.35, th: 0.2, seed: 18 }), at(rect(1.1, 0.6, C.snow, { r: 0.2, th: 0.06, seed: 19 }), 0, 0.85, 0.2), at(rect(1.9, 0.7, C.mid, { r: 0.22, th: 0.4, seed: 20 }), 0, -1.15, 0.05), ...[-1, 1].map((d) => at(rect(0.28, 1.1, C.deep, { r: 0.1, th: 0.45, seed: 22 + d }), d * 0.95, -0.7, 0.05))), 2.0, -4.0, 0.2); s.still(buck(30, 0.5, true), -1.05, -3.75, 0.6); s.still(buck(31, 0.5, true), 3.35, -2.95, 0.6); });
  // 3: three here and six there.
  page(3, C.gold, (s) => { const dish = (x, n) => { s.still(oval(1.95, 1.75, C.snow, { th: 0.16, seed: n }), x, -3.5, -0.1); s.still(oval(1.6, 1.42, '#e3ebe6', { th: 0.03, seed: n + 1 }), x, -3.48, 0.07); }; dish(-2.2, 3); dish(2.2, 7); [[-0.55, -0.4], [0.55, -0.4], [0, 0.5]].forEach(([x, y], i) => s.still(coinOf('$1', 0.48, 10 + i, true), -2.2 + x, -3.5 + y, 0.14 + 0.02 * i)); [[-0.9, 0.42], [0, 0.62], [0.9, 0.42], [-0.9, -0.5], [0, -0.42], [0.9, -0.5]].forEach(([x, y], i) => s.still(coinOf('$1', 0.46, 20 + i, true), 2.2 + x, -3.5 + y, 0.14 + 0.02 * i)); });
  // 4: the store keeps one.
  page(4, CREAM, (s) => { s.still(stall(RED, 5), 2.1, -3.2, -0.35, 0, 0.84); man(s, 4, 'clerk', 2.1, -3.95, 0.68, -0.1, { lx: -0.7, ly: -0.3, mouth: 'flat', lift: 0.3 }, {}); s.still(coinOf('$2', 0.6, 9, true), 2.55, -4.65, 1.0); man(s, 4, 'mama', -2.35, -4.25, 0.92, 0.6, { lx: 0.9, ly: 0, mouth: 'side', tiltB: 0.5, lift: 0.7 }, { l: [-3.4, -6.2], r: [-0.3, -4.75] }); s.still(buck(12, 0.5), -0.05, -4.2, 0.7); });
  // 5: seven beats nine.
  page(5, C.mint, (s) => { s.still(rect(3.3, 2.4, C.green, { th: 0.4, seed: 2 }), -1.9, -4.9, -0.2); s.still(rect(3.3, 1.3, E.TAN, { th: 0.4, seed: 3 }), 1.9, -5.45, -0.2); s.still(coinOf('$7', 1.15, 5), -1.9, -2.55, 0.1, 0.05); s.still(coinOf('$9', 1.15, 9, true), 1.9, -3.65, 0.1, -0.05); s.still(say('1', 1.1, C.snow, { th: 0.05 }), -1.9, -4.75, 0.22); s.still(say('2', 0.55, C.snow, { th: 0.05 }), 1.9, -5.26, 0.22); });
  app(6);
  return done;
}
