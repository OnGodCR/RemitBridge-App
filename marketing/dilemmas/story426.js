// The paper pictures behind the "mid-market rate" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, oval, poly, group, at, X, L } = k, { CREAM, RED, page, buck, stall, remmy, app, done } = kit(k), { cast, lens } = more(k);
  // 0: 20 on one phone, 19 on the other.
  page(0, C.green, (s) => { [[-2.05, '20', '#cfe6dd', C.green], [2.05, '19', '#f3dcd3', RED]].forEach(([x, t, bg, c], i) => { s.still(X.phone(6.4, { seed: 4 + i, screen: bg }), x, -3.75, 0, i ? -0.03 : 0.03); s.still(L(t, 1.35, c, { seed: 6 + i, th: 0.08 }), x, -3.75, 0.25); }); s.still(group(rect(2.2, 0.66, C.snow, { r: 0.32, th: 0.06, seed: 9 }), at(rect(0.08, 0.3, C.deep, { th: 0.03 }), -0.6, -0.12, 0.07, 0.8), at(disc(0.18, C.deep, { th: 0.03 }), -0.75, 0.04, 0.07), at(disc(0.1, C.snow, { th: 0.02 }), -0.75, 0.04, 0.1)), -2.0, -1.9, 0.22, 0.03); s.still(rect(2.2, 0.66, RED, { r: 0.1, th: 0.06, seed: 10 }), 2.0, -1.9, 0.22, -0.03); });
  // 1: the flag's right in the middle of the rope.
  page(1, CREAM, (s) => { s.still(rect(11, 1.0, C.pale, { th: 0.06, seed: 2 }), 0, -5.4, 1.2); s.who(cast('uncle', 1), -2.95, -3.0, 0.74, 0, [[-1, { ls: -28, le: -48, rs: 40, re: 42, lx: 0.8, mouth: 'flat', tiltB: -0.6 }]]); s.who(cast('clerk', 1), 2.95, -3.0, 0.74, 0, [[-1, { ls: 40, le: 42, rs: -28, re: -48, lx: -0.8, mouth: 'flat', tiltB: -0.6 }]]); s.still(rect(6.6, 0.2, C.goldDk, { th: 0.16, seed: 5 }), 0, -4.6, 0.75); s.still(poly([[0, 0], [1.25, -0.5], [0, -1.0]], RED, { th: 0.06, seed: 6 }), 0, -2.25, 0.9); s.still(rect(0.14, 2.6, C.deep, { th: 0.12, seed: 7 }), 0, -3.45, 0.85); });
  // 2: a fruit stand.
  const mango = (i) => group(at(oval(0.42, 0.56, [C.gold, '#efb84c', '#e8a53a'][i % 3], { th: 0.2, seed: i + 1 }), 0, 0, 0, -0.45), at(oval(0.2, 0.3, '#d9743a', { th: 0.012, seed: i + 50 }), -0.12, -0.14, 0.2, -0.45), at(rect(0.06, 0.2, '#6f4522', { th: 0.05 }), 0.27, 0.56, 0.05, -0.4), at(oval(0.24, 0.1, C.green, { th: 0.03, seed: i + 30 }), 0.46, 0.62, 0.1, 0.3));
  page(2, C.mint, (s) => { s.still(stall(C.green, 4), 0, -3.0, -0.2, 0, 0.98); s.who(cast('mom', 2), 0, -3.4, 0.6, 0.1, [[-1, { ls: 12, le: 8, rs: 12, re: 8, lx: 0.4, ly: -0.1, mouth: 'smile', lift: 0.5 }]]); for (let i = 0; i < 7; i++) { const r = 0, x = r ? -2.0 + (i - 7) * 0.8 : -2.4 + i * 0.8; s.still(mango(i), x, -3.72, 1.0 + 0.02 * i, 0.2 * (i % 3 - 1), 0.92); } s.still(L('$1.20', 0.6, C.snow, { seed: 9, th: 0.04 }), 0, -5.02, 1.15); });
  // 3: twenty pesos, and one of them isn't hers.
  page(3, CREAM, (s) => { for (let i = 0; i < 20; i++) { const on = i === 14; s.still(buck(i, 0.52, on), -3.05 + (i % 5) * 1.35 + (on ? 0.75 : 0), -0.75 - Math.floor(i / 5) * 1.25 + (on ? 0.1 : 0), on ? 0.5 : 0, 0.15 * (i % 3 - 1) + (on ? 0.3 : 0)); } });
  // 4: under the rug.
  page(4, C.gold, (s) => { s.still(rect(11, 4.6, '#8a5a2c', { th: 0.05, seed: 2 }), 0, -3.9, -0.4); for (const y of [-2.6, -3.5, -4.5]) s.still(rect(11, 0.05, '#6f4522', { th: 0.01, seed: 3 }), 0, y, -0.34); [[1.15, -2.55, 0.5], [2.05, -2.15, 0.52], [1.95, -3.1, 0.5], [2.95, -2.8, 0.5]].forEach(([x, y, r], i) => s.still(buck(4 + i, r, true), x, y, -0.15 + i * 0.05, 0.2 * i));
    const rug = group(poly([[-3.3, 1.6], [0.6, 1.6], [2.0, 0.25], [3.4, -1.3], [3.4, -1.75], [-3.3, -1.75]], C.green, { th: 0.1, seed: 9 }), at(poly([[-3.0, 1.3], [0.5, 1.3], [2.95, -1.4], [-3.0, -1.4]], C.pale, { th: 0.02, seed: 10 }), 0, 0, 0.1), at(poly([[-2.75, 1.05], [0.35, 1.05], [2.3, -1.15], [-2.75, -1.15]], C.deep, { th: 0.02, seed: 11 }), 0, 0, 0.13)); [-1.85, -0.45].forEach((x, i) => rug.add(at(poly([[0, 0.7], [0.55, 0], [0, -0.7], [-0.55, 0]], C.gold, { th: 0.02, seed: 12 + i }), x, -0.05, 0.16))); rug.add(at(poly([[0.6, 1.6], [3.4, -1.3], [1.2, -0.9], [0.35, 0.2]], C.mid, { th: 0.1, seed: 30 }), 0, 0, 0.35)); s.still(rug, -0.3, -3.2, 0.1, 0.02); });
  // 5: Remmy looks it up.
  page(5, C.mint, (s) => { remmy(s, 2.2, -3.75, 1.45, { lx: -0.9, ly: 0.35 }, -0.3); s.still(lens(1.7, '#eef7f3'), -1.35, -2.0, 0.3, -1.57); s.still(buck(3, 1.05), -1.35, -2.0, 0.42, 0.05); });
  app(6);
  return done;
}
