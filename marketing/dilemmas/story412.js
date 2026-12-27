// The paper pictures behind the "how many transfers a second" carousel, one second a slide. The shared props are in story303.js.
// `more` is the extra props that stories 412 to 421 share.
import { kit } from './story303.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function more(k) {
  const { THREE, C, TAU, cut, rect, disc, oval, poly, group, at, X, WHO } = k, RED = '#a83c2e';
  WHO.kid = { skin: '#bd8860', style: 'long', top: C.gold, seed: 13, earrings: true };
  WHO.boss = { skin: '#9c6a45', hair: '#6d7773', style: 'uncle', top: C.snow, vest: C.deep, stache: '#3b4541', seed: 7 };
  WHO.papa = { skin: '#a8734c', hair: '#96a19c', style: 'dad', top: C.mid, collar: C.deep, stache: '#87938e', seed: 2 };
  WHO.pal = { skin: '#8a5a3c', style: 'short', top: C.pale, seed: 14 };
  const shape = (f, holes = []) => { const q = new THREE.Shape(); f(q); q.closePath(); holes.forEach((h) => { const p = new THREE.Path(); h(p); p.closePath(); q.holes.push(p); }); return q; };
  // A plain closed envelope.
  const env = (w = 1.72, h = 0.92, seed = 1, c = C.snow, flap = '#cfe6dd') => group(rect(w, h, c, { th: 0.05, seed }), at(poly([[-w * 0.488, h * 0.48], [w * 0.488, h * 0.48], [0, -h * 0.15]], flap, { th: 0.03, seed: seed + 30 }), 0, 0, 0.055));
  const note = (w, h, c, ink, seed) => group(rect(w, h, c, { th: 0.04, seed }), at(rect(w - 0.25, h - 0.25, ink, { th: 0.008, seed: seed + 1 }), 0, 0, 0.045), at(rect(w - 0.36, h - 0.36, c, { th: 0.008, seed: seed + 2 }), 0, 0, 0.055), at(disc(h * 0.27, ink, { th: 0.02, seed: seed + 3 }), 0, 0, 0.065));
  const arrow = (c, seed, z = 1) => poly([[-1.15, -0.2], [0.35, -0.2], [0.35, -0.52], [1.15, 0], [0.35, 0.52], [0.35, 0.2], [-1.15, 0.2]].map(([x, y]) => [x * z, y * z]), c, { th: 0.1, seed });
  const check = (z, c, seed) => poly([[-1.0, 0.05], [-0.62, 0.42], [-0.2, -0.05], [0.72, 1.05], [1.1, 0.7], [-0.18, -0.82]].map(([x, y]) => [x * z, y * z]), c, { th: 0.05, seed, wob: 0.02 });
  // Crypto: a coin with squares on it where a dollar sign would be.
  const digi = (r, seed = 1) => { const g = group(disc(r, C.green, { th: 0.08, seed }), at(disc(r * 0.8, C.pale, { th: 0.02, seed: seed + 1 }), 0, 0, 0.08)), q = r * 0.27; [[-1, 1], [0, 1], [1, 0], [-1, 0], [0, -1], [1, -1], [1, 1]].forEach(([x, y], i) => g.add(at(rect(q * 0.82, q * 0.82, i % 3 ? C.green : C.deep, { th: 0.03, seed: seed + 2 + i, r: 0.02, wob: 0.006 }), x * q, y * q, 0.1))); return g; };
  const idcard = (w, seed = 1, skin = '#b9835a') => { const h = w * 0.64, g = group(rect(w, h, C.snow, { r: w * 0.05, th: 0.07, seed }), at(rect(w * 0.94, h * 0.2, C.green, { th: 0.02, seed: seed + 1 }), 0, h * 0.35, 0.07), at(rect(w * 0.32, h * 0.6, C.mint2, { th: 0.02, seed: seed + 2 }), -w * 0.27, -h * 0.1, 0.07), at(oval(w * 0.12, h * 0.13, C.deep, { th: 0.02, seed: seed + 3 }), -w * 0.27, -h * 0.33, 0.09), at(disc(w * 0.075, skin, { th: 0.03, seed: seed + 4 }), -w * 0.27, -h * 0.06, 0.1)); [0.4, 0.34, 0.22].forEach((q, i) => g.add(at(rect(w * q, h * 0.075, i ? C.mint2 : C.mid, { th: 0.015, seed: seed + 5 + i, r: 0.02 }), w * (-0.05 + q / 2), h * (0.1 - i * 0.18), 0.07))); return g; };
  const plane = (a, b, c, seed = 2) => { const L = poly([[1.35, 0], [-1.1, 0.95], [-0.62, 0.1]], a, { th: 0.02, seed }), R = poly([[1.35, 0], [-0.62, -0.1], [-1.1, -0.95]], b, { th: 0.02, seed: seed + 1 }), m = poly([[1.35, 0], [-0.62, 0.12], [-0.9, 0], [-0.62, -0.12]], c, { th: 0.02, seed: seed + 2 }); L.rotation.x = 0.3; R.rotation.x = -0.3; L.position.z = R.position.z = 0.16; m.position.z = 0.04; return group(m, L, R); };
  const clockFace = (r, h, m, seed = 1) => { const g = group(disc(r, C.green, { th: 0.18, seed }), at(disc(r * 0.82, C.snow, { th: 0.03, seed: seed + 1 }), 0, 0, 0.18)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.add(at(rect(r * 0.05, r * (i % 3 ? 0.1 : 0.18), C.night, { th: 0.02, seed: seed + 5 + i, wob: 0.006 }), Math.sin(a) * r * 0.68, Math.cos(a) * r * 0.68, 0.22, -a)); }
    const hand = (l, w, a, c, z) => g.add(at(rect(w, l, c, { th: 0.04, seed: seed + 20 + z, wob: 0.008 }), Math.sin(a) * l * 0.4, Math.cos(a) * l * 0.4, 0.22 + z * 0.045, -a)); hand(r * 0.45, r * 0.09, h / 12 * TAU, C.night, 1); hand(r * 0.62, r * 0.07, m / 60 * TAU, RED, 2); g.add(at(disc(r * 0.08, C.night, { th: 0.05, seed: seed + 30 }), 0, 0, 0.36)); return g; };
  const crescent = (r, c, seed = 1) => { const p = []; for (let i = 0; i <= 30; i++) { const a = -0.72 * Math.PI + i / 30 * 1.44 * Math.PI; p.push([-Math.cos(a) * r, Math.sin(a) * r]); } const e = p.at(-1), d = r * 0.38, rr = Math.hypot(e[0] - d, e[1]), a0 = Math.atan2(e[1], e[0] - d), n = 24; for (let i = 1; i < n; i++) { const a = a0 + (TAU - 2 * a0) * i / n; p.push([d + Math.cos(a) * rr, Math.sin(a) * rr]); } return poly(p, c, { th: 0.1, seed, wob: 0.012 }); };
  // A strip of paper that follows a curve: a hose, a string, a spiral.
  const rope = (pts, w, c, seed = 1, n = 60, o = {}) => { const q = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'), L = [], R = []; for (let i = 0; i <= n; i++) { const a = q.getPoint(i / n), t = q.getTangent(i / n); L.push([a.x - t.y * w / 2, a.y + t.x * w / 2]); R.push([a.x + t.y * w / 2, a.y - t.x * w / 2]); } return poly([...L, ...R.reverse()], c, { th: 0.08, wob: 0.004, seed, ...o }); };
  return { shape, env, note, arrow, check, digi, idcard, plane, clockFace, crescent, rope };
}
export function tell(k) {
  const { C, TAU, rect, disc, poly, group, at, X, inHand, phoneBack } = k, { CREAM, RED, page, buck, stall, app, done } = kit(k), { env, note, plane, clockFace, crescent } = more(k);
  // 0: everybody holds up their phone at once.
  const up = { rs: 158, re: 14, ls: 10, le: 8, mouth: 'grin', lift: 0.5 };
  page(0, C.green, (s) => { [['kid', -2.05, -3.2], ['boss', 0.35, -3.1], ['mama', 2.65, -3.25]].forEach(([n, x, y], i) => s.who(n, x, y, 0.56, 0, [[-1, { ...up, rs: 150 + i * 6, lx: 0.4 - i * 0.4, ly: 0.4 }]], undefined, inHand(1, phoneBack(), 0.1 * (i - 1), 0, 0.1)));
    [['sender', -3.05, -5.1], ['papa', -0.75, -5.15], ['pal', 1.6, -5.1]].forEach(([n, x, y], i) => s.who(n, x, y, 0.64, 1.0, [[-1, { ...up, rs: 160 - i * 5, lx: 0.3 - i * 0.2, ly: 0.5, mouth: i === 1 ? 'smile' : 'grin' }]], undefined, inHand(1, phoneBack(), 0.12 * (1 - i), 0, 0.1))); });
  // One page for each section of the blog post. 1: $200 is one thin envelope, and $488 is a fat one.
  const fat = (w, h, n, s, seed) => { const g = group(rect(w, h, '#cfe6dd', { th: 0.03, seed })); for (let i = 0; i < n; i++) g.add(at(note(w * 0.8, h * 0.75, i % 2 ? '#cfe3d6' : '#bcd8c8', C.green, seed + i * 4), 0.05 * (i % 3 - 1), h * 0.3 + (n - i) * 0.24, 0.05 + i * 0.05, 0.04 * (i % 3 - 1))); g.add(at(rect(w, h * 0.94, C.snow, { th: 0.06, seed: seed + 60 }), 0, -h * 0.03, 0.1 + n * 0.05), at(k.L(s, h * 0.36, C.green, { seed: seed + 61, th: 0.05 }), 0, -h * 0.17, 0.18 + n * 0.05)); return g; };
  page(1, CREAM, (s) => { s.still(fat(2.9, 1.75, 2, '$200', 3), -2.35, -4.15, 0, 0.04); s.still(fat(4.0, 2.45, 5, '$488', 90), 1.75, -3.7, 0, -0.03); });
  // 2: a stopwatch, and envelopes flying off it.
  page(2, C.mint, (s) => { [[-3.35, -1.1, 0.35], [-3.6, -2.75, 0.1], [-3.2, -4.4, -0.3], [3.3, -1.0, -0.35], [3.6, -2.7, -0.1], [3.25, -4.4, 0.3]].forEach(([x, y, r], i) => { s.still(env(1.25, 0.76, i + 3), x, y, 0.2, r); const d = Math.sign(x); [0, 1].forEach((j) => s.still(rect(0.4 - j * 0.12, 0.08, C.mid, { th: 0.03, seed: i * 2 + j }), x - d * 0.95, y + 0.14 - j * 0.28, 0.1, r)); });
    s.still(rect(0.5, 0.6, C.goldDk, { th: 0.14, seed: 2 }), 0, -0.75, -0.1); s.still(rect(1.0, 0.36, C.gold, { r: 0.1, th: 0.2, seed: 3 }), 0, -0.4, 0); s.still(rect(0.42, 0.42, C.goldDk, { th: 0.12, seed: 4 }), 1.4, -1.35, -0.1, -0.75); s.still(clockFace(2.05, 0, 5, 5), 0, -3.1, 0.05); });
  // 3: Eid. A moon and lanterns.
  const lantern = (z, c, seed) => { const g = group(at(rect(0.05, 0.6, C.goldDk, { th: 0.03, seed }), 0, 1.62, 0), at(poly([[-0.3, 0], [0.3, 0], [0.12, 0.42], [-0.12, 0.42]], C.goldDk, { th: 0.12, seed: seed + 1 }), 0, 0.92, 0.05), at(rect(0.95, 0.2, C.goldDk, { th: 0.18, seed: seed + 2 }), 0, 0.85, 0.05), at(poly([[-0.4, 0.8], [0.4, 0.8], [0.72, 0], [0.4, -0.85], [-0.4, -0.85], [-0.72, 0]], c, { th: 0.12, seed: seed + 3 }), 0, 0, 0), at(poly([[-0.17, 0.5], [0, 0.68], [0.17, 0.5], [0.2, -0.55], [-0.2, -0.55]], '#ffe9b0', { th: 0.03, seed: seed + 4 }), 0, 0, 0.12), at(rect(0.95, 0.24, C.goldDk, { th: 0.18, seed: seed + 5 }), 0, -0.92, 0.05)); g.scale.setScalar(z); return group(g); };
  page(3, C.gold, (s) => { s.still(crescent(1.75, C.snow, 3), -1.9, -2.6, 0.05, -0.35); s.still(lantern(1.05, C.green, 10), 0.95, -2.35, 0.2, 0.05); s.still(lantern(1.25, RED, 20), 3.0, -3.0, 0.3, -0.05); [[-3.25, -4.7, 0.12], [-1.45, -4.85, -0.06], [0.4, -4.7, 0.08]].forEach(([x, y, r], i) => s.still(env(1.6, 0.95, i + 4), x, y, 0.35 + i * 0.07, r)); });
  // 4: ten planes, and one of them is ours to carry.
  page(4, CREAM, (s) => { for (let i = 0; i < 10; i++) { const r = i % 2, c = Math.floor(i / 2), on = i === 5; s.still(on ? plane(C.gold, '#f0bb5c', C.goldDk, 9) : plane('#bfdccf', '#a9cfbf', C.mid, i), -3.35 + c * 1.62 + r * 0.25, -4.45 + r * 1.75 + c * 0.42 - (c === 4 ? 0.1 : 0), 0.2, 0.32, 0.72); } });
  // 5: she's still waiting.
  page(5, C.mint, (s) => { s.who('mama', -1.75, -4.3, 0.98, 0.2, [[-1, { ls: 14, le: -82, rs: 14, re: -82, lx: 0.95, ly: 0.75, mouth: 'sad', tiltB: -0.6, lift: 0.4 }]]); s.still(clockFace(1.35, 7, 25, 5), 2.35, -1.95, 0.05); });
  // 6: 14 envelopes is something one counter can keep up with.
  page(6, C.green, (s) => { s.still(stall(C.gold, 4), 0, -2.95, -0.2, 0, 1.02); s.who('clerk', 0, -3.6, 0.62, 0.15, [[-1, { ls: 12, le: 8, rs: 70, re: 92, lx: 0.4, ly: 0.2, mouth: 'smile', lift: 0.4 }]], undefined, inHand(1, env(1.3, 0.8, 8), 0.05, 0, 0.1)); for (let i = 0; i < 14; i++) s.still(env(0.72, 0.46, i + 10), -2.5 + (i % 7) * 0.835, i < 7 ? -4.3 : -4.97, 0.98, 0.04 * (i % 3 - 1)); });
  app(7);
  return done;
}
