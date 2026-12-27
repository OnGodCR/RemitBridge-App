// The paper pictures behind the "read a transfer receipt" carousel, one second a slide. The shared props are in story303.js and story422.js.
// Each part of the receipt is its own thing. There's no printed receipt anywhere, because Angad says those look like AI.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, poly, group, at, X, L, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, app, done } = kit(k), { cast, grip, coinOf, card, scrap, mail } = more(k);
  // 0: five cards coming out of one envelope.
  page(0, C.green, (s) => { const cs = [C.gold, C.snow, C.pale, C.snow, C.gold]; for (let i = 0; i < 5; i++) { const a = (2 - i) * 0.27, c = group(at(rect(1.55, 3.6, cs[i], { r: 0.12, th: 0.08, seed: 3 + i }), 0, 3.0, 0), at(L(String(i + 1), 1.05, C.deep, { seed: 12 + i, th: 0.04 }), 0, 3.55, 0.09)); s.still(c, 0, -5.4, 0.02 + i * 0.1, a); } s.still(rect(5.6, 2.6, '#fbfcf9', { th: 0.1, seed: 20 }), 0, -4.75, 0.7, 0.01); s.still(poly([[-2.8, 1.25], [0, -0.35], [2.8, 1.25], [2.8, 1.15], [0, -0.5], [-2.8, 1.15]], '#cfe6dd', { th: 0.02, seed: 21 }), 0, -4.75, 0.81, 0.01); });
  // 1: the register.
  page(1, CREAM, (s) => { s.still(rect(0.4, 1.3, C.night, { th: 0.15, seed: 2 }), 0.95, -1.35, -0.1); s.still(card('$5', 2.7, 1.1, 0.8, { bg: C.night, c: '#f3cd7f', seed: 3, th: 0.2 }), 0.95, -0.75, 0.05); s.still(poly([[-2.1, 1.0], [2.1, 1.0], [2.7, -0.9], [-2.7, -0.9]], C.mid, { th: 0.35, seed: 4 }), 0, -2.5, 0); for (let i = 0; i < 12; i++) s.still(rect(0.46, 0.36, i % 4 === 3 ? C.gold : C.snow, { r: 0.07, th: 0.1, seed: 5 + i }), -1.5 + (i % 4) * 0.62, -1.95 - Math.floor(i / 4) * 0.5, 0.36); s.still(rect(1.15, 1.3, C.deep, { th: 0.05, seed: 18 }), 1.45, -2.45, 0.36);
    s.still(rect(6.0, 0.95, C.green, { th: 0.5, seed: 19 }), 0, -3.85, 0); for (let i = 0; i < 5; i++) s.still(buck(21 + i, 0.5, i === 2), -2.2 + i * 1.1, -4.0, 0.5, 0.1 * (i - 2)); s.still(rect(6.6, 1.15, C.deep, { th: 0.5, seed: 20 }), 0, -4.8, 0.6); s.still(rect(1.2, 0.22, C.gold, { r: 0.1, th: 0.12, seed: 28 }), 0, -4.85, 1.1); });
  // 2: dollars go in and rupees come out.
  const swap = (c, seed) => { const o = [], n = 14, A = (i) => 2.6 - i / n * 1.95; for (let i = 0; i <= n; i++) o.push([Math.cos(A(i)) * 1.55, Math.sin(A(i)) * 1.0]); for (let i = n; i >= 0; i--) o.push([Math.cos(A(i)) * 1.25, Math.sin(A(i)) * 0.7]); return group(poly(o, c, { th: 0.08, seed, wob: 0.01 }), at(poly([[-0.45, 0.2], [0.45, 0.2], [0, -0.5]], c, { th: 0.08, seed: seed + 1 }), 1.18, 0.42, 0, 0.45)); };
  page(2, C.mint, (s) => { s.still(coinOf('$', 1.4, 1), -2.3, -2.85, 0.1, -0.06); s.still(coinOf('₹', 1.4, 2), 2.3, -2.85, 0.1, 0.06); s.still(swap(C.green, 5), 0, -1.45, 0.2); s.still(swap(C.mid, 8), 0, -4.25, 0.2, Math.PI); });
  // 3: he's reading it to her over the phone.
  page(3, C.gold, (s) => { s.who(cast('sender', 3, { top: C.green, collar: C.deep }), 1.15, -3.95, 0.96, 0.1, [[-1, { ...EAR, ls: 15, le: 115, lx: -0.85, ly: -0.4, mouth: 'grin', lift: 0.6 }]], undefined, (m) => { inHand(1, phoneBack(), 0.1)(m); grip(m, 0, scrap('3,800', 2.9, 1.8, 0.8, { seed: 5 }), 15, 115, 0.05, -0.3, 0.85); }); });
  // 4: the date it should be there.
  page(4, CREAM, (s) => { const g = group(rect(4.8, 4.7, C.snow, { th: 0.12, seed: 2 }), at(rect(4.8, 1.0, RED, { th: 0.06, seed: 3 }), 0, 1.86, 0.12), at(L('14', 2.1, C.ink, { seed: 4, th: 0.05 }), 0, -1.45, 0.13)); for (let i = 0; i < 5; i++) g.add(at(rect(0.16, 0.7, C.night, { r: 0.07, th: 0.12, seed: 6 + i }), -1.8 + i * 0.9, 2.35, 0.16)); s.still(g, -0.55, -3.0, 0, 0.03); s.still(mail(2.3, 14, C.gold, '#f3cd7f'), 2.4, -4.55, 0.5, -0.12); });
  // 5: a shoebox for all of them.
  page(5, C.mint, (s) => { s.still(mail(2.6, 3, C.gold, '#f3cd7f'), -1.45, -2.0, 0, 0.16); s.still(scrap('48213...', 2.6, 2.4, 0.6, { seed: 4 }), 0.35, -1.85, 0.08, -0.05); s.still(mail(2.4, 6), 1.75, -2.35, 0.14, -0.2); s.still(rect(5.9, 2.9, C.green, { th: 0.6, seed: 8 }), 0, -4.05, 0.2); s.still(rect(6.1, 0.35, C.deep, { th: 0.65, seed: 9 }), 0, -2.75, 0.18); s.still(rect(2.3, 1.15, C.snow, { th: 0.03, seed: 10 }), 0, -4.1, 0.81); s.still(L('180', 0.72, C.ink, { seed: 11, th: 0.02 }), 0, -4.36, 0.85); });
  app(6);
  return done;
}
