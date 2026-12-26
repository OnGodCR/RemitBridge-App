// The ending for the word videos: the app's glossary. A long paper list gets pulled out of the phone, three stiff words get turned over to
// what they mean, and the last slip turns over to our name. Used by every word of the week, so no word here is the week's own.
// The words and what they mean are the app's (mobile/src/data/glossary.ts): the list in its order, the backs in its own words, cut short.
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const [apple, google] = await Promise.all(['../../site/app-store-badge.svg', '../../site/google-play-badge.png'].map(img));
const LIST = ['Remittance', 'Corridor', 'Mid-market rate', 'Exchange-rate markup', 'Transfer fee', 'Total cost', 'Provider', 'Sender', 'Recipient', 'Cash pickup', 'Bank deposit', 'Mobile money', 'Settlement', 'Payment rails', 'SWIFT', 'Correspondent bank'];
export function tell(k) {
  const { THREE, C, p, mix, rnd, ease, FPS, rect, oval, print, group, at, T, X, L, wall, tag, w, shot, ding, makeRemmy, END } = k;
  const G = '#14705a', CREAM = '#f3ecd8', step = (t) => Math.floor(t * FPS + 1e-6) / FPS;
  const wood = () => print(11, 19, (g) => { for (let i = 0; i < 34; i++) { g.strokeStyle = `rgba(90,52,20,${0.1 + 0.1 * rnd(i)})`; g.lineWidth = 0.03 + 0.03 * rnd(i + 4); g.beginPath(); for (let x = 0; x <= 11; x += 0.25) g.lineTo(x, i * 0.57 + 0.12 * Math.sin(x * 0.9 + i * 1.7) + 0.05 * Math.sin(x * 2.3 + i)); g.stroke(); } g.fillStyle = 'rgba(70,40,14,.45)'; [4.3, 9.4, 14.6].forEach((y) => g.fillRect(0, y, 11, 0.05)); }, { color: '#c99c63', px: 110, seed: 21, th: 0.02, wob: 0.01 });
  // A slip with a front and a back, turned over by its top edge. turn(0) is the front, turn(1) the back.
  const slip = (front, back) => { const g = new THREE.Group(); back.rotation.x = Math.PI; back.position.z = -0.02; g.add(front, back); g.userData.turn = (u) => { g.rotation.x = -Math.PI * u; }; return g; };
  const flip = (s, o, x, y, z, rz, t0, d = 0.33) => { const box = group(o); s.still(box, x, y, z, rz); s.u.push((t) => { const u = ease.io(p(step(t), t0, t0 + d)); o.userData.turn(u); o.position.z = Math.sin(u * Math.PI) * 1.2; }); ding(t0, 'flip', 1.1); ding(t0 + d, 'thump', 0.7); return box; };
  const rules = (g, W, H) => { g.fillStyle = C.mid; g.fillRect(0, 0.14, W, 0.03); g.fillRect(0, 0.23, W, 0.03); g.fillRect(0, H - 0.2, W, 0.03); g.globalAlpha = 0.7; g.fillRect(0.3, 0.4, 1.5, 0.04); g.fillRect(0.3, 0.5, 1.0, 0.04); g.fillRect(W - 2.0, 0.4, 1.7, 0.04); g.globalAlpha = 1; };

  // 1. The phone, and the list that keeps coming out of it.
  shot(0, w(9), (s) => { s.still(wall('#c5dfd2', 'stripe'), 0, 0, -0.6); const H = 14.4, W = H * 0.462;
    const ph = X.phone(H, { seed: 5, screen: '#f6faf7' }); ph.add(at(print(W * 0.985, H * 0.985, (g) => { T(g, 'Glossary', 0.75, 1.55, 0.84, { c: C.ink }); }, { color: '#f6faf7', r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 150 }), 0, 0, 0.2)); s.put(ph, [[0, { x: 0, y: -3.0, z: 0, rz: 0.012 }]]);
    const row = 1.62, N = LIST.length, len = N * row + 0.3, list = print(5.9, len, (g) => { LIST.forEach((q, i) => { let z = 0.66; g.font = `800 ${z}px PJ`; const a = g.measureText(q).width; if (a > 5.2) z *= 5.2 / a; T(g, q, 0.35, 0.98 + i * row, z, { c: G }); g.fillStyle = '#d5e3db'; g.fillRect(0.35, 1.42 + i * row, 5.2, 0.035); }); }, { color: C.snow, px: 90, seed: 14, th: 0.03, r: 0.02 });
    const y0 = 1.55 - len / 2; s.put(list, (o, t) => { const f = step(t), u = ease.io(p(f, 0.32, w(9) + 0.12)); o.position.set(0.03 * Math.sin(f * 9), y0 + u * 12.5, 0.32); o.rotation.z = 0.012 + 0.006 * Math.sin(f * 7); }); ding(0.35, 'slide', 1); [5, 6, 7].forEach((i) => ding(w(i) + 0.05, 'flip', 0.6));
    // her hand has the top of it and doesn't stop pulling
    const skin = '#a9714a', hand = group(at(rect(1.5, 9, C.gold, { r: 0.3, th: 0.18, seed: 71 }), 0, 5.6), at(oval(0.95, 1.0, skin, { th: 0.18, seed: 72 }), 0, 0.75, 0.02), ...[-0.55, -0.18, 0.2, 0.56].map((x, i) => at(rect(0.38, 1.15, skin, { r: 0.18, th: 0.16, seed: 73 + i }), x, -0.1, 0.06, x * 0.12))); s.put(hand, (o, t) => { const f = step(t), u = ease.io(p(f, 0.32, w(9) + 0.12)); o.position.set(2.5, 1.6 + u * 12.5, 0.6); o.rotation.z = -0.12; }); });
  // 2. Turned over, one at a time.
  const WORDS = [['KYC', ['identity checks'], 1.0], ['INTERMEDIARY BANK', ['a bank in', 'the middle'], 0.98], ['RECIPIENT', ['the person', 'the money is for'], 0.98]], SW = 7.9, SH = 2.75;
  const hard = (str, sd) => { const l0 = L(str, 1, C.deep, { seed: sd, th: 0.05 }), size = Math.min(1.02, 6.9 / l0.userData.w), l = L(str, size, C.deep, { seed: sd, th: 0.05 }), y = 1.42 / (0.73 * size); l.scale.y = y; l.position.set(0, -0.93, 0.07); return group(print(SW, SH, (g) => rules(g, SW, SH), { color: C.snow, th: 0.05, seed: sd + 1, r: 0.02 }), l); };
  const plain = (rows, size, sd) => print(SW, SH, (g) => rows.forEach((r, i) => X.pen(g, r, SW / 2, rows.length > 1 ? 1.12 + i * 1.05 : 1.7, size, { a: 'center', c: C.ink, seed: sd + i })), { color: C.gold, th: 0.05, seed: sd + 2, r: 0.02 });
  shot(w(9), w(14), (s) => { s.still(wood(), 0, 0, -0.6); WORDS.forEach(([a, b, z], i) => { const box = flip(s, slip(hard(a, 90 + i * 17), plain(b, z, 30 + i * 5)), 0, 0, 0, 0, [2.44, 2.8, 3.12][i]), rz = [0.02, -0.018, 0.012][i], y = 5.15 - i * 3.0; const t = w(9) + i * 0.07; s.put(box, [[t, { x: i % 2 ? 9 : -9, y, z: 0.2 + i * 0.03, rz: rz * 8 }], [t + 0.17, { x: 0, rz }]]); ding(t + 0.1, 'slide', 0.7); }); });
  // 3. One more slip, and it's us.
  shot(w(14), END + 1, (s) => { const t0 = w(14); s.still(wood(), 0, 0, -0.6); const CW = 8.2, CH = 4.9;
    const rm = makeRemmy(); X.clay(rm); s.put(rm, (m, t) => { const f = step(t), u = ease.out(p(f, w(19) - 0.1, w(19) + 0.12)); m.visible = u > 0; m.position.set(-2.3, mix(3.2, 6.0, u) + (f > w(27) ? Math.abs(Math.sin((f - w(27)) * 6)) * 0.22 : 0), 0.35); m.scale.setScalar(1.15); m.rotation.set(-0.05, 0.2, 0.05 * Math.sin(f * 3)); m.userData.pose({ lx: 0.4, ly: f < w(24) ? 0.2 : -0.8, wink: f > w(28) + 0.2 && f < w(28) + 0.6 ? 1 : 0, shades: -1, sx: 1, sy: 1 }); });
    const back = group(rect(CW, CH, CREAM, { th: 0.06, seed: 52, r: 0.03 }), at(X.mark(0.056, C.green), 0, 1.0, 0.07), at(L('RemitBridge', 0.86, C.green, { seed: 7, th: 0.09 }), 0, -1.3, 0.07)), front = print(CW, CH, (g) => { rules(g, CW, CH); g.fillStyle = C.mid; for (let i = 0; i < 4; i++) g.fillRect(0.5, 1.5 + i * 0.75, CW - 1, 0.04); }, { color: C.snow, th: 0.05, seed: 51, r: 0.03 });
    const c = flip(s, slip(front, back), 0, 0, 0, 0, w(15), 0.33); s.put(c, [[t0, { x: 0, y: 2.75, z: 1.1, rz: 0.03 }], [w(15) + 0.33, { rz: -0.012 }]]); ding(w(16) + 0.1, 'bell', 0.6);
    s.pop(tag("it's free", 0.8, C.gold, 8), w(19), { x: 1.95, y: 0.1, z: 1.9, rz: 0.06 });
    const badge = (i, x, y, a, b, h) => rect(h * a / b, h, '#000000', { map: X.badgeTex(i, x, y, a, b), r: 0.14, th: 0.05, wob: 0.006, core: 0.1 });
    s.pop(badge(apple, 0, 0, apple.naturalWidth, apple.naturalHeight, 1.45), w(24), { x: 0, y: -1.75, z: 0.5, rz: 0.014 }); s.pop(badge(google, 41, 41, 564, 168, 1.45), w(27), { x: 0, y: -3.55, z: 0.5, rz: -0.012 }); ding(w(24) + 0.1, 'thump', 0.7); ding(w(27) + 0.1, 'thump', 0.7); });
  return { pickAt: END + 2, badge: '', quiet: [[w(14) - 0.07, END + 1]] };
}
