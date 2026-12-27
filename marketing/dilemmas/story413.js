// The paper pictures behind the "averages hide the slow ones" carousel, one second a slide. The shared props are in story303.js and story412.js.
import { kit } from './story303.js';
import { more } from './story412.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { C, rect, disc, oval, poly, group, at, X } = k, { CREAM, RED, page, bank, app, done } = kit(k), { env, clockFace, rope } = more(k);
  // 0: a hundred houses. 99 have the light on.
  page(0, C.green, (s) => { for (let i = 0; i < 100; i++) { const x = -3.69 + (i % 10) * 0.82, y = -0.72 - Math.floor(i / 10) * 0.485, bad = i === 67; s.still(group(poly([[-0.3, -0.19], [0.3, -0.19], [0.3, 0.05], [0, 0.23], [-0.3, 0.05]], bad ? RED : C.snow, { th: 0.07, seed: i, wob: 0.006 }), at(rect(0.15, 0.16, bad ? '#4a130c' : C.gold, { th: 0.02, seed: i + 100, wob: 0.004, r: 0.02 }), 0, -0.04, 0.07)), x, y, 0.05, 0.03 * (i % 3 - 1), bad ? 1.22 : 1); } });
  // One page for each section of the blog post. 1: a blender with everybody's wait in it.
  page(1, CREAM, (s) => { s.still(rect(0.9, 0.42, C.night, { r: 0.1, th: 0.2, seed: 2 }), 0, -0.52, 0); s.still(rect(3.7, 0.42, C.deep, { r: 0.1, th: 0.3, seed: 3 }), 0, -0.88, 0.05); s.still(rope([[1.6, -1.5], [2.5, -1.45], [2.55, -2.6], [1.35, -3.3]], 0.34, C.mid, 4, 40, { th: 0.16 }), 0, 0, -0.1);
    s.still(poly([[-1.8, 1.35], [1.8, 1.35], [1.3, -1.35], [-1.3, -1.35]], '#d3e8df', { th: 0.1, seed: 5 }), 0, -2.42, 0); s.still(poly([[-1.62, 0.55], [1.62, 0.75], [1.2, -1.2], [-1.2, -1.2]], '#f0c874', { th: 0.05, seed: 6 }), 0, -2.42, 0.1);
    s.still(clockFace(0.78, 2, 50, 7), 0.35, -2.1, 0.2, 0.25); [[-0.95, -1.85, 0.4], [-0.6, -2.75, 0.36], [0.15, -3.2, 0.34], [0.85, -3.1, 0.3], [-0.55, -1.35, 0.3]].forEach(([x, y, r], i) => s.still(clockFace(r, i * 3, i * 11, 40 + i * 40), x, y, 0.25 + i * 0.03, i));
    s.still(poly([[-1.35, 0.75], [1.35, 0.75], [1.85, -0.85], [-1.85, -0.85]], C.green, { th: 0.3, seed: 8 }), 0, -4.55, 0); [-0.8, 0, 0.8].forEach((x, i) => s.still(disc(0.27, i === 1 ? RED : C.gold, { th: 0.12, seed: 9 + i }), x, -4.6, 0.3)); });
  // 2: the same envelope twice. One is groceries and one is medicine.
  page(2, C.mint, (s) => { [-2.1, 2.1].forEach((x, i) => { s.still(env(3.1, 1.75, 3 + i), x, -1.45, 0.1, 0.03 * (i ? -1 : 1)); s.still(k.L('$200', 0.6, C.green, { seed: 5, th: 0.05 }), x, -2.13, 0.2, 0.03 * (i ? -1 : 1)); });
    s.still(rect(0.95, 3.1, C.gold, { r: 0.46, th: 0.2, seed: 2 }), -2.45, -4.55, 0, 1.22); for (let i = 0; i < 4; i++) s.still(rect(0.58, 0.12, '#f3cd7f', { th: 0.03, r: 0.05, seed: 3 + i }), -3.45 + i * 0.5, -4.19 - i * 0.183, 0.21, 0.75); s.still(disc(0.72, RED, { th: 0.22, seed: 15 }), -1.05, -4.35, 0.25); s.still(rect(0.1, 0.45, C.deep, { th: 0.06, seed: 16 }), -1.0, -3.55, 0.3, -0.2); s.still(oval(0.3, 0.14, C.green, { th: 0.05, seed: 17 }), -0.7, -3.5, 0.32, 0.4); s.still(X.pillBottle(), 2.1, -4.35, 0, -0.06, 0.66); });
  // 3: too many envelopes in one funnel.
  page(3, CREAM, (s) => { [[-2.3, -1.35, 0.3], [-1.1, -0.95, -0.25], [0.2, -0.8, 0.12], [1.4, -1.0, 0.35], [2.4, -1.45, -0.3], [-1.6, -1.95, -0.1], [-0.35, -1.65, 0.4], [0.9, -1.75, -0.2], [1.75, -2.1, 0.15]].forEach(([x, y, r], i) => s.still(env(1.6, 0.95, i + 3), x, y, -0.1 + i * 0.07, r)); s.still(poly([[-3.3, 0.9], [3.3, 0.9], [0.55, -1.25], [0.55, -2.25], [-0.55, -2.25], [-0.55, -1.25]], C.green, { th: 0.2, seed: 20 }), 0, -2.85, 0.7); s.still(rect(6.9, 0.36, C.deep, { r: 0.12, th: 0.28, seed: 21 }), 0, -2.0, 0.72); s.still(env(0.95, 0.56, 22), 1.7, -4.9, 0.2, -0.15); [0, 1].forEach((i) => s.still(rect(0.32 - i * 0.1, 0.08, C.mid, { th: 0.03, seed: 23 + i }), 0.95 - i * 0.05, -4.8 - i * 0.22, 0.2, -0.15)); });
  // 4: five banks, and the envelope is stuck at the fourth.
  page(4, C.mint, (s) => { const X0 = [-3.4, -1.7, 0, 1.7, 3.4], y = -4.55; X0.forEach((x, i) => s.still(bank(i + 1), x, y, 0, 0, 0.32)); for (let i = 0; i < 3; i++) for (let j = 1; j < 8; j++) { const u = j / 8; s.still(disc(0.075, C.green, { th: 0.04, seed: i * 8 + j }), X0[i] + 1.7 * u, y + 1.05 + Math.sin(u * Math.PI) * 0.85, 0.1); } s.still(env(1.3, 0.78, 9), 1.75, -3.15, 0.3, -0.08); s.still(clockFace(1.0, 9, 40, 60), 1.75, -1.45, 0.2, 0.05); });
  // 5: a snail with the mail.
  page(5, C.green, (s) => { s.still(rect(9.5, 1.2, C.deep, { th: 0.1, seed: 2 }), 0, -5.55, -0.2); s.still(poly([[-3.3, -0.1], [-2.7, 0.18], [-1.2, 0.35], [1.2, 0.35], [1.75, 0.75], [2.0, 1.6], [2.35, 2.05], [2.95, 2.05], [3.25, 1.6], [3.1, 0.6], [2.5, -0.15], [1.4, -0.45], [-2.2, -0.45]], '#f3cd7f', { th: 0.14, seed: 3, wob: 0.02 }), 0, -4.55, 0);
    [[2.35, 0.32], [2.85, -0.12]].forEach(([x, r], i) => { s.still(rect(0.12, 0.9, '#f3cd7f', { th: 0.08, seed: 4 + i }), x + (i ? 0.1 : -0.12), -2.2, -0.05, r); s.still(disc(0.17, C.ink, { th: 0.08, seed: 6 + i }), x + (i ? 0.16 : -0.28), -1.75, 0.02); }); s.still(rope([[2.68, -3.72], [2.86, -3.82], [3.04, -3.72]], 0.07, '#5a2a1e', 8, 12), 0, 0, 0.16);
    s.still(disc(1.75, C.goldDk, { th: 0.24, seed: 9 }), -0.55, -3.1, 0.1); const sp = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 13.2, r = 0.12 + i / 40 * 1.32; sp.push([Math.cos(a) * r, Math.sin(a) * r]); } s.still(rope(sp, 0.17, C.snow, 10, 120), -0.55, -3.1, 0.36); s.still(env(1.75, 1.05, 11), -0.85, -1.0, 0.3, 0.12); });
  app(6);
  return done;
}
