// The paper pictures behind the "India: five things to check" carousel, one second a slide. The shared props are in story303.js.
// `more` is the props that stories 422 to 442 share.
import { kit } from './story303.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function more(k) {
  const { THREE, C, cut, rect, disc, oval, poly, group, at, L, X, print } = k, RED = '#a83c2e', PINK = '#cf7a68', D = Math.PI / 180;
  const shape = (f) => { const q = new THREE.Shape(); f(q); q.closePath(); return q; };
  // Something in a person's hand that stays level, whichever way the arm points. i is 0 for the left arm, 1 for the right.
  const grip = (m, i, o, s0, e0, rz = 0, dx = 0, dy = -0.15) => { m.userData.hands[i].add(at(group(at(o, dx, dy)), 0, -0.12, 0.12, -(i ? 1 : -1) * (s0 + e0) * D + rz)); };
  // The same person with their eyes open: a still can land on a blink, which comes from the seed and the second.
  const cast = (name, i, extra = {}) => { let seed = k.WHO[name].seed; const f = Math.floor((i + 0.5) * k.FPS + 1e-6); while ((f + seed * 13) % 41 < 2) seed++; const n = `${name}@${i}`; k.WHO[n] = { ...k.WHO[name], ...extra, seed }; return n; };
  // A string of marigolds and mango leaves over a door.
  const garland = (w, n = 7) => { const g = group(); for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, y = -0.35 * (1 - u * u); g.add(at(X.marigold(0.36, 60 + i), u * w / 2, y, 0.08)); if (i < n - 1) g.add(at(poly([[0, 0], [0.2, -0.42], [0, -0.95], [-0.2, -0.42]], i % 2 ? C.mid : C.green, { th: 0.03, seed: 50 + i }), (u + 1 / (n - 1)) * w / 2, y - 0.1, 0.02)); } return g; };
  // A plain coin with any sign on it.
  const coinOf = (ch, r, seed = 1, red = false) => group(disc(r, red ? RED : C.gold, { th: 0.08, seed: 40 + seed }), at(disc(r * 0.8, red ? PINK : '#f3cd7f', { th: 0.02, seed: 50 + seed }), 0, 0, 0.08), at(print(r * 1.1, r * 1.1, (g, w, h) => k.T(g, ch, w / 2, h * 0.84, r * 1.1, { a: 'center', c: red ? '#7d2417' : C.goldDk }), { color: red ? PINK : '#f3cd7f', th: 0.004, r: r * 0.5, curl: 0, seed, wob: 0.002 }), 0, 0, 0.1));
  // Paper with a short word or number printed on it.
  const card = (s, w, h, size, { bg = C.snow, c = C.ink, seed = 1, r = 0.12, th = 0.08, curl } = {}) => print(w, h, (g) => k.T(g, s, w / 2, h / 2 + size * 0.36, size, { a: 'center', c }), { color: bg, r, th, seed, wob: 0.014, ...(curl === undefined ? {} : { curl }) });
  // A coin with a price on it, and a slice of pizza with a percent on it. Never a price tag with a hole: Angad says that looks like AI too.
  const price = (t, r, { bg = C.gold, c = C.ink, seed = 1, size = 0.72 } = {}) => group(disc(r, bg, { th: 0.12, seed }), at(disc(r * 0.84, bg === C.gold ? '#f3cd7f' : bg, { th: 0.03, seed: seed + 1 }), 0, 0, 0.12), at(L(t, r * size, c, { seed: seed + 2, th: 0.04 }), 0, -r * size * 0.36, 0.16));
  const slice = (t, r, { c = C.snow, seed = 1, size = 0.3 } = {}) => { const arc = (q, a) => { const o = [[0, -r * 0.62]]; for (let i = 0; i <= 12; i++) { const w = Math.PI / 2 + a - i / 12 * 2 * a; o.push([Math.cos(w) * q, Math.sin(w) * q - r * 0.62]); } return o; }; return group(poly(arc(r * 1.3, 0.5), '#c98a45', { th: 0.14, seed, wob: 0.01 }), at(poly(arc(r * 1.12, 0.49), '#f3cd7f', { th: 0.03, seed: seed + 1, wob: 0.01 }), 0, 0, 0.14), ...[[-0.4, 0.41], [0.38, 0.42], [0, -0.24]].map(([x, y], i) => at(disc(r * 0.1, RED, { th: 0.03, seed: seed + 3 + i }), x * r, y * r, 0.17)), at(L(t, r * size, C.ink, { seed: seed + 7, th: 0.04 }), 0, r * 0.02, 0.2)); };
  // A scrap of paper with something written on it by hand, and a ring around it. Never a printed receipt with gray lines or a zigzag edge: Angad says that looks like AI.
  const scrap = (t, w, h, size, { bg = '#fbf3d0', ring = RED, c = C.ink, seed = 1 } = {}) => print(w, h, (g) => { const tw = X.pen(g, t, w / 2, h / 2 + size * 0.34, size, { a: 'center', c, seed }); if (ring) { g.strokeStyle = ring; g.lineWidth = size * 0.09; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = -2.2 + i / 40 * 6.75, q = 1 + 0.07 * (i / 40); g.lineTo(w / 2 + Math.cos(a) * (tw / 2 + size * 0.36) * q, h / 2 + 0.02 + Math.sin(a) * size * 0.82 * q); } g.stroke(); } }, { color: bg, r: 0.05, th: 0.05, seed, wob: 0.02 });
  // An ID card with a face on it.
  const id = (w, { skin = '#ad7a50', hair = '#aab3ae', top = RED, bun = true, bg = C.snow, band = C.green, seed = 1 } = {}) => { const h = w * 0.63, p = w * 0.33, g = group(rect(w, h, bg, { r: 0.18, th: 0.08, seed }), at(rect(w, h * 0.2, band, { r: 0.12, th: 0.02, seed: seed + 1 }), 0, h * 0.4, 0.08), at(rect(p, p * 1.2, '#cfe6dd', { th: 0.02, seed: seed + 2 }), -w * 0.27, -h * 0.1, 0.08));
    const f = group(...(bun ? [at(disc(0.17, hair, { th: 0.02, seed: seed + 3 }), 0, 0.42, 0)] : []), at(oval(0.31, 0.34, hair, { th: 0.02, seed: seed + 4 }), 0, 0.12, 0.005), at(oval(0.23, 0.27, skin, { th: 0.03, seed: seed + 5 }), 0, 0.03, 0.02), at(rect(0.16, 0.24, skin, { th: 0.02, seed: seed + 6 }), 0, -0.28, 0.01), at(poly([[-0.42, -0.62], [0.42, -0.62], [0.34, -0.36], [0.1, -0.3], [-0.1, -0.3], [-0.34, -0.36]], top, { th: 0.03, seed: seed + 7 }), 0, 0, 0.02)); g.add(at(f, -w * 0.27, -h * 0.1 + p * 0.03, 0.1, 0, p * 0.92));
    [0.4, 0.26].forEach((q, i) => g.add(at(rect(w * q, h * 0.08, i ? C.pale : C.green, { th: 0.012, r: 0.03, seed: seed + 10 + i, wob: 0.006 }), w * (-0.03 + q / 2), h * (0.1 - i * 0.2), 0.08))); return g; };
  // A round magnifying glass, handle down to the right.
  const lens = (r, glass = '#dff0e9', inside = null) => { const o = new THREE.Shape(); o.absarc(0, 0, r, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, r * 0.82, 0, Math.PI * 2, true); o.holes.push(h); const g = group(at(rect(r * 0.36, r * 1.5, C.goldDk, { r: 0.1, th: 0.2, seed: 3 }), r * 1.2, -r * 1.2, 0, Math.PI / 4), at(disc(r * 0.88, glass, { th: 0.02, seed: 5 }), 0, 0, 0.04), at(cut(o, C.deep, { th: 0.18, seed: 4, div: 40, wob: 0.01 }), 0, 0, 0.1)); if (inside) g.add(at(inside, 0, 0, 0.07)); return g; };
  // A pointing hand, finger up, with a sleeve. The fingertip is at 0, 0.
  const finger = (skin = '#b9835a', sleeve = C.gold) => { const dk = '#94663f'; return group(at(rect(0.72, 2.3, skin, { r: 0.35, th: 0.16, seed: 2 }), 0, -1.12, 0.1), at(oval(0.22, 0.28, '#e2b896', { th: 0.012, seed: 3 }), 0, -0.36, 0.26), at(rect(2.3, 1.9, skin, { r: 0.55, th: 0.16, seed: 4 }), 0.55, -2.75, 0), ...[0, 1, 2].map((i) => at(rect(0.6, 1.05, skin, { r: 0.28, th: 0.14, seed: 5 + i }), 0.66 + i * 0.56, -2.15 - i * 0.12, 0.12)), at(rect(0.66, 1.6, skin, { r: 0.3, th: 0.14, seed: 9 }), 0.25, -2.65, 0.26, -0.95), at(rect(2.5, 3.6, sleeve, { r: 0.12, th: 0.24, seed: 10 }), 0.6, -5.2, 0.02), at(rect(2.7, 0.5, C.deep, { r: 0.1, th: 0.3, seed: 11 }), 0.6, -3.6, 0.02), at(rect(0.03, 0.03, dk, { th: 0.01 }), 0, -2, -0.2)); };
  // A closed envelope, and a taped-up box.
  const mail = (w, seed = 1, c = C.snow, flap = '#cfe6dd') => { const h = w * 0.62; return group(rect(w, h, c, { th: 0.05, seed }), at(poly([[-w * 0.49, h * 0.48], [w * 0.49, h * 0.48], [0, -h * 0.14]], flap, { th: 0.03, seed: seed + 1 }), 0, 0, 0.055)); };
  const parcel = (w, h, seed = 1, c = '#d3ae76') => group(rect(w, h, c, { th: 0.3, seed }), at(rect(w * 0.16, h, '#e9d3a4', { th: 0.012, seed: seed + 1, r: 0.01 }), 0, 0, 0.3), at(rect(w, h * 0.03, '#b98f55', { th: 0.012, seed: seed + 2, r: 0.01 }), 0, h * 0.24, 0.31));
  return { mail, parcel, D, PINK, shape, grip, cast, garland, coinOf, card, price, slice, scrap, id, lens, finger };
}
export function tell(k) {
  const { C, rect, disc, poly, group, at, X, L, inHand, phoneBack, EAR } = k, { CREAM, RED, page, bank, app, done } = kit(k), { grip, cast, garland, coinOf, card, scrap } = more(k);
  // 0: she's at her front door and the money is on its way.
  page(0, C.green, (s) => { s.still(rect(5.6, 6.4, C.goldDk, { th: 0.12, seed: 2 }), 0.75, -3.35, -0.35); s.still(rect(4.8, 6.0, '#f1dfb4', { th: 0.04, seed: 3 }), 0.75, -3.55, -0.22); s.still(garland(5.0), 0.75, -0.42, -0.1);
    s.who('mom', 0.75, -4.5, 0.92, 0, [[-1, { ls: 62, le: 78, rs: 10, re: 8, lx: -0.85, ly: 0.35, mouth: 'grin', lift: 0.7 }]]); s.still(X.plane(), -3.0, -1.7, 0.9, 0.12, 1.0); });
  // 1: 4 letters, a zero, 6 more.
  page(1, CREAM, (s) => { const tile = (ch, bg, c, i) => group(rect(1.16, 1.24, bg, { r: 0.12, th: 0.28, seed: i }), at(L(ch, 0.72, c, { seed: 20 + i, th: 0.03 }), 0, -0.27, 0.29)); [...'BANK'].forEach((ch, i) => s.still(tile(ch, C.green, C.snow, i + 1), -2.0 + i * 1.33, -1.0, 0, 0.03 * (i % 2 ? 1 : -1))); s.still(tile('0', C.gold, C.ink, 7), 0, -2.6, 0, -0.03, 1.08); [...'123456'].forEach((ch, i) => s.still(tile(ch, C.snow, C.ink, i + 10), -3.2 + i * 1.28, -4.25, 0, 0.03 * (i % 2 ? -1 : 1))); });
  // 2: she reads it off her passbook.
  page(2, C.mint, (s) => { const book = group(rect(2.2, 2.6, C.deep, { r: 0.08, th: 0.08, seed: 3 }), at(scrap('5027 41', 2.0, 2.4, 0.42, { bg: C.snow, seed: 6 }), 0, 0, 0.08));
    s.who(cast('mom', 2), 1.15, -4.05, 1.0, 0.1, [[-1, { ...EAR, ls: 15, le: 115, lx: -0.85, ly: -0.55, mouth: 'talk', lift: 0.3 }]], undefined, (m) => { inHand(1, phoneBack(), 0.1)(m); grip(m, 0, book, 15, 115, 0.06, -0.35, 0.95); }); });
  // 3: the same money from two apps, and a different pile of rupees.
  page(3, CREAM, (s) => { [[-2.1, 7], [2.1, 5]].forEach(([x, n], j) => { s.still(X.phone(5.6, { seed: 4 + j, screen: j ? '#f3dcd3' : '#cfe6dd' }), x, -3.35, -0.1, j ? 0.03 : -0.03); for (let i = 0; i < n; i++) s.still(coinOf('₹', 0.62, i + j * 10), x + 0.07 * (i % 3 - 1), -5.0 + i * 0.56, 0.2 + i * 0.03, 0.12 * (i % 3 - 1)); }); });
  // 4: the bank's shut today.
  page(4, C.gold, (s) => { s.still(bank(3), 0, -2.95, -0.1, 0, 1.12); s.still(disc(0.5, C.gold, { th: 0.05, seed: 3 }), 0, -0.95, 0.42); const sh = group(rect(3.7, 2.75, C.pale, { th: 0.06, seed: 5 })); for (let i = 0; i < 7; i++) sh.add(at(rect(3.6, 0.1, C.mid, { th: 0.03, seed: 6 + i }), 0, -1.15 + i * 0.38, 0.06)); s.still(sh, 0, -3.3, 0.25);
    s.still(poly([[-1.1, 0], [0, 0.95], [1.1, 0], [1.0, 0], [0, 0.85], [-1.0, 0]], C.night, { th: 0.03, seed: 15 }), 0.1, -2.95, 0.42, -0.05); s.still(card('CLOSED', 3.5, 1.15, 0.78, { bg: RED, c: C.snow, seed: 16 }), 0.1, -3.45, 0.45, -0.05); });
  // 5: the receipt's on the fridge, with the number marked.
  page(5, CREAM, (s) => { s.still(rect(5.4, 7.5, C.mid, { r: 0.4, th: 0.3, seed: 2 }), 0, -3.95, -0.35); s.still(rect(0.3, 2.6, C.snow, { r: 0.14, th: 0.2, seed: 3 }), -2.2, -2.3, 0.05); s.still(scrap('48213...', 3.7, 2.7, 0.86, { seed: 4 }), 0.55, -2.5, 0.05, 0.05); s.still(X.marigold(0.45, 8), 0.48, -1.1, 0.2); });
  app(6);
  return done;
}
