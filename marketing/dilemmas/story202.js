// Covers for the posts dashboard, one per kind of post: ./pictures.sh 202 work/covers 16. The top half stays empty, because the
// dashboard writes the post's title there. The names, in order, are COVERS in ../dashboard/dashboard.py.
export const cue = { words: [], count: 99, end: 99, dur: 17 };
export function tell(k) {
  const { C, rnd, rect, disc, poly, print, group, at, coin, X, T, makeRemmy, wall, table, toran, tag, L, shot, INDIA, SHRUG, inHand, phoneBack, suitcase } = k, RED = '#a83c2e', CREAM = '#f1dfb4';
  let n = 0; const slide = (f) => { const i = n++; shot(i, i + 1, f, { zoom: 1 }); };
  const back = (s, c, kind, t) => { s.still(wall(c, kind), 0, 0, -0.6); if (t) s.still(table(t), 0, 0, 0); };
  const remmy = (s, x, y, z, k0, pose = {}) => { const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(x, y, z); o.scale.setScalar(k0); o.rotation.set(-0.08, -0.2 * Math.sign(x || 1), 0.03); o.userData.pose({ lx: 0, ly: 0.4, shades: -1, sx: 1, sy: 1, ...pose }); }); };
  const letter = (s, ch, x, y, bg, z = 1.6, r = 0.9) => s.still(group(disc(r, bg, { th: 0.1, seed: 5 }), at(L(ch, r * 1.25, C.snow, { seed: 6, th: 0.06 }), 0, -r * 0.56, 0.11)), x, y, z);
  const pile = (s, x, y, z, m, w) => { for (let i = 0; i < m; i++) { const u = rnd(i * 3.1) * 2 - 1, h = 1 - Math.abs(u); s.still(coin(0.42), x + u * w, y + h * 1.3 * rnd(i * 5.7), z + 0.05 * (i % 7), i); } };
  const page = (rows, ticks) => print(4.4, 4.9, (g) => { for (let i = 0; i < rows; i++) { const y = 0.75 + i * 0.95; if (ticks) { g.strokeStyle = C.mint2; g.lineWidth = 0.08; g.strokeRect(0.45, y - 0.2, 0.5, 0.5); if (i < rows - 1) { g.strokeStyle = C.green; g.lineWidth = 0.14; g.beginPath(); g.moveTo(0.53, y + 0.05); g.lineTo(0.68, y + 0.2); g.lineTo(1.02, y - 0.28); g.stroke(); } } g.fillStyle = '#d5ddd6'; g.fillRect(ticks ? 1.3 : 0.45, y - 0.08, (ticks ? 2.6 : 3.4) - (i % 3) * 0.5, 0.24); } }, { color: C.snow, seed: 12, th: 0.05, px: 200 });
  // 0 what would you do?
  slide((s) => { back(s, CREAM, 'block', '#8a5a2c'); s.who('you', 0, -2.8, 1.0, 0.2, [[0, { ...SHRUG, mouth: 'flat', tiltB: -1, lift: 0.6, wide: 0.4, ly: 0.4 }]]); letter(s, 'A', -3.3, -4.2, C.green, 2.2); letter(s, 'B', 3.3, -4.2, C.goldDk, 2.2); });
  // 1 word of the week
  slide((s) => { back(s, C.mint, 'stripe'); s.still(X.paperPage(5), 0, -2.4, 0, 0.05, 1.15); s.still(page(4, false), 0, -2.5, 0.3, -0.03); s.still(tag('noun', 0.62, C.gold, 5), 1.5, -4.4, 1.0, 0.05); });
  // 2 guess
  slide((s) => { back(s, C.green, 'stripe'); const a = X.phone(5.6, { seed: 3, screen: C.mint }), b = X.phone(5.6, { seed: 7, screen: C.pale }); s.still(a, -1.75, -2.7, 0.2, 0.07); s.still(b, 1.75, -2.7, 0.3, -0.07); s.still(L('?', 2.3, C.green, { seed: 3 }), -1.75, -3.5, 0.75, 0.07); s.still(L('?', 2.3, C.goldDk, { seed: 9 }), 1.75, -3.5, 0.85, -0.07); });
  // 3 true or false
  slide((s) => { back(s, '#7fb5a4', 'stripe'); s.still(rect(3.9, 4.3, C.green, { th: 0.1, seed: 3, r: 0.12 }), -2.1, -2.7, 0.1, 0.03); s.still(rect(3.9, 4.3, RED, { th: 0.1, seed: 8, r: 0.12 }), 2.1, -2.8, 0.2, -0.03); s.still(poly([[-1.2, 0.1], [-0.75, 0.5], [-0.25, -0.1], [0.95, 1.25], [1.35, 0.85], [-0.25, -0.95]], C.snow, { th: 0.12, seed: 4 }), -2.15, -2.8, 0.4, 0.03); const bar = (r) => at(rect(0.55, 2.7, C.snow, { th: 0.1, seed: 6 }), 0, 0, 0, r); s.still(group(bar(0.785), bar(-0.785)), 2.1, -2.8, 0.45, -0.03); });
  // 4 spot the scam
  slide((s) => { back(s, '#a8503f', 'stripe'); s.still(X.phone(6.2, { seed: 3, screen: C.snow }), 0, -3.0, 0.2, 0.05); s.still(tag('act now!', 0.72, C.gold, 5), 0.1, -1.7, 1.0, -0.05); s.still(tag('pay first', 0.66, C.snow, 6), -0.5, -3.1, 1.1, 0.04); s.still(poly([[-1.05, -0.8], [1.05, -0.8], [0, 1.05]], C.gold, { th: 0.12, seed: 8 }), 2.5, -4.1, 1.4, -0.06); s.still(L('!', 1.15, C.night, { seed: 4, th: 0.06 }), 2.5, -4.78, 1.6, -0.06); });
  // 5 things parents say
  slide((s) => { back(s, CREAM, 'block', '#8a5a2c'); s.still(toran(), 0, 6.1, -0.4); s.who('mom', -1.75, -2.9, 0.98, 0.2, [[0, { mouth: 'grin', wide: 0.3, lift: 0.4, lx: 0.6 }]]); s.who('dad', 1.85, -2.9, 0.98, 0.1, [[0, { mouth: 'flat', lift: 0.3, lx: -0.6 }]]); });
  // 6 Angad explains: a microphone on a table
  slide((s) => { back(s, C.mint, 'stripe', C.deep); s.still(group(rect(0.32, 2.6, C.night, { th: 0.12, seed: 4 }), at(rect(2.3, 0.4, C.night, { th: 0.2, seed: 5, r: 0.15 }), 0, -1.35, 0.02)), 0, -3.4, 2.0); s.still(rect(1.75, 2.7, C.goldDk, { th: 0.24, seed: 7, r: 0.85 }), 0, -1.7, 2.2); for (let i = 0; i < 4; i++) s.still(rect(1.2, 0.13, '#7d4f1c', { th: 0.04, seed: 20 + i, r: 0.05 }), 0, -0.95 - i * 0.42, 2.48); s.still(rect(1.95, 0.32, C.night, { th: 0.12, seed: 8, r: 0.1 }), 0, -2.6, 2.4); });
  // 7 how to
  slide((s) => { back(s, '#7fb5a4', 'stripe', C.night); [[-2.7, 0.08, '1', C.green], [0, -0.02, '2', C.goldDk], [2.7, -0.07, '3', C.deep]].forEach(([x, r, q, c], i) => { s.still(rect(2.5, 3.5, C.snow, { th: 0.07, seed: 50 + i, r: 0.1 }), x, -2.6 - 0.2 * (i % 2), 1.9 + 0.1 * i, r); s.still(L(q, 2.1, c, { seed: 5 + i }), x, -3.4 - 0.2 * (i % 2), 2.2 + 0.1 * i, r); }); });
  // 8 checklist
  slide((s) => { back(s, C.green, 'stripe'); s.still(rect(5.1, 6.0, '#8a5a2c', { th: 0.14, seed: 4, r: 0.16 }), 0, -3.0, 0.1, 0.02); s.still(page(5, true), 0, -3.0, 0.4, 0.02); s.still(rect(1.9, 0.6, C.gold, { th: 0.16, seed: 6, r: 0.12 }), 0, -0.1, 0.6, 0.02); });
  // 9 countries
  slide((s) => { back(s, CREAM, 'rays', '#8a5a2c'); s.still(X.house(), -1.6, -1.95, 0.6, 0.02, 0.92); s.still(suitcase(), 2.2, -3.0, 2.2, -0.05, 0.98); });
  // 10 one number
  slide((s) => { back(s, C.mint2, 'rays', '#8a5a2c'); pile(s, 0, -4.4, 2.0, 120, 4.3); s.still(X.bill(3.2, { seed: 3 }), -1.6, -2.2, 1.9, 0.16); s.still(X.bill(3.2, { seed: 8 }), 1.7, -2.0, 1.95, -0.12); });
  // 11 side by side
  slide((s) => { back(s, C.pale, 'stripe', C.deep); const bank = group(poly([[-1.5, 0.6], [1.5, 0.6], [0, 1.45]], C.deep, { th: 0.1, seed: 4 }), ...[-1.05, -0.35, 0.35, 1.05].map((x, i) => at(rect(0.32, 1.3, C.mid, { th: 0.08, seed: 5 + i }), x, -0.1, 0.02)), at(rect(3.0, 0.28, C.deep, { th: 0.12, seed: 9 }), 0, -0.85, 0.03)); s.still(rect(3.8, 4.2, C.snow, { th: 0.07, seed: 12, r: 0.1 }), -2.15, -2.75, 1.9, 0.03); s.still(rect(3.8, 4.2, C.snow, { th: 0.07, seed: 14, r: 0.1 }), 2.15, -2.75, 1.9, -0.03); s.still(bank, -2.15, -2.8, 2.1, 0.03, 1.02); const ph = X.phone(3.3, { seed: 3, screen: C.mint }); ph.add(at(rect(0.95, 0.32, C.green, { r: 0.1, th: 0.03 }), 0, -0.95, 0.22)); s.still(ph, 2.15, -2.75, 2.1, -0.03); });
  // 12 the weekly long video, 13 a clip from it: a clapperboard
  const clap = (s, x, y, z, k0) => s.still(group(rect(5.2, 3.5, C.night, { th: 0.12, seed: 4, r: 0.12 }), ...[0, 1, 2, 3, 4].map((i) => at(poly([[-0.5, -0.36], [0.1, -0.36], [0.5, 0.36], [-0.1, 0.36]], C.snow, { th: 0.05, seed: 9 + i }), -2.05 + i * 1.03, 1.35, 0.12)), at(group(rect(5.2, 0.75, C.night, { th: 0.14, seed: 6, r: 0.08 }), ...[0, 1, 2, 3, 4].map((i) => at(poly([[0.5, -0.36], [-0.1, -0.36], [-0.5, 0.36], [0.1, 0.36]], C.snow, { th: 0.05, seed: 19 + i }), -2.05 + i * 1.03, 0, 0.13))), 0.12, 2.55, 0.05, 0.13), at(rect(4.3, 0.12, '#4c6a62', { th: 0.03, seed: 8 }), 0, 0.3, 0.12), at(rect(3.4, 0.12, '#4c6a62', { th: 0.03, seed: 9 }), -0.45, -0.5, 0.12)), x, y, z, 0.03, k0);
  slide((s) => { back(s, C.gold, 'rays', '#8a5a2c'); clap(s, 0, -3.1, 2.0, 1.12); });
  slide((s) => { back(s, C.mint, 'rays', C.deep); [-2.75, 0, 2.75].forEach((x, i) => { s.still(rect(2.35, 4.1, C.night, { th: 0.1, seed: 60 + i, r: 0.16 }), x, -2.85 + 0.15 * (i % 2), 1.9, [0.06, 0, -0.06][i]); s.still(poly([[-0.45, -0.6], [0.65, 0], [-0.45, 0.6]], i === 1 ? C.gold : C.snow, { th: 0.08, seed: 70 + i }), x, -2.8 + 0.15 * (i % 2), 2.2, [0.06, 0, -0.06][i], 1.1); }); });
  // 14 Remmy, 15 the app
  slide((s) => { back(s, C.green, 'stripe'); remmy(s, 0, -2.9, 1.0, 2.1); });
  slide((s) => { back(s, C.mint, 'stripe'); const ph = X.phone(7.4, { seed: 3, screen: C.snow }); ph.add(at(rect(2.7, 0.85, C.green, { r: 0.12, th: 0.03 }), 0, 2.4, 0.22), ...[0, 1, 2, 3].map((i) => at(rect(2.7, 0.72, i ? '#e4ede8' : C.gold, { r: 0.12, th: 0.03, seed: 80 + i }), 0, 1.3 - i * 0.95, 0.22))); s.still(ph, 0, -3.5, 0.2, -0.04); });
  shot(16, 18, (s) => s.still(wall(C.mint), 0, 0, 0));
  return { pickAt: 99, badge: '', note: null };
}
