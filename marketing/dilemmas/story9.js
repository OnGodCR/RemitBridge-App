// Story 9: "The prize you have to pay for" (2026-12-26). A message gets typed, everybody is happy, and then it wants $200 first.
// No countdown and no A or B: the pause after "where's the scam?" is the game, and the magnifying glass does the looking.
export function tell(k) {
  const { THREE, C, TAU, p, mix, rnd, rect, disc, oval, poly, cut, print, group, at, X, T, WHO, wall, table, windowPane, tag, phoneBack, L, w, e, talk, ding, shot, inHand, US, INDIA, EAR, CHEST, SHRUG, END, FPS } = k;
  const RED = '#a83c2e', DUST = '#efe3c6';
  WHO.prizeman = { skin: '#c39469', hair: '#2b211b', style: 'short', top: RED, collar: C.gold, stache: '#2b211b', seed: 9 };

  // ---- props ----
  const buck = (i, r = 0.42) => group(disc(r, C.gold, { th: 0.08, seed: 40 + i }), at(disc(r * 0.8, '#f3cd7f', { th: 0.02, seed: 50 + i }), 0, 0, 0.08), at(L('$', r * 0.92, C.goldDk, { seed: 60 + i, th: 0.03 }), 0, -r * 0.35, 0.1)); // plain: ours has our logo on it
  const trophy = () => group(at(rect(1.9, 0.5, C.deep, { th: 0.2, seed: 1 }), 0, -1.75), at(rect(0.4, 0.9, C.goldDk, { th: 0.1, seed: 2 }), 0, -1.1, 0.02), at(cut(ring(0.62, 0.42), C.goldDk, { th: 0.08, seed: 3 }), -1.05, 0.45, 0), at(cut(ring(0.62, 0.42), C.goldDk, { th: 0.08, seed: 4 }), 1.05, 0.45, 0), at(poly([[-1.15, 1.35], [1.15, 1.35], [0.95, 0.1], [0.45, -0.65], [-0.45, -0.65], [-0.95, 0.1]], C.gold, { th: 0.16, seed: 5 }), 0, 0, 0.1), at(L('1', 1.0, C.goldDk, { seed: 6, th: 0.05 }), 0, -0.1, 0.28));
  function ring(a, b) { const s = new THREE.Shape(); s.absellipse(0, 0, a, a, 0, TAU); const h = new THREE.Path(); h.absellipse(0, 0, b, b, 0, TAU, true); s.holes.push(h); return s; }
  const lens = () => group(at(rect(0.42, 2.7, C.deep, { r: 0.18, th: 0.16, seed: 7 }), 1.75, -2.35, 0, 0.62), cut(ring(1.5, 1.2), C.deep, { th: 0.16, seed: 8, div: 40 }), at(cut(ring(1.36, 1.2), C.gold, { th: 0.04, seed: 9, div: 40 }), 0, 0, 0.17));
  const arrow = (c, seed = 3) => poly([[-1.5, 0.32], [0.35, 0.32], [0.35, 0.8], [1.5, 0], [0.35, -0.8], [0.35, -0.32], [-1.5, -0.32]], c, { th: 0.1, seed });
  const moth = () => { const g = new THREE.Group(), wings = [-1, 1].map((q) => { const a = new THREE.Group(); a.add(at(oval(0.42, 0.3, '#cbb98f', { th: 0.03, seed: 11 + q }), q * 0.36, 0.14, 0, q * 0.4), at(oval(0.28, 0.2, '#b9a577', { th: 0.03, seed: 14 + q }), q * 0.27, -0.18, 0.02, -q * 0.4)); g.add(a); return a; }); g.add(at(oval(0.09, 0.32, '#6b5a3a', { th: 0.06, seed: 17 }), 0, 0, 0.06)); g.userData.wings = wings; return g; };
  const screen = (s, h = 17.2) => { const ph = X.phone(h, { seed: 3, screen: '#e4efe9' }), W = h * 0.462; ph.add(at(print(W * 0.98, 2.0, (g) => { g.fillStyle = C.deep; g.fillRect(0, 0, 9, 3); g.fillStyle = C.mid; g.beginPath(); g.arc(1.0, 1.15, 0.48, 0, TAU); g.fill(); T(g, '?', 1.0, 1.38, 0.68, { a: 'center', c: '#fff' }); T(g, 'Unknown number', 1.85, 1.38, 0.62, { c: '#fff' }); }, { color: C.deep, r: 0.3, th: 0.02, wob: 0.006, seed: 12 }), 0, h / 2 - 1.12, 0.2)); return ph; };
  const say = (W, H, seed, c = C.snow) => rect(W, H, c, { r: 0.4, th: 0.07, seed, wob: 0.02 });
  // Letters that land one after another, the way somebody would type them.
  const typed = (s, box, str, size, color, x, y, z, times, seed) => { const l = L(str, size, color, { seed, th: 0.09 }); l.position.set(x, y, z); box.add(l); l.children.forEach((c, i) => { const t = times(i), r0 = c.rotation.z; if (t > 0) ding(t, 'tap', 0.8); s.u.push((q) => { c.visible = q >= t - 1e-4; c.scale.setScalar(q < t + 0.09 && t > 0 ? 1.3 : 1); c.rotation.z = r0 + (q < t + 0.09 && t > 0 ? 0.2 : 0); }); }); return l; };

  // 1. The message, while it is being typed. The first three words are already there on the first frame.
  shot(0, w(4), (s) => {
    s.still(wall(C.mint, 'stripe'), 0, 0, -0.6); const ph = screen(s); s.put(ph, [[0, { x: 0, y: -2.0, z: 0, rz: 0.012 }]]);
    ph.add(at(say(7.2, 4.6, 21), 0, 3.6, 0.24)); typed(s, ph, 'You won', 1.12, C.ink, 0, 4.15, 0.36, () => 0, 5);
    typed(s, ph, '$10,000', 1.2, C.green, 0, 2.05, 0.36, (i) => 0.34 + i * 0.13, 9); ding(0.05, 'buzz', 0.8);
    for (let i = 0; i < 18; i++) { const q = i % 3 ? rect(0.34, 0.16, [C.gold, C.green, RED][i % 3], { th: 0.02, seed: i }) : disc(0.15, C.gold, { th: 0.02, seed: i }), a = rnd(i) * TAU, r = 3.2 + 2 * rnd(i + 30); s.put(q, [[1.3, { x: 0, y: 1, z: 1.0 }], [1.62, { x: Math.cos(a) * r * 0.85, y: 1.2 + Math.sin(a) * r, rz: a * 3 }], [w(4) + 1, { y: -0.6 + Math.sin(a) * r }]]); } ding(1.3, 'bell', 0.9);
    const dots = group(say(2.9, 1.3, 27), ...[-0.7, 0, 0.7].map((x, i) => at(disc(0.22, C.mid, { th: 0.05, seed: 28 + i }), x, 0, 0.1))); s.pop(dots, 1.75, { x: -2.05, y: -1.9, z: 0.5 }); // they aren't done
    s.u.push((t) => dots.children.slice(1).forEach((d, i) => { d.position.y = Math.floor(t * 6) % 3 === i ? 0.16 : 0; }));
  });
  // 2. He believes it for two seconds.
  shot(w(4), w(10), (s) => { US(s); s.who('you', -0.3, -1.2, 1.42, 0.2, [[w(4) - 0.4, { rs: 34, re: 122, ls: 14, le: 10, lx: 0.9, ly: -0.1, wide: 0.8, lift: 0.9, mouth: 'o' }], [w(7), { mouth: 'grin', ls: 150, le: 18, ly: 0.2, lx: 0 }], [w(9), { ls: 14, le: 10, lx: -0.9, ly: -0.1, mouth: 'side', wide: 0, lift: 0.5, tilt: -5 }]], undefined, inHand(1, phoneBack(), 0.1)); s.pop(tag('$10,000!', 0.95, C.gold, 4), w(4) + 0.12, { x: -1.3, y: 5.0, z: 0.9, rz: 0.06 }); });
  // 3. The second message, and the hand that comes with it.
  shot(w(10), w(21), (s) => {
    s.still(wall(C.mint, 'stripe'), 0, 0, -0.6); const ph = screen(s); s.put(ph, [[w(10), { x: 0, y: -2.0, z: 0, rz: -0.01 }]]);
    ph.add(at(say(7.2, 1.5, 22), 0, 5.45, 0.24), at(L('You won $10,000', 0.57, C.green, { seed: 5, th: 0.06 }), 0, 5.2, 0.36));
    const b = say(7.2, 4.5, 23, C.snow), two = group(b); s.put(two, [[w(11), { x: 0, y: -7, z: 0.3 }], [w(11) + 0.25, { y: 0.25 }]]); ding(w(11), 'buzz', 0.9);
    s.pop(L('just send', 0.8, C.ink, { seed: 8, th: 0.08 }), w(12), { x: -1.0, y: 1.15, z: 0.5 }); s.pop(L('$200', 1.75, RED, { seed: 10, th: 0.12 }), w(14), { x: -0.5, y: -1.45, z: 0.5, rz: 0.02 }); ding(w(14) + 0.1, 'thump', 1.1);
    s.pop(tag('first', 0.95, C.gold, 6), w(17), { x: 2.6, y: 1.55, z: 1.0, rz: 0.1 });
    // the arm: out of the phone, palm up, fingers asking for it
    const arm = group(at(rect(1.5, 6.4, RED, { r: 0.4, th: 0.14, seed: 31 }), 0, -3.4), at(rect(1.7, 0.6, C.gold, { th: 0.16, seed: 32 }), 0, -0.35, 0.05), at(oval(0.85, 0.75, '#c39469', { th: 0.14, seed: 33 }), 0, 0.5, 0.02)); const fingers = [-0.6, -0.2, 0.2, 0.6].map((x, i) => { const f = at(rect(0.36, 1.05, '#c39469', { r: 0.17, th: 0.12, seed: 34 + i }), x, 1.35, 0.03, -x * 0.25); arm.add(f); return f; }); arm.add(at(rect(0.4, 0.95, '#c39469', { r: 0.18, th: 0.12, seed: 39 }), -1.0, 0.65, 0.05, 0.9));
    s.put(arm, [[w(16) - 0.1, { x: 2.7, y: -11, z: 1.7, rz: 0.22, s: 1.05 }], [w(16) + 0.2, { y: -5.7 }]]); ding(w(16), 'slide'); s.u.push((t) => { const on = t > w(17) && Math.floor((t - w(17)) / 0.17) % 2 === 1; fingers.forEach((f) => { f.scale.y = on ? 0.62 : 1; f.position.y = on ? 1.17 : 1.35; }); });
  });
  // 4. Where's the scam? Three things on the table, and a second or two to pick one.
  const T3 = [[-0.0, 4.75], [-1.9, 1.75], [1.75, 0.4]];
  const lay = (s, red) => { s.still(wall(C.gold, 'rays'), 0, 0, -0.6); s.still(group(at(say(7.0, 2.1, 24), 0, 0.42, -0.1), L('You won!', 1.02, C.green, { seed: 6, th: 0.1 })), T3[0][0], T3[0][1], 0.1, -0.03); s.still(trophy(), T3[1][0] - 0.35, T3[1][1] - 0.7, 0.2, 0.06, 1.05); return red; };
  shot(w(21), w(26), (s) => { lay(s); s.still(group(at(say(4.3, 2.0, 26), 0, 0.5, -0.1), L('$200', 1.12, C.ink, { seed: 10, th: 0.1 })), T3[2][0], T3[2][1] - 0.7, 0.2, 0.05);
    s.put(lens(), [[w(21), { x: 8, y: 6, z: 1.6, rz: 0.2 }], [w(21) + 0.35, { x: -0.6, y: 5.2, rz: 0 }], [w(23) + 0.1, {}], [w(23) + 0.4, { x: -2.2, y: 1.6 }], [w(25), {}], [w(25) + 0.3, { x: 0.4, y: 3.0, rz: 0.06 }], [w(25) + 0.62, { x: -0.2, y: 3.4 }]]); ding(w(21), 'slide'); ding(w(23) + 0.1, 'slide', 0.7); ding(w(25), 'slide', 0.7); });
  shot(w(26), w(29), (s) => { lay(s); s.still(group(at(say(4.3, 2.0, 26, RED), 0, 0.5, -0.1), L('$200', 1.12, C.snow, { seed: 10, th: 0.1 })), T3[2][0], T3[2][1] - 0.7, 0.2, 0.05, 1.12);
    s.put(lens(), [[w(26), { x: -0.2, y: 3.4, z: 1.6, rz: 0.05 }], [w(28) - 0.05, { x: 1.75, y: 0.4, rz: -0.02, s: 1.45 }]]); ding(w(28), 'thump', 1.3); s.zoomAt = [w(28) + 0.12, { x: 1.2, y: 0.5, zoom: 1.32 }]; });
  // 5. Which way the money goes.
  const desk = (s) => { s.still(wall(C.mint2, 'stripe'), 0, 0, -0.6); s.still(table(C.deep), 0, 0, 0.9); s.still(tag('them', 0.72, C.snow, 3), -2.6, 4.45, 0.5, 0.05); s.still(tag('you', 0.72, C.snow, 4), 2.55, 4.45, 0.5, -0.04); };
  const flow = (s, t0, from, to, n = 5) => { for (let i = 0; i < n; i++) { const t = t0 + i * 0.13, y = -1.4 + 0.35 * rnd(i + 3); s.put(buck(i, 0.46), [[t, { x: from, y, z: 1.6 + i * 0.05, rz: 0 }], [t + 0.36, { x: to + (i % 3 - 1) * 0.62, y: -1.85 + Math.floor(i / 3) * 0.55, rz: rnd(i) - 0.5 }]]); ding(t + 0.33, 'clink', 0.8); } };
  shot(w(29), w(38), (s) => { desk(s);
    s.who('prizeman', -2.3, -0.75, 0.98, 0.2, [[w(29) - 0.4, { ls: 10, le: 8, rs: 10, re: 8, mouth: 'smile', lx: 0.8 }], [w(35), { rs: 62, re: 20, mouth: 'grin', lift: 0.6 }]]);
    s.who('you', 2.4, -0.75, 0.98, 0.2, [[w(29) - 0.4, { lx: -0.8, mouth: 'smile', lift: 0.4 }], [w(33), { rs: 150, re: 14, mouth: 'grin', wide: 0.6 }], [w(36), { ls: 20, le: 30, rs: 10, re: 8, ly: -0.5 }]]);
    s.pop(trophy(), w(33), { x: 2.6, y: 6.2, z: 0.5, s: 0.55 }); s.put(arrow(C.green), [[w(35), { x: -6, y: 4.4, z: 0.8, s: 0.72 }], [w(35) + 0.25, { x: 0.05, rz: 0.02 }]]); ding(w(35), 'whoosh', 0.8); flow(s, w(36) - 0.1, -2.6, 2.4); });
  shot(w(38), w(42), (s) => { desk(s);
    s.who('prizeman', -2.3, -0.75, 0.98, 0.2, [[w(38) - 0.4, { rs: 40, re: 10, ls: 10, le: 8, lx: 0.8, mouth: 'smile', lift: 0.7, tilt: 5 }], [w(41), { mouth: 'grin', ly: -0.6 }]]);
    s.who('you', 2.4, -0.75, 0.98, 0.2, [[w(38) - 0.4, { ls: 45, le: 20, lx: -0.8, mouth: 'flat', ly: -0.4 }], [w(39), { tiltB: 0.7, mouth: 'side', wide: 0.3 }]]);
    const a = arrow(RED, 5); a.scale.x = -1; s.pop(group(a), w(38) + 0.02, { x: 0.05, y: 4.4, z: 0.8, s: 0.72 }); flow(s, w(38) + 0.1, 2.5, -2.4, 4);
    [0.75, -0.75].forEach((r, i) => s.pop(rect(2.9, 0.3, C.night, { th: 0.07, seed: 70 + i }), w(39) + i * 0.13, { x: 0.05, y: 4.4, z: 1.1 + i * 0.1, rz: r })); ding(w(39) + 0.1, 'thump', 1.1); });
  shot(w(42), w(48), (s) => { s.still(wall(C.gold, 'rays'), 0, 0, -0.6); s.still(group(rect(6.4, 7, C.snow, { th: 0.2, seed: 81 }), at(L('1', 2.0, C.goldDk, { seed: 82, th: 0.1 }), 0, 1.0, 0.2)), 0, -7.3, 1.2);
    s.who('you', 0, 0.15, 1.35, 0.2, [[w(42) - 0.4, { mouth: 'flat', lx: 0, ly: -0.2, ls: 10, le: 8, rs: 10, re: 8 }], [w(43), { ...SHRUG, mouth: 'side', lx: 0.7, lift: 0.7 }], [w(46), { lx: -0.6, tilt: -5, ly: -0.6 }]], undefined, (m) => { const g = group(at(rect(0.24, 2.0, RED, { th: 0.04, seed: 83 }), -0.42, 0.85, 0, 0.42), at(rect(0.24, 2.0, RED, { th: 0.04, seed: 84 }), 0.42, 0.85, 0, -0.42), at(disc(0.62, C.gold, { th: 0.1, seed: 85 }), 0, -0.25, 0.05), at(L('-$200', 0.29, C.ink, { seed: 86, th: 0.03 }), 0, -0.38, 0.17)); m.children[0].add(at(g, 0, -1.1, 0.3)); });
    s.pop(tag('winner?', 0.95, C.snow, 4), w(46), { x: -1.6, y: 5.7, z: 0.8, rz: 0.06 }); });
  // 6. He never entered anything, so the box is empty. Well, almost.
  shot(w(48), w(54), (s) => { s.still(wall(C.pale, 'rays'), 0, 0, -0.6); s.still(table(C.deep), 0, 0.6, 0);
    s.still(group(rect(5.2, 4.3, C.mid, { th: 0.3, seed: 90 }), at(rect(4.2, 1.7, C.snow, { th: 0.04, seed: 91 }), 0, 0, 0.3, 0.02), at(L('ENTRIES', 0.78, C.deep, { seed: 92, th: 0.05 }), 0, -0.3, 0.36, 0.02)), 0, 0.2, 0.8);
    s.still(rect(4.7, 0.9, C.night, { th: 0.02, seed: 93 }), 0, 2.35, 0.5);
    const lid = group(rect(5.7, 0.75, C.deep, { th: 0.36, seed: 94 }), at(rect(1.9, 0.17, C.night, { th: 0.02, seed: 95 }), 0, 0.05, 0.37)); s.put(lid, [[w(48), { x: 0, y: 2.55, z: 0.9 }], [w(51), {}], [w(51) + 0.3, { x: -8.5, y: 6.4, rz: 1.1 }]]); ding(w(51), 'flip');
    const m = moth(); s.put(m, (o, t) => { const f = Math.floor(t * FPS) / FPS, u = p(f, w(52), w(54)); o.visible = f >= w(52); o.position.set(0.3 + Math.sin(u * 7) * 1.1 * u + u * 1.2, 2.3 + u * 4.0, 1.4); o.rotation.z = Math.sin(f * 7) * 0.3; o.scale.setScalar(1.5); const fl = Math.floor(f * FPS) % 2 ? 0.45 : 1; m.userData.wings.forEach((q) => { q.scale.x = fl; }); }); ding(w(52) + 0.1, 'flip', 0.5); ding(w(53), 'flip', 0.4);
    s.pop(tag('nothing in here', 0.62, C.gold, 5), w(53), { x: -1.0, y: 5.6, z: 0.7, rz: -0.04 }); });
  shot(w(54), w(64), (s) => { US(s); s.who('you', 0, 0.35, 1.12, 0.1, [[w(54) - 0.4, { lx: 0, ly: -0.8, mouth: 'flat', tiltB: -0.4 }], [w(56), { ...SHRUG, mouth: 'side', lift: 0.6 }], [w(59), { ls: 10, le: 8, rs: 10, re: 8, wide: 0.6, mouth: 'o', shrug: 0 }], [w(63), { mouth: 'flat', wide: 0, lift: 0, tiltB: 0.3 }]]);
    s.still(group(rect(3.6, 2.5, C.gold, { th: 0.3, seed: 100 }), at(rect(0.55, 2.5, RED, { th: 0.04, seed: 101 }), 0, 0, 0.3)), 0, -1.95, 1.3); s.still(rect(3.3, 0.5, C.night, { th: 0.02, seed: 102 }), 0, -0.75, 1.2);
    const jar = group(rect(1.5, 1.9, '#cfe6dd', { r: 0.3, th: 0.1, seed: 103 }), at(rect(1.4, 0.4, RED, { th: 0.14, r: 0.08, seed: 104 }), 0, 1.05), at(X.pickle(), -0.25, -0.35, 0.12, 0, 1.2), at(X.pickle(), 0.3, -0.45, 0.12, 1, 1.2), at(tag('pickle', 0.36, C.snow, 8), 0, 0.35, 0.2, -0.04)); s.put(jar, [[w(61), { x: 0, y: -1.6, z: 1.25 }], [w(63) - 0.08, {}], [w(63) + 0.12, { x: -2.5, y: 1.9, rz: 0.09, s: 1.35 }]]); ding(w(63), 'clink', 1.2);
    s.put(group(rect(4.0, 0.7, C.goldDk, { th: 0.34, seed: 105 }), at(rect(0.55, 0.7, RED, { th: 0.04, seed: 106 }), 0, 0, 0.34), at(oval(0.55, 0.3, RED, { th: 0.1, seed: 107 }), -0.5, 0.5, 0.1, 0.4), at(oval(0.55, 0.3, RED, { th: 0.1, seed: 108 }), 0.5, 0.5, 0.1, -0.4)), [[w(54), { x: 0, y: -0.6, z: 1.5 }], [w(59), {}], [w(59) + 0.25, { x: 2.9, y: 0.9, rz: -0.9 }]]); ding(w(59), 'flip', 0.8); });
  // 7. Mom gets one.
  shot(w(64), w(72), (s) => { INDIA(s); s.who('mom', -0.3, -1.3, 1.36, 0.2, [[w(64) - 0.4, { rs: 34, re: 122, ls: 12, le: 8, lx: 0.9, ly: -0.1, mouth: 'smile', lift: 0.4 }], [w(68), { wide: 0.8, lift: 0.9, mouth: 'grin', ls: 24, le: 98 }]], undefined, inHand(1, phoneBack(), 0.1)); s.pop(group(say(6.0, 1.5, 28), at(L('You won!!', 0.85, C.green, { seed: 6, th: 0.07 }), 0, -0.3, 0.08)), w(68), { x: 0.6, y: 4.6, z: 0.9, rz: 0.04 }); ding(w(68), 'buzz', 0.9); });
  shot(w(72), w(82), (s) => { s.still(wall(C.mint, 'stripe'), 0, 0, -0.6); s.still(windowPane(false), -2.6, 4.2, -0.5);
    s.who('you', -2.25, -0.9, 1.08, 0.2, [[w(72) - 0.4, { ...EAR, rs: 128, re: 98, lx: 0.5, mouth: 'smile' }], [w(75), { ls: 40, le: 100, tiltB: 0.3, lift: 0.3 }], [w(79), { lx: 0.8, tilt: 4 }]], talk(75, 81), inHand(1, phoneBack(), 0.1));
    const half = group(at(wall('#f1dfb4', 'block'), 5.6, 0, 0), at(rect(0.22, 19, C.snow, { th: 0.05, seed: 13, wob: 0.1 }), 0.08, 0, 0.1)); s.still(half, 0, 0, 0.75);
    s.who('mom', 2.1, -0.9, 1.0, 1.2, [[w(72) - 0.4, { ...EAR, lx: -0.5, mouth: 'grin', lift: 0.6 }], [w(76), { mouth: 'flat', wide: 0.3 }], [w(79), { mouth: 'o', wide: 0.7, tiltB: -0.6 }]], undefined, inHand(1, phoneBack(), 0.1));
    s.still(table(C.deep), 0, 0, 0.72); s.pop(group(say(5.6, 1.9, 29, RED), at(L('$200 first', 0.85, C.snow, { seed: 11, th: 0.08 }), 0, -0.3, 0.08)), w(77), { x: 0, y: 4.75, z: 1.9, rz: -0.03 }); [0.32, -0.32].forEach((q, i) => s.pop(rect(6.2, 0.34, C.night, { th: 0.07, seed: 72 + i }), w(79) + i * 0.13, { x: 0, y: 4.75, z: 2.2 + i * 0.1, rz: q })); ding(w(79) + 0.1, 'thump', 0.9); });
  // 8. The last page: the trophy, taped over.
  shot(w(82), END + 1, (s) => { s.still(wall(C.green, 'rays'), 0, 0, -0.6); s.still(trophy(), 0, 2.3, 0.2, 0.03, 2.75);
    const strip = (str, size, sd) => { const l = L(str, size, C.snow, { seed: sd, th: 0.1 }); return group(rect(l.userData.w + 1.0, size * 1.55, RED, { th: 0.08, seed: sd + 1, wob: 0.04 }), at(l, 0, -size * 0.36, 0.1)); };
    s.pop(strip('NOT A', 1.25, 110), w(83), { x: -0.4, y: 2.6, z: 1.3, rz: 0.07 }); ding(w(83) + 0.1, 'thump', 1.1); s.pop(strip('PRIZE', 1.4, 120), w(85), { x: 0.4, y: 0.45, z: 1.5, rz: -0.05 }); ding(w(85) + 0.1, 'thump', 1.3); ding(w(85), 'tear', 0.8); });
  return { pickAt: END + 2, badge: '', quiet: [[0, w(4) - 0.1], [w(83) - 0.05, END + 1]] };
}
