// The paper pictures behind the "advertised fee" carousel (D258), one second a slide, like story300.js and story301.js.
// `kit` is the props that stories 303 to 307 share.
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
const compare = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '../store-pictures/screens/phone/compare.png'; });
export function kit(k) {
  const { C, rect, disc, poly, group, print, at, X, L, wall, shot, WHO, makeRemmy } = k;
  const CREAM = '#f3ecd9', RED = '#a83c2e';
  WHO.sender = { skin: '#b9835a', style: 'short', top: C.gold, collar: C.goldDk, seed: 1 };
  WHO.mama = { skin: '#ad7a50', hair: '#aab3ae', style: 'bun', top: RED, earrings: true, glasses: true, seed: 10 };
  WHO.clerk = { skin: '#9c6a45', style: 'short', top: C.snow, vest: C.deep, seed: 5 };
  const page = (i, bg, build) => shot(i, i + 1, (s) => { s.still(wall(bg), 0, 0, -0.6); build(s); });
  // A plain dollar coin with no logo on it. Red is the part that goes to somebody else.
  const buck = (i, r = 0.4, red = false) => group(disc(r, red ? RED : C.gold, { th: 0.08, seed: 40 + i }), at(disc(r * 0.8, red ? '#cf7a68' : '#f3cd7f', { th: 0.02, seed: 50 + i }), 0, 0, 0.08), at(L('$', r * 0.92, red ? '#7d2417' : C.goldDk, { seed: 60 + i, th: 0.03 }), 0, -r * 0.35, 0.1));
  const bank = (n) => { const g = group(at(rect(4.6, 0.5, C.deep, { th: 0.2, seed: n }), 0, -1.75, 0), at(rect(4.0, 2.5, '#cfe6dd', { th: 0.06, seed: n + 1 }), 0, -0.3, -0.05), at(rect(4.4, 0.4, C.deep, { th: 0.2, seed: n + 2 }), 0, 1.1, 0.05), at(poly([[-2.5, 0], [2.5, 0], [0, 1.4]], C.mid, { th: 0.2, seed: n + 3 }), 0, 1.3, 0.1), at(buck(n, 0.4), 0, 1.78, 0.32)); for (let i = 0; i < 4; i++) g.add(at(rect(0.46, 2.4, '#fbfcf9', { th: 0.16, seed: n * 9 + i }), -1.5 + i, -0.3, 0.1)); return g; };
  // A stall 6.3 wide, from -2.7 to 2.9. `seed` keeps two of them from being cut the same.
  const stall = (c = C.green, seed = 0) => { const g = group(at(rect(0.26, 5.0, C.goldDk, { th: 0.1, seed: seed + 1 }), -2.75, 0, 0), at(rect(0.26, 5.0, C.goldDk, { th: 0.1, seed: seed + 2 }), 2.75, 0, 0), at(rect(6.3, 1.9, C.deep, { th: 0.2, seed: seed + 3 }), 0, -1.75, 0.9)); for (let i = 0; i < 7; i++) g.add(at(poly([[-0.48, 0.75], [0.48, 0.75], [0.48, -0.55], [0.24, -0.82], [-0.24, -0.82], [-0.48, -0.55]], i % 2 ? '#fbfcf9' : c, { th: 0.08, seed: seed + 10 + i }), -2.88 + i * 0.96, 2.1, 0.95 + 0.02 * (i % 2))); return g; };
  const remmy = (s, x, y, size, look = {}, turn = 0) => { const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(x, y, 0.9); o.scale.setScalar(size); o.rotation.set(-0.05, turn, 0.05); o.userData.pose({ lx: 0, ly: 0.6, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1, ...look }); }); };
  // The app, always the last page. The slide cuts the screen off above the prices, so nothing on it goes out of date.
  const app = (i) => page(i, C.green, (s) => { const H = 12.4, W = H * 0.462, ph = X.phone(H, { seed: 5, screen: C.green }); ph.add(at(print(W * 0.985, H * 0.985, (g) => g.drawImage(compare, 0, 0, W * 0.985, H * 0.985), { r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 170 }), 0, 0, 0.2)); s.still(ph, -0.7, -7.2, 0.2, 0.03);
    const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(3.0, -4.3, 1.2); o.scale.setScalar(1.35); o.rotation.set(-0.05, -0.3, 0.05); o.userData.pose({ lx: -0.8, ly: 0.1, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  return { CREAM, RED, page, buck, bank, stall, remmy, app, done: { pickAt: 99, badge: '', quiet: [[-1, 99]] } };
}
export function tell(k) {
  const { C, rect, disc, oval, poly, group, at, X, inHand } = k, { CREAM, RED, page, buck, stall, app, done } = kit(k);
  // 0: an iceberg. One coin where everybody can see it, three under the water.
  page(0, C.green, (s) => {
    s.still(poly([[-1.75, -0.3], [-1.35, 1.0], [-0.75, 1.25], [-0.3, 2.05], [0.45, 1.75], [0.8, 1.05], [1.35, 0.8], [1.8, -0.3]], C.snow, { th: 0.1, seed: 2, wob: 0.03 }), 0, -2.6, -0.3); s.still(buck(1, 0.58), -0.05, -1.75, -0.18, 0.05);
    s.still(rect(11, 6, C.deep, { th: 0.08, seed: 3 }), 0, -5.75, -0.1); s.still(X.wave(1, C.deep), 0, -2.75, -0.09);
    s.still(poly([[-2.5, 0], [-1, 0.12], [0.8, -0.04], [2.6, 0.05], [3.3, -1.1], [2.3, -2.1], [0.5, -2.55], [-1.5, -2.3], [-3.1, -1.25]], C.pale, { th: 0.08, seed: 4, wob: 0.03 }), 0, -2.85, 0.05); [[-1.6, -4.0], [0.15, -4.45], [1.85, -3.9]].forEach(([x, y], i) => s.still(buck(5 + i, 0.66, true), x, y, 0.16, 0.1 - 0.1 * i)); });
  // One page for each section of the blog post. 1: the fee and the exchange rate, the two things a screen shows you.
  const arrow = (c, seed) => poly([[-1.15, -0.2], [0.35, -0.2], [0.35, -0.52], [1.15, 0], [0.35, 0.52], [0.35, 0.2], [-1.15, 0.2]], c, { th: 0.1, seed });
  page(1, CREAM, (s) => { s.still(X.phone(7.4, { seed: 4 }), 0, -4.15, 0, 0.03); s.still(buck(2, 0.95), 0.05, -2.05, 0.3, -0.05); s.still(arrow(C.green, 5), 0.1, -3.85, 0.3, 0.03); s.still(arrow(C.mid, 6), -0.05, -4.95, 0.3, Math.PI + 0.03); });
  // 2: every coin is $5. One of the 10 in a $50 transfer is red, and one of the 200 in a $1,000 one.
  const dots = (cols, rows, red) => { const g = group(), q = 0.34; for (let i = 0; i < cols * rows; i++) { const c = i % cols, r = Math.floor(i / cols), on = i === red; g.add(at(group(disc(0.155, on ? RED : C.gold, { th: 0.07, seed: i }), at(disc(0.115, on ? '#cf7a68' : '#f3cd7f', { th: 0.012, seed: i + 7 }), 0, 0, 0.07)), c * q, r * q, 0)); } return g; };
  page(2, CREAM, (s) => { s.still(dots(2, 5, 9), -3.6, -4.25, 0, 0, 0.94); s.still(dots(20, 10, 199), -2.35, -4.25, 0, 0, 0.94); });
  // 3: a fee that grows. Two coins on the small plant, ten on the big one.
  const plant = (h, spots, seed) => { const g = group(at(rect(0.16, h, C.green, { th: 0.08, seed }), 0, h / 2 + 0.9, -0.05), poly([[-0.62, 0], [0.62, 0], [0.8, 0.95], [-0.8, 0.95]], C.deep, { th: 0.2, seed: seed + 1 }), at(rect(1.9, 0.32, C.deep, { th: 0.24, seed: seed + 2 }), 0, 1.05, 0));
    spots.forEach(([x, y], i) => { const len = Math.hypot(x, 0.35), b = rect(len, 0.1, C.green, { th: 0.06, seed: seed + 10 + i }); if (Math.abs(x) > 0.1) g.add(at(b, x / 2, y - 0.17, 0, Math.sign(x) * Math.atan2(0.35, Math.abs(x)))); g.add(at(oval(0.34, 0.16, i % 2 ? C.mid : C.green, { th: 0.05, seed: seed + 20 + i }), x * 0.5, y - 0.42, 0.06, Math.sign(x || 1) * -0.5), at(buck(seed + i, 0.36), x, y, 0.14)); }); return g; };
  page(3, C.mint, (s) => { s.still(plant(0.9, [[-0.5, 1.95], [0.5, 2.2]], 3), -2.75, -5.3, 0); s.still(plant(3.4, [[-0.95, 1.95], [0.95, 2.1], [-1.55, 2.65], [1.6, 2.8], [-0.75, 3.05], [0.8, 3.3], [-1.45, 3.7], [1.5, 3.95], [-0.6, 4.2], [0.35, 4.6]], 30), 1.35, -5.3, 0); });
  // 4: a piece of the money gets cut off.
  const note = (w, h, c, ink, seed) => group(rect(w, h, c, { th: 0.04, seed }), at(rect(w - 0.35, h - 0.35, ink, { th: 0.008, seed: seed + 1 }), 0, 0, 0.045), at(rect(w - 0.5, h - 0.5, c, { th: 0.008, seed: seed + 2 }), 0, 0, 0.055));
  page(4, CREAM, (s) => { const n = note(5.3, 2.7, '#cfe3d6', C.green, 3); n.add(at(disc(0.85, C.green, { th: 0.03, seed: 6 }), 0.2, 0, 0.07), at(k.L('$', 1.05, '#e4efe7', { seed: 7, th: 0.03 }), 0.2, -0.38, 0.11)); s.still(n, -1.45, -2.15, 0, 0.03); s.still(note(1.45, 2.7, '#cf7a68', RED, 9), 2.75, -2.5, 0.1, -0.16);
    const sc = X.scissors(); sc.userData.open(0.55); s.still(sc, 1.55, -3.95, 0.5, 0.02, 0.62); });
  // 5: the pickup place keeps one.
  page(5, C.gold, (s) => { s.still(stall(C.green, 4), 0, -3.02, -0.2, 0, 0.98); s.who('clerk', 0, -3.8, 0.66, 0.15, [[-1, { ls: 12, le: 8, rs: 96, re: 82, lx: 0.8, ly: -0.1, mouth: 'side', lift: 0.4 }]], undefined, inHand(1, buck(3, 0.52, true))); [-1.9, -0.95, 0].forEach((x, i) => s.still(buck(10 + i, 0.44), x, -4.65 + 0.03 * i, 0.95, 0.1 * i)); });
  // 6: add them up.
  page(6, C.mint, (s) => { s.still(X.calculator(), -1.35, -3.0, 0, 0.05, 1.78); s.still(X.pencil(3.7), 1.95, -3.1, 0.3, 1.2); });
  // 7: same six coins on both sides, but one has more red. 8 coins is $8.24 and 10 is $9.95.
  page(7, C.green, (s) => { const tilt = -0.13, arm = 2.45, py = -0.85; s.still(poly([[-0.16, 0], [0.16, 0], [0.24, -5], [-0.24, -5]], C.snow, { th: 0.12, seed: 3 }), 0, py, -0.2); s.still(rect(5.4, 0.26, C.snow, { th: 0.12, seed: 4 }), 0, py, 0, tilt); s.still(buck(1, 0.3), 0, py, 0.14);
    [[-1, 8], [1, 10]].forEach(([d, n]) => { const x = d * arm * Math.cos(tilt), y0 = py + d * arm * Math.sin(tilt), y = y0 - 3.55; [-1, 1].forEach((q) => s.still(rect(0.05, 3.72, '#cfe6dd', { th: 0.03, seed: 7 + q, wob: 0.006 }), x + q * 0.6, (y0 + y) / 2, -0.12, q * 0.33)); s.still(poly([[-1.5, 0.12], [1.5, 0.12], [1.05, -0.4], [-1.05, -0.4]], C.snow, { th: 0.2, seed: 11 + d }), x, y, 0.1);
      for (let i = 0; i < n; i++) s.still(buck(20 + i, 0.37, i >= 6), x - 0.78 + (i % 3) * 0.78, y + 0.5 + Math.floor(i / 3) * 0.76, 0.14 + i * 0.015); }); });
  app(8);
  return done;
}
