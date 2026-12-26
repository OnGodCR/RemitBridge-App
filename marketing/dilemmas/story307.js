// The paper pictures behind the "SWIFT sends the message" carousel (D258), one second a slide. The shared props are in story303.js.
import { kit } from './story303.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, cut, rect, disc, poly, print, group, at, X, WHO, inHand } = k, { CREAM, RED, page, buck, bank, remmy, app, done } = kit(k);
  WHO.sis = { skin: '#bd8860', style: 'long', top: C.mid, seed: 13, earrings: true };
  WHO.boss = { skin: '#9c6a45', hair: '#6d7773', style: 'uncle', top: C.snow, vest: C.deep, stache: '#3b4541', seed: 7 };
  // The part of a coin that's left after `n` bites.
  const bitten = (r, n) => { const ring = (rr, big) => { const q = [], bites = [[0.75, 0.62], [-1.0, 0.5]].slice(0, n).map(([a, b]) => [Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, r * (b + big)]); for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; let x = Math.cos(a) * rr, y = Math.sin(a) * rr; for (const [bx, by, br] of bites) { const d = Math.hypot(x - bx, y - by); if (d < br) { const l = Math.hypot(x, y), ux = x / l, uy = y / l, p = ux * bx + uy * by, h = Math.sqrt(Math.max(0, br * br - (bx * bx + by * by - p * p))), m = Math.max(0.1, p - h); if (m < Math.hypot(x, y)) { x = ux * m; y = uy * m; } } } q.push([x, y]); } return q; };
    return group(poly(ring(r, 0), C.gold, { th: 0.1, seed: 3 + n, wob: 0.006 }), at(poly(ring(r * 0.8, 0.12), '#f3cd7f', { th: 0.02, seed: 8 + n, wob: 0.006 }), 0, 0, 0.1)); };
  // 0: the back of a money truck, and there's only a letter in it.
  page(0, C.green, (s) => { [-1.75, 1.75].forEach((x, i) => s.still(rect(0.95, 1.5, C.night, { r: 0.2, th: 0.2, seed: 2 + i }), x, -5.1, -0.2)); s.still(rect(5.2, 4.5, C.snow, { r: 0.25, th: 0.2, seed: 4 }), 0, -2.75, -0.1); s.still(rect(4.3, 3.45, C.night, { th: 0.04, seed: 5 }), 0, -2.8, 0.11); s.still(rect(4.3, 0.75, C.deep, { th: 0.03, seed: 6 }), 0, -4.15, 0.15);
    [-1, 1].forEach((d) => { s.still(poly([[0, 1.72], [d * 1.55, 1.35], [d * 1.55, -2.1], [0, -1.72]], '#cfe6dd', { th: 0.12, seed: 8 + d }), d * 2.2, -2.8, 0.3); s.still(rect(0.14, 0.75, C.gold, { th: 0.08, seed: 10 + d }), d * 3.45, -3.0, 0.43); }); s.still(rect(5.6, 0.42, C.gold, { th: 0.25, seed: 12 }), 0, -4.98, 0.2); s.still(X.envelope(1.9, 1.2), 0.1, -3.55, 0.3, -0.08); });
  // One page for each section of the blog post. 1: a text.
  const say = (lines, w, h, bg, ink, d, seed) => group(at(poly([[0, 0.35], [d * 0.75, -0.5], [d * -0.65, 0.05]], bg, { th: 0.06, seed }), d * (w / 2 - 0.75), -h / 2, 0), at(print(w, h, (g) => lines.forEach((l, i) => k.T(g, l, 0.42, 0.88 + i * 0.86, 0.68, { c: ink })), { color: bg, r: 0.4, th: 0.07, seed: seed + 1, wob: 0.012 }), 0, 0, 0.02));
  page(1, CREAM, (s) => { s.still(X.phone(8.0, { seed: 4, screen: '#e6f1ec' }), 0, -4.5, 0, 0.02); s.still(say(['Hey can you', 'pay her $200?'], 5.6, 2.15, C.snow, C.ink, -1, 5), -0.65, -2.35, 0.3, 0.02); s.still(say(['ok'], 1.75, 1.3, C.green, '#ffffff', 1, 9), 1.75, -4.6, 0.3, -0.02); });
  // 2: the coin gets smaller at each bank.
  page(2, CREAM, (s) => { [-2.95, 0, 2.95].forEach((x, i) => { s.still(bank(i + 1), x, -4.3, 0, 0.02 * (i - 1), 0.52); s.still(bitten(0.92, i), x, -1.55, 0.2, 0.05); s.still(k.L('$', 0.72, C.goldDk, { seed: 4 + i, th: 0.03 }), x - 0.12 * i, -1.83, 0.34); }); [[0.95, -2.35], [1.15, -2.0], [3.95, -2.15], [3.75, -2.55], [3.3, -2.75]].forEach(([x, y], i) => s.still(poly([[-0.13, -0.08], [0.11, -0.12], [0.14, 0.1], [-0.06, 0.13]], RED, { th: 0.06, seed: 11 + i }), x, y, 0.2, i)); });
  // 3: a rubber stamp and a check mark.
  const check = (z, c, seed) => poly([[-1.0, 0.05], [-0.62, 0.42], [-0.2, -0.05], [0.72, 1.05], [1.1, 0.7], [-0.18, -0.82]].map(([x, y]) => [x * z, y * z]), c, { th: 0.04, seed, wob: 0.02 });
  page(3, C.mint, (s) => { s.still(rect(5.2, 5.6, C.snow, { th: 0.06, seed: 2 }), -1.0, -3.6, -0.3, 0.05); [0, 1, 2].forEach((i) => s.still(rect([3.6, 3.9, 2.4][i], 0.17, C.mint2, { th: 0.015, seed: 3 + i, r: 0.05 }), [-1.35, -1.2, -1.93][i], -1.65 - i * 0.5, -0.22, 0.05)); s.still(check(1.05, C.green, 7), -1.7, -4.15, -0.22, 0.05);
    const q = new THREE.Shape(); q.moveTo(-0.42, 0); q.bezierCurveTo(-0.2, 0.7, -0.3, 1.0, -0.62, 1.45); q.bezierCurveTo(-0.95, 2.4, 0.95, 2.4, 0.62, 1.45); q.bezierCurveTo(0.3, 1.0, 0.2, 0.7, 0.42, 0); q.closePath(); const st = group(at(cut(q, C.gold, { th: 0.4, seed: 8 }), 0, 0.35), rect(2.7, 0.8, C.goldDk, { r: 0.12, th: 0.5, seed: 9 }), at(rect(2.5, 0.28, C.deep, { th: 0.44, seed: 10 }), 0, -0.5)); s.still(st, 2.1, -3.2, 0.6, -0.32, 1.12); });
  // 4: one of them for each job.
  const hold = { ls: 14, le: -82, rs: 14, re: -82, ly: 0.05, mouth: 'smile', lift: 0.3 };
  page(4, CREAM, (s) => { s.who('sis', -3.0, -3.3, 0.74, 0.1, [[-1, { ...hold, lx: 0.4 }]]); s.who('sender', 0, -3.3, 0.74, 0.3, [[-1, { ...hold, lx: 0 }]]); s.who('boss', 3.0, -3.3, 0.74, 0.1, [[-1, { ...hold, lx: -0.6 }]]); s.still(X.envelope(1.9, 1.25), -3.0, -4.5, 1.1, 0.06); s.still(buck(3, 0.72), 0, -4.5, 1.1, 0.05); s.still(group(disc(0.74, C.green, { th: 0.1, seed: 5 }), at(check(0.46, C.snow, 6), 0, -0.05, 0.1)), 3.0, -4.5, 1.1, 0.03); });
  // 5: nothing in the mailbox yet.
  page(5, C.gold, (s) => { const q = new THREE.Shape(); q.moveTo(-1.35, -1.1); q.lineTo(-1.35, 0.55); q.bezierCurveTo(-1.35, 2.1, 1.35, 2.1, 1.35, 0.55); q.lineTo(1.35, -1.1); q.closePath(); const p = new THREE.Shape(); p.moveTo(-1.1, -0.88); p.lineTo(-1.1, 0.5); p.bezierCurveTo(-1.1, 1.78, 1.1, 1.78, 1.1, 0.5); p.lineTo(1.1, -0.88); p.closePath();
    s.still(rect(0.75, 3.4, '#8a5a2c', { th: 0.2, seed: 2 }), -1.6, -5.0, -0.2); s.still(cut(q, C.green, { th: 0.3, seed: 3 }), -1.6, -2.35, 0); s.still(cut(p, C.night, { th: 0.02, seed: 4 }), -1.6, -2.35, 0.31); s.still(poly([[-1.2, 0], [1.2, 0], [1.55, -1.0], [-1.55, -1.0]], C.mid, { th: 0.1, seed: 5 }), -1.6, -3.4, 0.4); s.still(rect(0.4, 0.16, C.snow, { th: 0.1, seed: 6 }), -1.6, -4.15, 0.52);
    s.still(rect(0.16, 1.25, C.snow, { th: 0.08, seed: 7 }), -0.02, -2.2, -0.05); s.still(rect(0.75, 0.5, C.snow, { th: 0.08, seed: 8 }), 0.3, -1.75, -0.05); remmy(s, 2.25, -3.85, 1.4, { lx: -0.9, ly: 0.35 }, -0.3); });
  app(6);
  return done;
}
