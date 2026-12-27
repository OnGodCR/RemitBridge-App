// The paper pictures behind the "before you help a parent set it up" carousel (D258), one second a slide. The shared props are in story303.js and story443.js.
import { kit } from './story303.js';
import { props } from './story443.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, oval, poly, cut, group, at, X, WHO, inHand, phoneBack } = k, { CREAM, RED, page, buck, app, done } = kit(k), P = props(k), MOM = { hair: '#aab3ae', top: RED, bun: true, glasses: true };
  WHO.kid = { skin: '#bd8860', style: 'long', top: C.gold, seed: 13, earrings: true };
  // 0: showing her on her phone.
  page(0, C.green, (s) => { s.who('mama', 1.55, -4.05, 0.98, 0.1, [[-1, { ls: 22, le: -30, rs: 8, re: 6, lx: -0.8, ly: -0.8, mouth: 'side', lift: 0.5, tiltB: 0.4 }]]); s.who('kid', -1.95, -4.15, 0.95, 0.3, [[-1, { ls: 8, le: 6, rs: 30, re: 40, lx: 0.8, ly: -0.6, mouth: 'smile', lift: 0.5 }]]); s.still(phoneBack(), 0.35, -4.75, 0.95, -0.12, 1.1); });
  // 1: the same face on the phone and on the ID.
  page(1, CREAM, (s) => { s.still(X.phone(7.0, { seed: 4, screen: '#cfe6dd' }), -1.95, -3.9, 0, 0.03); s.still(P.bust(MOM), -1.98, -2.55, 0.25, 0.03, 1.0); s.still(group(disc(0.48, C.green, { th: 0.08, seed: 5 }), at(P.check(0.27, C.snow), 0, -0.03, 0.08)), -0.75, -3.9, 0.3); s.still(P.idCard(4.0, { glasses: true }), 1.95, -4.05, 0.55, -0.06); });
  // 2: big letters.
  page(2, C.mint, (s) => { s.still(X.phone(9.0, { seed: 4 }), 0, -5.0, 0, -0.02); s.still(P.say('Aa', 2.0, C.green, { th: 0.1 }), 0.02, -2.75, 0.22, -0.02); s.still(X.specs(0.85, C.night, { seed: 3 }), 0.15, -4.65, 0.6, 0.08); });
  // 3: her finger on the button.
  page(3, CREAM, (s) => { s.still(X.phone(8.4, { seed: 4, screen: '#dcebe4' }), -0.4, -4.75, 0, 0.02); s.still(P.say('$10', 1.05, C.deep, { th: 0.06 }), -0.42, -2.0, 0.22, 0.02); s.still(rect(3.0, 1.15, C.green, { r: 0.4, th: 0.2, seed: 5 }), -0.42, -3.65, 0.2, 0.02); s.still(X.plane(), -0.75, -3.65, 0.45, 0.2, 0.42); s.still(P.finger(1.15, '#ad7a50'), 0.6, -3.55, 0.7, 0.5); });
  // 4: everybody she sends to.
  page(4, C.gold, (s) => { [[{ skin: '#bd8860', long: true, top: C.mid, seed: 20 }, 0.05], [{ skin: '#9c6a45', hair: '#6d7773', top: C.deep, seed: 30 }, -0.03], [{ skin: '#c39469', hair: '#4a3427', top: RED, seed: 40 }, 0.02]].forEach(([o, r], i) => { const g = group(rect(6.4, 1.5, C.snow, { r: 0.22, th: 0.1, seed: 3 + i }), at(disc(0.62, '#cfe6dd', { th: 0.03, seed: 6 + i }), -2.35, 0, 0.1), at(P.bust(o), -2.35, 0.08, 0.14, 0, 0.46), at(rect(2.3 - 0.4 * (i % 2), 0.24, C.pale, { r: 0.1, th: 0.03, seed: 9 + i }), -0.2 - 0.2 * (i % 2), 0, 0.1), at(group(disc(0.46, C.green, { th: 0.06, seed: 12 + i }), at(P.check(0.25, C.snow, 5 + i), 0, -0.03, 0.06)), 2.35, 0, 0.1)); s.still(g, 0.1 * (i % 2 ? 1 : -1), -1.35 - i * 1.72, 0.1 * i, r); }); });
  // 5: somebody's fishing for the code.
  page(5, CREAM, (s) => { s.still(P.line([[1.0, 0.05, 0.05], [1.0, -1.1, 0.05]], 0.05, C.night, { th: 0.03 }), 0, 0, 0.6); s.still(P.line([[5.3, -1.5, 0.26], [3.2, -0.55, 0.18], [0.95, 0.1, 0.08]], 0.2, P.BROWN, { th: 0.1 }), 0, 0, 0.62); s.still(group(P.line([[0, 0.9, 0.2], [0, -0.7, 0.24], [-0.55, -1.35, 0.26], [-1.2, -0.85, 0.22], [-1.15, -0.3, 0.12]], 0.2, '#7e8c86', { th: 0.14 }), at(poly([[-0.42, -0.18], [0.12, -0.3], [-0.14, 0.42]], '#7e8c86', { th: 0.14, seed: 4 }), -1.13, -0.3, 0), at(P.ring(0.24, 0.1, '#7e8c86', { th: 0.12 }), 0, 1.05)), 1.0, -2.2, 0.55);
    s.still(X.phone(6.6, { seed: 5, screen: '#cfe6dd' }), -0.35, -5.35, -0.1, 0.05); const g = group(rect(3.9, 1.45, C.snow, { r: 0.25, th: 0.1, seed: 6 })); ['4', '8', '2', '1'].forEach((d, i) => g.add(at(P.say(d, 0.85, RED), -1.32 + i * 0.88, 0, 0.1))); s.still(g, -0.35, -3.75, 0.35, -0.07); });
  app(6);
  return done;
}
