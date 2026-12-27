// The paper pictures behind the "bank deposit or cash pickup" carousel (D258), one second a slide. The shared props are in story303.js and story443.js.
import { kit } from './story303.js';
import { props } from './story443.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, oval, poly, group, at, X, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, app, done } = kit(k), P = props(k);
  // 0: she's between a bank and a store.
  page(0, C.green, (s) => { s.still(bank(2), -2.75, -3.55, -0.2, 0.01, 0.8); s.still(stall(C.gold, 4), 2.75, -3.6, -0.2, -0.01, 0.62); s.still(rect(3.8, 3, C.deep, { th: 0.2, seed: 9 }), 2.75, -6.6, 0.38); s.who('clerk', 2.75, -4.1, 0.46, -0.1, [[-1, { mouth: 'smile', lx: -0.6 }]]); s.who('mama', 0, -4.35, 0.92, 0.6, [[-1, { ls: 8, le: 6, rs: 8, re: 6, lx: 0.9, ly: 0.4, mouth: 'side', lift: 0.6, tiltB: 0.3 }]]); });
  // 1: in her chair, and the money's on her phone.
  page(1, CREAM, (s) => { s.still(rect(5.0, 4.6, C.green, { r: 1.2, th: 0.2, seed: 2 }), -0.2, -3.6, -0.35); s.who('mama', -0.2, -3.9, 0.92, 0.75, [[-1, { ls: 10, le: 8, rs: 32, re: 122, lx: 0.9, ly: -0.1, mouth: 'smile', lift: 0.4 }]], undefined, inHand(1, phoneBack(), -0.12, 0, 0.35)); [-1, 1].forEach((d) => s.still(rect(1.2, 2.3, C.mid, { r: 0.5, th: 0.3, seed: 4 + d }), -0.2 + d * 2.5, -5.1, 0.35)); s.still(buck(3, 0.5), 3.05, -1.35, 0.6, 0.1); s.still(buck(4, 0.34), 3.75, -2.2, 0.6, -0.1); });
  // 2: at the market with cash.
  page(2, C.mint, (s) => { s.still(stall(C.green, 6), 1.75, -3.25, -0.2, 0, 0.86); [[0.1, RED], [0.75, RED], [1.4, '#e08a2e'], [2.05, '#e08a2e'], [2.7, C.mid], [3.35, C.mid]].forEach(([x, c], i) => s.still(P.fruit(0.36, c, 4 + i), x, -4.0 + 0.04 * (i % 2), 0.55)); s.who('mama', -2.35, -4.2, 0.88, 0.9, [[-1, { ls: 10, le: 8, rs: 60, re: 60, lx: 0.9, ly: 0.1, mouth: 'smile', lift: 0.4 }]], undefined, inHand(1, P.cash(1.7, 4), 0.1, 0.05, 0.25)); });
  // 3: the same app, and one way gets her more.
  page(3, CREAM, (s) => { s.still(X.phone(9.6, { seed: 4, screen: '#dcebe4' }), 0, -5.4, 0, 0.02); [[-2.0, 5], [-4.1, 4]].forEach(([y, n], j) => { s.still(rect(6.9, 1.85, C.snow, { r: 0.3, th: 0.09, seed: 6 + j }), 0, y, 0.35, 0.01 - 0.03 * j); if (j) s.still(P.cash(1.6, 5), -2.35, y, 0.5, -0.04); else s.still(bank(3), -2.35, y - 0.12, 0.46, 0.01, 0.35); for (let i = 0; i < n; i++) s.still(buck(i + j * 5, 0.42), -0.85 + i * 0.88, y, 0.5, 0.1 * (i % 3 - 1)); }); });
  // 4: Monday the 15th.
  page(4, C.gold, (s) => { const g = group(rect(5.0, 4.9, '#dfe5dd', { th: 0.05, seed: 2 }), at(rect(4.9, 4.85, C.snow, { th: 0.05, seed: 3 }), 0.06, 0.1, 0.06, 0.012), at(rect(4.9, 1.05, C.green, { th: 0.04, seed: 4 }), 0.03, 2.0, 0.12)); [-1.4, 1.4].forEach((x, i) => g.add(at(rect(0.2, 0.85, C.night, { r: 0.08, th: 0.14, seed: 5 + i }), x, 2.5, 0.15))); g.add(at(P.say('MON', 0.62, C.snow), 0, 1.92, 0.16), at(P.say('15', 2.5, C.deep, { th: 0.08 }), 0, -0.45, 0.11)); s.still(g, -0.35, -3.05, 0, -0.03, 0.96);
    const o = P.shape((q) => { q.moveTo(-0.62, 0); q.lineTo(-0.62, 0.55); q.bezierCurveTo(-0.62, 1.5, 0.62, 1.5, 0.62, 0.55); q.lineTo(0.62, 0); q.lineTo(0.36, 0); q.lineTo(0.36, 0.55); q.bezierCurveTo(0.36, 1.1, -0.36, 1.1, -0.36, 0.55); q.lineTo(-0.36, 0); }); s.still(group(at(k.cut(o, '#9aa9a3', { th: 0.14, seed: 6 }), 0, 0.7, -0.02), rect(1.9, 1.6, RED, { r: 0.2, th: 0.25, seed: 7 }), at(disc(0.2, C.night, { th: 0.02 }), 0, 0.12, 0.25), at(rect(0.14, 0.45, C.night, { th: 0.02, seed: 8 }), 0, -0.12, 0.25)), 2.55, -4.5, 0.6, 0.08); });
  // 5: calling her.
  page(5, CREAM, (s) => { s.who('sender', -1.2, -4.15, 1.08, 0.1, [[-1, { ...EAR, ls: 12, le: 10, lx: 0.7, ly: 0.5, mouth: 'grin', lift: 0.5 }]], undefined, inHand(1, phoneBack(), 0.1)); s.still(P.heart(0.95), 2.95, -1.35, 0.4, -0.12); s.still(P.heart(0.5, '#cf7a68'), 2.15, -2.6, 0.4, 0.15); s.still(P.heart(0.34), 3.6, -3.0, 0.4, -0.1); });
  app(6);
  return done;
}
