// The paper pictures behind the "what's a payout" carousel (D258), one second a slide. The shared props are in story463.js.
import { extra } from './story463.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, TAU, rect, disc, oval, poly, group, at, X } = k, E = extra(k), { CREAM, RED, page, buck, coinOf, bank, stall, app, done, man, line, say, mail, front, heart, hill } = E;
  // 0: the phone's asking and he has no idea.
  page(0, C.green, (s) => { s.still(X.phone(6.4, { seed: 4, screen: C.mint }), 2.15, -4.2, -0.1, -0.06); s.still(say('?', 2.3, C.gold, { th: 0.12 }), 2.2, -2.75, 0.15, -0.06); s.still(rect(2.1, 0.62, C.green, { r: 0.28, th: 0.06, seed: 6 }), 2.1, -4.6, 0.12, -0.06); s.still(rect(1.0, 0.12, C.snow, { r: 0.05, th: 0.03, seed: 7 }), 2.1, -4.6, 0.2, -0.06);
    man(s, 0, 'sender', -1.95, -4.15, 0.98, 0.3, { lx: 0.95, ly: 0.35, mouth: 'side', tiltB: 0.6, lift: 0.9, tilt: 6 }, { l: [-1.15, -3.55], r: [-0.7, -6.3], lin: false }); });
  // 1: an envelope floats down into her hands.
  page(1, CREAM, (s) => { s.still(E.dash([[4.2, -0.9], [3.0, -1.7], [2.2, -1.2], [1.6, -2.0], [1.9, -3.0]], C.mid, 11, 0.1, 0.28), 0, 0, -0.1); man(s, 1, 'mama', -1.3, -4.1, 0.98, 0.1, { lx: 0.95, ly: 0, mouth: 'grin', lift: 0.8, tilt: -4 }, { l: [-2.2, -6.2], r: [1.45, -4.9] }); const m = group(mail(2.2, 5, C.snow, C.mid), at(heart(0.26), 0, -0.12, 0.1)); s.still(m, 2.05, -4.15, 0.25, 0.14); });
  // 2: the same pizza, to the door or from the shop.
  page(2, C.gold, (s) => { s.still(front(C.snow, C.green, 3), -2.75, -1.75, -0.3, -0.02, 0.8); s.still(stall(RED, 8), 2.65, -1.85, -0.3, 0.02, 0.54); s.still(rect(5.2, 3.6, '#e7d3a6', { r: 0.12, th: 0.3, seed: 12 }), 0, -4.5, 0.4, 0.02); s.still(rect(4.9, 3.3, '#f2e4c2', { r: 0.1, th: 0.04, seed: 13 }), 0, -4.5, 0.72, 0.02);
    const z = group(disc(1.5, '#c98a3c', { th: 0.12, seed: 14 }), at(disc(1.3, '#f0c04e', { th: 0.05, seed: 15 }), 0, 0, 0.12)); [[-0.6, 0.55], [0.45, 0.75], [0.8, -0.1], [-0.05, -0.1], [-0.8, -0.35], [0.25, -0.85]].forEach(([x, y], i) => z.add(at(disc(0.24, RED, { th: 0.05, seed: 16 + i }), x, y, 0.18))); [[-0.15, 0.4], [0.55, 0.3], [-0.45, -0.75], [0.65, -0.6]].forEach(([x, y], i) => z.add(at(oval(0.16, 0.08, C.green, { th: 0.04, seed: 26 + i }), x, y, 0.18, i))); for (let i = 0; i < 4; i++) z.add(at(rect(2.7, 0.04, '#c98a3c', { th: 0.015, seed: 32 + i, wob: 0.004 }), 0, 0, 0.17, i * TAU / 8)); s.still(z, 0, -4.3, 0.8); });
  // 3: bank, phone or store, all on their own stand.
  page(3, C.mint, (s) => { [[-3.0, 1.7, C.green], [0, 2.3, C.gold], [3.0, 1.7, RED]].forEach(([x, h, c], i) => { s.still(rect(2.6, h, c, { th: 0.3, seed: 3 + i }), x, -5.75 + h / 2, 0); s.still(rect(2.85, 0.28, ['#1d5a45', C.goldDk, '#7d2417'][i], { th: 0.4, seed: 7 + i }), x, -5.75 + h, 0); }); s.still(bank(11), -3.0, -2.95, 0.1, 0, 0.5); s.still(X.phone(2.7, { seed: 20, screen: '#dcebe4' }), 0, -1.95, 0.2); s.still(buck(21, 0.42), 0, -1.95, 0.42); s.still(stall(RED, 24), 3.0, -2.7, 0.1, 0, 0.4); });
  // 4: free at the bank, four dollars at the store.
  page(4, CREAM, (s) => { s.still(rect(11, 1.4, C.pale, { th: 0.2, seed: 2 }), 0, -6.0, -0.3); s.still(bank(5), -2.25, -3.65, -0.1, 0, 0.78); s.still(stall(RED, 9), 2.3, -3.55, -0.1, 0, 0.66); man(s, 4, 'clerk', 2.3, -4.0, 0.44, 0.1, { lx: -0.2, ly: 0, mouth: 'smile' }, {}); s.still(coinOf('$0', 0.82, 14), -2.25, -4.55, 0.7, 0.08); s.still(coinOf('$4', 0.82, 24, true), 2.3, -4.75, 0.95, -0.08); });
  // 5: she's got a very long walk.
  page(5, C.gold, (s) => { s.still(hill('#e7b75c', 2, 0.35, 0.6), 0, -2.4, -0.35); s.still(hill(C.mid, 5, 0.3, 0.7), 0, -3.1, -0.2); s.still(E.road([[0.2, -6.2, 1.7], [0.7, -5.1, 1.3], [2.6, -4.6, 0.85], [2.9, -4.05, 0.62], [1.2, -3.7, 0.45], [0.9, -3.3, 0.34], [2.0, -3.05, 0.26], [2.75, -2.75, 0.2]]), 0, 0, 0.0); s.still(stall(RED, 9), 2.75, -2.2, 0.1, 0, 0.24); s.still(X.sun(0.55), -3.0, -1.0, -0.4);
    man(s, 5, 'mama', -2.2, -4.75, 0.72, 0.4, { lx: 0.9, ly: 0.6, mouth: 'sad', tiltB: -0.6, lift: 0.6, tilt: 3 }, {}); s.still(X.pine ? X.pine(1.7, C.green, 8) : group(), 3.85, -4.6, 0.3); });
  app(6);
  return done;
}
