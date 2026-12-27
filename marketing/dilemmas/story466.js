// The paper pictures behind the "sent or delivered" carousel (D258), one second a slide. The shared props are in story463.js.
import { extra } from './story463.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, TAU, rect, disc, oval, poly, group, at, X, inHand, phoneBack } = k, E = extra(k), { CREAM, RED, page, buck, app, done, man, line, say, mail, front, sea, box, check, bubble, ring } = E;
  // 0: it left here, it isn't there, and it's over the water right now.
  page(0, C.green, (s) => { sea(s, -4.35, C.mid, 0.1, 3); sea(s, -4.85, C.pale, 0.5, 6); const land = (d, c, n) => s.still(poly([[d * 5, -3], [d * 5, 0.25], [d * 2.6, 0.2], [d * 1.75, -0.15], [d * 1.2, -0.75], [d * 1.05, -3]], c, { th: 0.2, seed: n, wob: 0.03 }), 0, -3.6, 0.2); land(-1, C.deep, 3); land(1, C.gold, 5); [[-3.75, 1.9, 0.75], [-3.0, 1.35, 0.7], [-2.35, 1.6, 0.6]].forEach(([x, h, w], i) => { s.still(rect(w, h, [C.snow, C.pale, '#cfe6dd'][i], { th: 0.12, seed: 6 + i }), x, -3.45 + h / 2, 0.05 + 0.03 * i); for (let j = 0; j < 6; j++) s.still(rect(0.13, 0.17, C.deep, { th: 0.02, seed: 9 + j, wob: 0.006 }), x - 0.13 + (j % 2) * 0.27, -3.2 + Math.floor(j / 2) * 0.42, 0.2 + 0.03 * i); });
    s.still(front(C.snow, RED, 14), 3.1, -2.55, 0.05, 0, 0.62); s.still(X.plane(), -0.1, -1.55, 0.8, 0.12, 1.15); s.still(buck(20, 0.42), -0.3, -2.5, 0.7); s.still(rect(0.04, 0.6, C.night, { th: 0.02 }), -0.25, -1.95, 0.65); });
  // 1: he's letting go of the box at the counter.
  page(1, CREAM, (s) => { s.still(rect(5.2, 2.5, C.mid, { r: 0.12, th: 0.1, seed: 2 }), 2.0, -1.95, -0.4); s.still(rect(4.8, 2.1, C.deep, { r: 0.08, th: 0.04, seed: 3 }), 2.0, -1.95, -0.3); man(s, 1, 'clerk', 2.1, -4.1, 0.8, -0.2, { lx: -0.6, ly: -0.4, mouth: 'smile', lift: 0.4 }, { l: [0.95, -4.35], r: [2.95, -4.6] }); s.still(rect(7.2, 2.2, C.green, { th: 0.3, seed: 4 }), 2.4, -5.75, 0.2); s.still(rect(7.5, 0.3, C.deep, { th: 0.45, seed: 5 }), 2.4, -4.72, 0.2);
    s.still(box(1.75, 1.25, E.TAN, 6), 1.0, -3.95, 0.35, 0.02); man(s, 1, 'sender', -2.35, -4.3, 0.94, 0.7, { lx: 0.8, ly: -0.2, mouth: 'smile', lift: 0.3 }, { l: [-3.4, -6.4], r: [-0.05, -3.75] }); });
  // 2: she's at her door with it.
  page(2, C.mint, (s) => { s.still(rect(5.0, 6.2, C.goldDk, { th: 0.12, seed: 2 }), 0, -3.4, -0.35); s.still(rect(4.2, 5.8, '#f6e3b4', { th: 0.04, seed: 3 }), 0, -3.6, -0.22); [-3.45, 3.45].forEach((x, i) => { s.still(poly([[-0.55, 0.55], [0.55, 0.55], [0.4, -0.55], [-0.4, -0.55]], RED, { th: 0.25, seed: 5 + i }), x, -5.0, 0.2); for (let j = 0; j < 5; j++) s.still(oval(0.2, 0.62, j % 2 ? C.mid : C.green, { th: 0.05, seed: 8 + j }), x + (j - 2) * 0.26, -3.95 - 0.08 * Math.abs(j - 2), 0.1 + 0.02 * j, -(j - 2) * 0.32); });
    man(s, 2, 'mama', 0, -3.95, 0.94, 0.1, { lx: 0, ly: -0.5, mouth: 'grin', lift: 0.8 }, { l: [-1.15, -4.9], r: [1.15, -4.9] }); s.still(box(2.3, 1.5, E.TAN, 14), 0, -4.75, 0.3, 0.02); s.still(E.heart(0.3), 0.55, -4.95, 0.62); });
  // 3: his card won't go in.
  page(3, C.gold, (s) => { s.still(group(rect(4.6, 5.0, C.deep, { r: 0.35, th: 0.4, seed: 2 }), at(rect(3.7, 1.5, '#cfe6dd', { r: 0.12, th: 0.04, seed: 3 }), 0, 1.4, 0.4), at(E.cross(0.48, RED, 4), 0, 1.4, 0.46), at(rect(3.2, 0.3, C.night, { r: 0.1, th: 0.05, seed: 6 }), 0, 0.15, 0.4)), 1.75, -3.6, -0.3, 0.02);
    const c = group(rect(2.7, 1.75, C.snow, { r: 0.16, th: 0.07, seed: 7 }), at(rect(2.7, 0.36, C.ink, { r: 0.02, th: 0.02, seed: 8 }), 0, 0.42, 0.07), at(rect(0.5, 0.38, C.gold, { r: 0.08, th: 0.03, seed: 9 }), -0.85, -0.3, 0.07)); s.still(c, 1.6, -4.2, 0.35, -0.16); man(s, 3, 'sender', -2.2, -4.05, 0.94, 0.2, { lx: 0.85, ly: 0.1, mouth: 'side', tiltB: 0.3, lift: 0.8 }, { l: [-3.4, -6.4], r: [0.2, -4.35] }); });
  // 4: the landlord's here and her purse is empty.
  page(4, CREAM, (s) => { s.still(rect(3.9, 6.4, C.green, { th: 0.12, seed: 2 }), 2.2, -3.4, -0.4); s.still(rect(3.2, 6.0, C.deep, { th: 0.04, seed: 3 }), 2.2, -3.6, -0.27); man(s, 4, 'uncle', 2.15, -4.1, 0.88, 0.05, { lx: -0.8, ly: 0, mouth: 'flat', tiltB: 0.5 }, { l: [0.2, -4.7], r: [3.2, -6.4] });
    man(s, 4, 'mama', -2.1, -4.35, 0.88, 0.3, { lx: 0.7, ly: 0.2, mouth: 'sad', tiltB: -0.8, lift: 0.5 }, { l: [-3.05, -5.0], r: [-1.15, -5.0] }); s.still(group(rect(2.1, 1.1, C.gold, { r: 0.25, th: 0.2, seed: 9 }), at(rect(1.8, 0.5, C.night, { r: 0.2, th: 0.04, seed: 10 }), 0, 0.38, 0.2)), -2.1, -4.85, 0.46); });
  // 5: she says it's there.
  page(5, C.mint, (s) => { s.still(X.phone(8.4, { seed: 4, screen: '#e8f2ec' }), 0, -5.15, -0.3, -0.02); s.still(E.avatar(0.52, { bun: true, seed: 30 }), 0, -1.95, 0); s.still(bubble(2.0, 0.95, C.green, 1, 6, say('here?', 0.4, C.snow, { th: 0.02 })), 0.72, -3.1, 0.0, 0.02); s.still(bubble(2.3, 1.5, C.snow, -1, 9, at(group(E.check(0.5, C.green, 11)), 0, -0.05, 0)), -0.55, -4.6, 0.0, -0.02); });
  app(6);
  return done;
}
