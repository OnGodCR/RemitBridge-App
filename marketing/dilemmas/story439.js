// The paper pictures behind the "what to have ready" carousel, one second a slide. The shared props are in story303.js and story422.js.
import { kit } from './story303.js';
import { more } from './story422.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, L, WHO, inHand, phoneBack, EAR } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k), { cast, grip, coinOf, card, price, scrap, id, lens, finger, mail, parcel, shape, PINK } = more(k);
  // 0: everything on the desk.
  page(0, C.green, (s) => { s.still(X.phone(3.9, { seed: 3, screen: '#cfe6dd' }), -2.5, -2.95, 0, 0.1); s.still(id(3.5, { skin: '#ad7a50', hair: C.ink, top: C.green, bun: false, seed: 5 }), 0.95, -1.75, 0.05, -0.06); s.still(scrap('Maria', 2.7, 1.35, 0.7, { ring: null, seed: 8 }), 0.35, -4.1, 0.1, 0.06); s.still(group(rect(0.3, 2.3, C.gold, { th: 0.2, seed: 12 }), at(poly([[-0.15, 0], [0.15, 0], [0, 0.5]], '#f3dcb0', { th: 0.2, seed: 13 }), 0, 1.15, 0), at(poly([[-0.06, 0], [0.06, 0], [0, 0.18]], C.ink, { th: 0.22 }), 0, 1.47, 0), at(rect(0.3, 0.3, PINK, { th: 0.2, seed: 14 }), 0, -1.25, 0)), 2.95, -4.1, 0.15, -0.35); });
  // 1: a passport.
  page(1, CREAM, (s) => { s.still(rect(3.7, 4.7, C.snow, { r: 0.12, th: 0.1, seed: 2 }), 0.12, -2.98, -0.08, 0.03); s.still(rect(3.7, 4.7, C.deep, { r: 0.18, th: 0.12, seed: 3 }), 0, -2.9, 0.05, 0.03); s.still(disc(1.0, C.gold, { th: 0.04, seed: 4 }), 0.0, -2.4, 0.18); s.still(disc(0.84, C.deep, { th: 0.03, seed: 5 }), 0.0, -2.4, 0.22); [[0, 0.68], [0.36, 0.68]].forEach(([, r]) => s.still(oval(0.3, r, C.gold, { th: 0.02, seed: 6 }), 0, -2.4, 0.25)); s.still(oval(0.2, 0.56, C.deep, { th: 0.02, seed: 7 }), 0, -2.4, 0.275); s.still(rect(1.5, 0.07, C.gold, { th: 0.02, seed: 8 }), 0, -2.4, 0.3); s.still(rect(1.9, 0.24, C.gold, { th: 0.03, seed: 9 }), 0.05, -4.2, 0.18, 0.03); });
  // 2: one wrong letter.
  page(2, C.mint, (s) => { [...'MARYA'].forEach((ch, i) => { const on = i === 3; s.still(group(rect(1.3, 1.6, on ? RED : [C.gold, C.snow, C.gold, C.snow, C.gold][i], { r: 0.1, th: 0.25, seed: 3 + i }), at(L(ch, 1.0, on ? C.snow : C.ink, { seed: 12 + i, th: 0.04 }), 0, -0.36, 0.26)), -2.9 + i * 1.45, on ? -3.55 : -2.3 - 0.05 * (i % 2), on ? 0.2 : 0, on ? -0.22 : 0.05 * (i % 2 ? 1 : -1)); }); s.still(group(rect(1.2, 1.5, C.green, { r: 0.1, th: 0.25, seed: 30 }), at(L('I', 1.0, C.snow, { seed: 31, th: 0.04 }), 0, -0.36, 0.26)), 3.05, -4.45, 0.1, 0.2); });
  // 3: a key for that bank.
  page(3, C.gold, (s) => { s.still(bank(4), -0.95, -2.75, 0, 0, 0.98); const o = new THREE.Shape(); o.absarc(0, 0, 0.62, 0, TAU); const h = new THREE.Path(); h.absarc(0, 0, 0.3, 0, TAU, true); o.holes.push(h); s.still(group(cut(o, C.snow, { th: 0.18, seed: 5, wob: 0.01 }), at(rect(0.3, 2.0, C.snow, { th: 0.18, seed: 6 }), 0, -1.5, 0), at(rect(0.5, 0.26, C.snow, { th: 0.18, seed: 7 }), 0.32, -1.85, 0), at(rect(0.4, 0.26, C.snow, { th: 0.18, seed: 8 }), 0.28, -2.3, 0)), 2.75, -2.5, 0.4, -0.25); });
  // 4: a wallet.
  page(4, CREAM, (s) => { s.still(rect(3.2, 2.0, C.pale, { r: 0.05, th: 0.05, seed: 2 }), -0.7, -2.0, -0.15, 0.06); s.still(group(rect(3.0, 1.9, C.gold, { r: 0.18, th: 0.08, seed: 3 }), at(rect(3.0, 0.38, C.night, { r: 0.01, th: 0.02, seed: 4 }), 0, 0.5, 0.08)), 0.75, -1.95, -0.02, -0.07); s.still(rect(5.8, 3.1, '#8a5a36', { r: 0.25, th: 0.35, seed: 5 }), 0, -3.65, 0.1); s.still(rect(5.4, 2.7, '#7a4e2d', { r: 0.2, th: 0.03, seed: 6 }), 0, -3.65, 0.45); s.still(rect(1.8, 0.95, '#8a5a36', { r: 0.3, th: 0.2, seed: 7 }), 2.3, -3.6, 0.48); s.still(disc(0.22, C.gold, { th: 0.12, seed: 8 }), 1.95, -3.6, 0.7); });
  // 5: it rings in her pocket.
  page(5, C.mint, (s) => { s.who(cast('mama', 5), 1.45, -3.95, 0.92, 0, [[-1, { ...EAR, ls: 10, le: 8, lx: -0.5, mouth: 'grin', lift: 0.7 }]], undefined, inHand(1, phoneBack(), 0.1)); s.still(group(rect(3.1, 1.9, C.green, { r: 0.5, th: 0.12, seed: 4 }), at(poly([[-0.1, 0.1], [0.5, 0.15], [0.75, -0.55]], C.green, { th: 0.12, seed: 5 }), 0.6, -0.95, 0), at(buck(7, 0.62), 0, 0, 0.14)), -2.05, -1.85, 0.3, 0.02); });
  app(6);
  return done;
}
