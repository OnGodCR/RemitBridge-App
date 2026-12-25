// Not a story: the paper pictures behind the informational carousels (D258). One second per slide, drawn as stills by
// ../stills/render.mjs, which crops them to 1080 by 1440 and sets the words on top. Keep things below y 0: the words sit above.
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 9 };
export function tell(k) {
  const { THREE, C, rect, disc, poly, group, at, X, L, wall, table, shot, WHO, makeRemmy, inHand, phoneBack } = k;
  const CREAM = '#f3ecd9', MEXICO = '#a83c2e';
  WHO.sender = { skin: '#b9835a', style: 'short', top: C.gold, collar: C.goldDk, seed: 1 };
  WHO.mama = { skin: '#ad7a50', hair: '#aab3ae', style: 'bun', top: MEXICO, earrings: true, glasses: true, seed: 10 };
  const page = (i, bg, build) => shot(i, i + 1, (s) => { s.still(wall(bg), 0, 0, -0.6); build(s); });
  // A plain dollar coin. The usual one has our logo on it, and we don't charge the fee.
  const buck = (i) => group(disc(0.46, C.gold, { th: 0.08, seed: 40 + i }), at(disc(0.37, '#f3cd7f', { th: 0.02, seed: 50 + i }), 0, 0, 0.08), at(L('$', 0.42, C.goldDk, { seed: 60 + i, th: 0.03 }), 0, -0.16, 0.1));
  const jar = (n) => { const j = group(rect(3.0, 3.5, '#cfe6dd', { r: 0.5, th: 0.1, seed: 5 }), at(rect(2.5, 0.5, C.deep, { r: 0.1, th: 0.14, seed: 6 }), 0, 1.9, 0)); for (let i = 0; i < n; i++) j.add(at(buck(i), -0.85 + (i % 3) * 0.85, -1.15 + Math.floor(i / 3) * 0.85, 0.12 + i * 0.02)); return j; };
  // 0: who it is about. The plane is on its way from one to the other.
  page(0, C.green, (s) => {
    s.still(table(C.deep), 0, -1.6, 0);
    s.who('sender', -2.55, -4.0, 0.98, 0.2, [[0, { ls: 10, le: 8, rs: 10, re: 8, lx: 0.8, ly: 0.7, mouth: 'smile' }]]);
    s.who('mama', 2.6, -4.0, 0.98, 0.2, [[0, { ls: 10, le: 8, rs: 10, re: 8, lx: -0.8, ly: 0.7, mouth: 'smile', lift: 0.4 }]]);
    s.still(X.plane(), 0.1, -0.75, 1.0, 0.22, 1.05); });
  // 1: the fee, one coin a dollar.
  page(1, CREAM, (s) => { s.still(jar(6), 0, -3.35, 0.3, -0.03, 1.12); });
  // 2: the two rates.
  page(2, CREAM, (s) => { s.still(L('18.74', 1.6, C.green, { seed: 4, th: 0.14 }), -1.2, -2.35, 0); s.still(L('18.37', 1.6, C.goldDk, { seed: 9, th: 0.14 }), -1.2, -5.25, 0); });
  // 3: what reached her.
  page(3, CREAM, (s) => { s.still(table(MEXICO), 0, -1.7, 0); s.still(at(X.house(), 0, 0), -2.2, -2.7, -0.2, 0.02, 0.66); s.who('mama', 1.6, -3.9, 1.12, 0.2, [[0, { ls: 12, le: -120, rs: 10, re: 8, lx: -0.5, ly: -0.4, tiltB: -0.7, mouth: 'flat' }]], undefined, inHand(0, phoneBack(), 0.08)); });
  // 4: the table is type, so the page stays plain.
  page(4, CREAM, () => {});
  // 5: the one to save.
  page(5, C.gold, (s) => { const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(2.75, -4.3, 0.8); o.scale.setScalar(1.45); o.rotation.set(-0.05, -0.3, 0.05); o.userData.pose({ lx: -0.7, ly: 0.6, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  return { pickAt: 99, badge: '', quiet: [[-1, 99]] };
}
