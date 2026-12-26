// Not a story: the paper pictures behind the informational carousels (D258). One second per slide, drawn as stills by
// ../stills/render.mjs, which crops them to 1080 by 1440 and sets the words on top. Keep things below y 0: the words sit above.
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 9 };
const compare = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '../store-pictures/screens/phone/compare.png'; });
export function tell(k) {
  const { THREE, C, rect, disc, poly, group, print, at, X, L, wall, table, shot, WHO, makeRemmy } = k;
  const CREAM = '#f3ecd9', MEXICO = '#a83c2e';
  WHO.sender = { skin: '#b9835a', style: 'short', top: C.gold, collar: C.goldDk, seed: 1 };
  WHO.mama = { skin: '#ad7a50', hair: '#aab3ae', style: 'bun', top: MEXICO, earrings: true, glasses: true, seed: 10 };
  const page = (i, bg, build) => shot(i, i + 1, (s) => { s.still(wall(bg), 0, 0, -0.6); build(s); });
  // A plain dollar coin. The usual one has our logo on it, and we don't charge the fee.
  const buck = (i, r = 0.4, red = false) => group(disc(r, red ? MEXICO : C.gold, { th: 0.08, seed: 40 + i }), at(disc(r * 0.8, red ? '#cf7a68' : '#f3cd7f', { th: 0.02, seed: 50 + i }), 0, 0, 0.08), at(L('$', r * 0.92, red ? '#7d2417' : C.goldDk, { seed: 60 + i, th: 0.03 }), 0, -r * 0.35, 0.1));
  // n coins, and every one past `fee` is red: that part is the exchange rate.
  const jar = (n, fee = n) => { const j = group(rect(3.0, 3.7, '#cfe6dd', { r: 0.5, th: 0.1, seed: 5 }), at(rect(2.5, 0.5, C.deep, { r: 0.1, th: 0.14, seed: 6 }), 0, 2.0, 0)); for (let i = 0; i < n; i++) j.add(at(buck(i, 0.4, i >= fee), -0.86 + (i % 3) * 0.86, -1.32 + Math.floor(i / 3) * 0.84, 0.12 + i * 0.02)); return j; };
  const bank = (n) => { const g = group(at(rect(4.6, 0.5, C.deep, { th: 0.2, seed: n }), 0, -1.75, 0), at(rect(4.0, 2.5, '#cfe6dd', { th: 0.06, seed: n + 1 }), 0, -0.3, -0.05), at(rect(4.4, 0.4, C.deep, { th: 0.2, seed: n + 2 }), 0, 1.1, 0.05), at(poly([[-2.5, 0], [2.5, 0], [0, 1.4]], C.mid, { th: 0.2, seed: n + 3 }), 0, 1.3, 0.1), at(buck(n, 0.4), 0, 1.78, 0.32)); for (let i = 0; i < 4; i++) g.add(at(rect(0.46, 2.4, '#fbfcf9', { th: 0.16, seed: n * 9 + i }), -1.5 + i, -0.3, 0.1)); return g; };
  // 0: who it is about. The plane is on its way from one to the other.
  page(0, C.green, (s) => {
    s.still(table(C.deep), 0, -1.6, 0);
    s.who('sender', -2.55, -4.0, 0.98, 0.2, [[0, { ls: 10, le: 8, rs: 10, re: 8, lx: 0.8, ly: 0.7, mouth: 'smile' }]]);
    s.who('mama', 2.6, -4.0, 0.98, 0.2, [[0, { ls: 10, le: 8, rs: 10, re: 8, lx: -0.8, ly: 0.7, mouth: 'smile', lift: 0.4 }]]);
    s.still(X.plane(), 0.1, -0.75, 1.0, 0.22, 1.05); });
  // One page for each section of the blog post. 1: a bank wire goes through a few banks.
  page(1, CREAM, (s) => { s.still(bank(1), -2.75, -1.35, 0, -0.02, 0.52); s.still(bank(2), 0.05, -2.95, 0.3, 0.02, 0.52); s.still(bank(3), 2.75, -4.55, 0.6, -0.02, 0.52); });
  // 2: an app already has money sitting there.
  page(2, CREAM, (s) => { s.still(jar(12), 0, -2.9, 0.3, -0.03, 1.4); });
  // 3: a real $200. Red is the exchange rate: four dollars at one place, two at the other.
  page(3, CREAM, (s) => { s.still(jar(10, 6), -2.15, -3.1, 0.3, -0.03, 1.08); s.still(jar(8, 6), 2.15, -3.1, 0.3, 0.03, 1.08); });
  // 4: the cheaper one was the bank.
  page(4, C.green, (s) => { s.still(bank(4), 0, -3.05, 0.2, -0.02, 1.2); });
  // 5: the last page.
  page(5, C.gold, (s) => { const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(0, -3.3, 0.8); o.scale.setScalar(2.1); o.rotation.set(-0.05, 0, 0.05); o.userData.pose({ lx: 0, ly: 0.6, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  // 6: the app. The slide cuts the screen off above the prices, so nothing on it goes out of date.
  page(6, C.green, (s) => { const H = 12.4, W = H * 0.462, ph = X.phone(H, { seed: 5, screen: '#14705a' }); ph.add(at(print(W * 0.985, H * 0.985, (g) => g.drawImage(compare, 0, 0, W * 0.985, H * 0.985), { r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 170 }), 0, 0, 0.2)); s.still(ph, -0.7, -7.2, 0.2, 0.03);
    const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(3.0, -4.3, 1.2); o.scale.setScalar(1.35); o.rotation.set(-0.05, -0.3, 0.05); o.userData.pose({ lx: -0.8, ly: 0.1, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  return { pickAt: 99, badge: '', quiet: [[-1, 99]] };
}
