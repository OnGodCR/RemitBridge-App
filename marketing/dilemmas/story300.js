// The paper pictures behind the "what is a remittance" carousel (D258), one second a slide. See story301.js.
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 9 };
const compare = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '../store-pictures/screens/phone/compare.png'; });
export function tell(k) {
  const { C, rect, disc, poly, group, print, at, X, L, wall, table, shot, rnd, WHO, inHand, phoneBack, EAR, makeRemmy } = k;
  const CREAM = '#f3ecd9', RED = '#a83c2e';
  WHO.mama = { skin: '#ad7a50', hair: '#aab3ae', style: 'bun', top: RED, earrings: true, glasses: true, seed: 10 };
  const stall = () => { const g = group(at(rect(0.26, 5.0, C.goldDk, { th: 0.1, seed: 1 }), -2.75, 0, 0), at(rect(0.26, 5.0, C.goldDk, { th: 0.1, seed: 2 }), 2.75, 0, 0), at(rect(6.3, 1.9, C.deep, { th: 0.2, seed: 3 }), 0, -1.75, 0.2));
    for (let i = 0; i < 7; i++) g.add(at(poly([[-0.48, 0.75], [0.48, 0.75], [0.48, -0.55], [0.24, -0.82], [-0.24, -0.82], [-0.48, -0.55]], i % 2 ? '#fbfcf9' : C.green, { th: 0.08, seed: 10 + i }), -2.88 + i * 0.96, 2.1, 0.35 + 0.02 * (i % 2)));
    for (let i = 0; i < 9; i++) g.add(at(disc(0.4, [C.gold, RED, C.mid][Math.floor(i / 3)], { th: 0.16, seed: 30 + i }), -2.44 + i * 0.61, -0.52 + 0.1 * (i % 2), 0.3 + 0.03 * i)); return g; };
  const tower = () => { const g = group(rect(3.9, 6.4, C.deep, { th: 0.16, seed: 4 })); for (let i = 0; i < 15; i++) g.add(at(rect(0.74, 0.74, i === 7 || i === 3 ? C.gold : '#cfe6dd', { th: 0.04, seed: 20 + i }), -1.15 + (i % 3) * 1.15, 2.45 - Math.floor(i / 3) * 1.05, 0.12)); g.add(at(rect(1.0, 0.8, C.gold, { th: 0.05, seed: 40 }), 0, -2.78, 0.12)); return g; };
  const page = (i, bg, build) => shot(i, i + 1, (s) => { s.still(wall(bg), 0, 0, -0.6); build(s); });
  const buck = (i, r = 0.62, c = C.gold, face = '#f3cd7f', ink = C.goldDk) => group(disc(r, c, { th: 0.1, seed: 40 + i }), at(disc(r * 0.8, face, { th: 0.02, seed: 50 + i }), 0, 0, 0.1), at(L('$', r * 0.9, ink, { seed: 60 + i, th: 0.03 }), 0, -r * 0.34, 0.12));
  // 0: a lot of people sending at once.
  page(0, C.green, (s) => { [[-2.7, -4.7, 1.25], [1.5, -4.5, 1.5], [-0.7, -2.4, 1.1], [3.1, -1.9, 0.85], [-3.1, -1.3, 0.75], [1.2, -0.6, 0.6]].forEach(([x, y, q], i) => s.still(X.plane(), x, y, 0.3 + i * 0.12, 0.2 + 0.16 * (rnd(i * 7) - 0.5), q)); });
  // One page for each section of the blog post. 1: household income.
  page(1, CREAM, (s) => { s.still(buck(3, 1.5), 0.2, -1.75, -0.15, 0.08); s.still(X.envelope(6.0, 3.5), 0, -3.9, 0.3, -0.03); });
  // 2: emergencies. She's on the phone and it isn't good news.
  page(2, C.mint, (s) => { s.still(table(C.deep), 0, -1.6, 0); s.who('mama', 0, -3.9, 1.3, 0.2, [[0, { ...EAR, ls: 12, le: 20, lx: -0.6, ly: 0.2, mouth: 'sad', tiltB: -1, lift: 0.5 }]], undefined, inHand(1, phoneBack(), 0.1)); });
  // 3: school.
  page(3, CREAM, (s) => { s.still(X.backpack(), -0.7, -3.1, 0, 0.04, 1.02); s.still(X.pencil(4.2), 2.75, -3.2, 0.4, 1.35); });
  // 4: medicine.
  page(4, CREAM, (s) => { s.still(X.pillBottle(), -1.5, -3.0, 0, 0.05, 1.12); s.still(X.blister(), 2.0, -4.2, 0.3, -0.3, 1.05); });
  // 5: the market down the street.
  page(5, CREAM, (s) => { s.still(stall(), 0, -3.3, 0); });
  // 6: an office tower and a small house.
  page(6, CREAM, (s) => { s.still(tower(), -1.7, -3.0, 0, -0.01, 0.9); s.still(X.house(), 2.45, -4.75, 0.3, 0.02, 0.5); });
  // 7: the last page.
  page(7, C.gold, (s) => { const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(0, -3.3, 0.8); o.scale.setScalar(2.1); o.rotation.set(-0.05, 0, 0.05); o.userData.pose({ lx: 0, ly: 0.6, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  // 8: the app. The slide cuts the screen off above the prices, so nothing on it goes out of date.
  page(8, C.green, (s) => { const H = 12.4, W = H * 0.462, ph = X.phone(H, { seed: 5, screen: '#14705a' }); ph.add(at(print(W * 0.985, H * 0.985, (g) => g.drawImage(compare, 0, 0, W * 0.985, H * 0.985), { r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 170 }), 0, 0, 0.2)); s.still(ph, -0.7, -7.2, 0.2, 0.03);
    const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(3.0, -4.3, 1.2); o.scale.setScalar(1.35); o.rotation.set(-0.05, -0.3, 0.05); o.userData.pose({ lx: -0.8, ly: 0.1, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  return { pickAt: 99, badge: '', quiet: [[-1, 99]] };
}
