// The ending for the scam videos: the app's own scam check, answering the scam that was just on screen (Angad, 2026-12-25: "dont use
// the default outro every time. in this case, talk about the scam check tool on the app"). Every word on the phone is the real
// screen's (mobile/src/i18n/en.ts, scamCheck): the prize question is number 3 of 8, and a yes there scores 10 out of 10.
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const [apple, google] = await Promise.all(['../../site/app-store-badge.svg', '../../site/google-play-badge.png'].map(img));
export function tell(k) {
  const { THREE, C, p, mix, rnd, ease, FPS, rect, oval, poly, print, group, at, T, X, L, wall, tag, w, shot, ding, makeRemmy, END } = k;
  const RED = '#a83c2e', G = '#14705a', H = 15.2, W = H * 0.462;
  const torn = (y, color, seed, z) => { const top = []; for (let i = 0; i <= 40; i++) top.push([-5.6 + i * 0.28, y + 0.16 * Math.sin(i * 0.55 + seed) + 0.24 * (rnd(i * 3.3 + seed) - 0.5)]); const g = new THREE.Group(), down = [[5.6, -10], [-5.6, -10]]; g.add(at(poly([...top.map(([x, q]) => [x, q + 0.15]), ...down], C.snow, { th: 0.04, seed }), 0, 0, z), at(poly([...top, ...down], color, { th: 0.05, seed: seed + 1 }), 0, 0, z + 0.07)); return g; };
  const lines = (g, rows, x, y, size, o) => rows.forEach((r, i) => T(g, r, x, y + i * size * 1.3, size, o));
  // The app's screen: a green header, how far along you are, and one question at a time.
  const phone = (draw, seed = 5) => { const ph = X.phone(H, { seed, screen: '#f6faf7' }); ph.add(at(print(W * 0.985, H * 0.985, (g) => {
    g.fillStyle = G; g.fillRect(0, 0, W, 2.5); T(g, 'Scam check', 0.45, 1.75, 0.72, { c: '#fff' }); draw(g); }, { color: '#f6faf7', r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 150 }), 0, 0, 0.2)); return ph; };
  const progress = (g, n) => { T(g, `Question ${n} of 8`, 0.45, 3.35, 0.36, { w: 600, c: '#5b6f66' }); for (let i = 0; i < 8; i++) { g.fillStyle = i < n - 1 ? G : '#d5e3db'; g.fillRect(0.45 + i * 0.77, 3.62, 0.66, 0.11); } };
  const question = (n, risk, ask) => (g) => { progress(g, n); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0.3, 4.1, W - 0.75, 4.35, 0.3); g.fill(); T(g, risk, 0.6, 4.75, 0.34, { c: G }); lines(g, ask, 0.6, 5.5, 0.53, {}); };
  const answers = (ph) => ['Yes', 'I\u2019m not sure', 'No'].map((a, i) => { const b = group(rect(W - 0.95, 1.12, '#dcece3', { r: 0.26, th: 0.07, seed: 60 + i, wob: 0.01 }), at(L(a, 0.52, G, { seed: 64 + i, th: 0.03 }), 0, -0.19, 0.08)); b.position.set(0, -2.35 - i * 1.36, 0.24); ph.add(b); return b; });

  // 1. The tool, by name.
  shot(0, w(7), (s) => { s.still(wall(C.mint, 'rays'), 0, 0, -0.6);
    const ph = phone(question(1, 'Very high risk \u00b7 10/10', ['Were you asked to pay', 'with a gift card, crypto,', 'or a wire to someone', 'you\u2019ve never met?'])); answers(ph);
    s.put(ph, [[0, { x: 0.1, y: -7.2, z: 0.2, rz: 0.08 }], [0.3, { y: -3.4, rz: 0.02 }]]); ding(0, 'slide');
    s.pop(tag('scam check', 1.15, C.gold, 6), w(5), { x: 0, y: 6.1, z: 0.9, rz: -0.03 }); ding(w(5), 'thump', 0.9); });
  // 2. Eight questions, dealt out like cards. The prize one is the one that gets picked up.
  const NAMES = ['gift cards', 'rushed', 'a prize', 'only online', '"your bank"', 'overpaid', 'emergency', 'pass it on'];
  shot(w(7), w(18), (s) => { s.still(wall(C.green, 'rays'), 0, 0, -0.6);
    NAMES.forEach((q, i) => { const card = group(rect(3.75, 2.35, C.snow, { r: 0.18, th: 0.07, seed: 20 + i }), at(L(String(i + 1), 0.8, G, { seed: 30 + i, th: 0.05 }), -1.35, 0.15, 0.08), at(L(q, 0.46, C.ink, { seed: 40 + i, th: 0.03 }), 0, -0.75, 0.08));
      const t = w(7) + 0.05 + i * 0.13, x = i % 2 ? 2.05 : -2.05, y = 5.6 - Math.floor(i / 2) * 2.75, rz = (rnd(i + 5) - 0.5) * 0.1;
      s.put(card, [[t, { x: x * 3.4, y: y - 3, z: 0.2, rz: rz * 6 }], [t + 0.2, { x, y, rz }], ...(i === 2 ? [[w(13), {}], [w(13) + 0.25, { x: -0.1, y: 2.3, z: 2.0, rz: 0.03, s: 1.75 }]] : [])]); if (i % 2 === 0) ding(t + 0.12, 'flip', 0.5); }); ding(w(13) + 0.1, 'slide'); });
  // 3. The question itself, a thumb on yes, and what the app says back.
  shot(w(18), w(28), (s) => { s.still(wall(C.mint, 'stripe'), 0, 0, -0.6);
    const ph = phone(question(3, 'Very high risk \u00b7 10/10', ['Do you have to pay first', 'to get a prize, lottery', 'win, or inheritance?'])), bs = answers(ph); s.still(ph, 0, -0.5, 0.2, 0.01);
    const hit = w(27) + 0.12, on = group(rect(W - 0.95, 1.12, G, { r: 0.26, th: 0.09, seed: 60, wob: 0.01 }), at(L('Yes', 0.52, '#ffffff', { seed: 64, th: 0.03 }), 0, -0.19, 0.1)); on.position.set(0, -2.4, 0.25); ph.add(on); s.u.push((t) => { on.visible = t >= hit; bs[0].visible = t < hit; });
    const hand = group(at(rect(1.55, 7, C.mid, { r: 0.3, th: 0.16, seed: 71 }), 0, -5.2), at(oval(1.0, 1.15, '#a8744d', { th: 0.16, seed: 72 }), 0, -1.6, 0.03), at(rect(0.62, 2.1, '#a8744d', { r: 0.3, th: 0.15, seed: 73 }), -0.15, -0.35, 0.06, 0.06), at(rect(0.34, 0.42, '#d9b08c', { r: 0.14, th: 0.03, seed: 74 }), -0.17, 0.35, 0.22, 0.06));
    s.put(hand, [[w(22), { x: 5.5, y: -10, z: 1.5, rz: 0.4 }], [w(23), { x: 2.9, y: -6.4, rz: 0.28 }], [w(27) - 0.05, {}], [hit, { x: 1.3, y: -3.2, z: 1.3 }], [hit + 0.16, {}], [hit + 0.4, { x: 3.4, y: -8 }]]); ding(hit, 'thump', 0.7);
    s.pop(group(rect(7.6, 3.9, G, { r: 0.3, th: 0.12, seed: 80 }), at(L('Stop.', 1.15, '#ffffff', { seed: 81, th: 0.06 }), 0, 0.65, 0.13), at(L('Don\u2019t send', 0.7, '#ffffff', { seed: 82, th: 0.04 }), 0, -0.45, 0.13), at(L('anything yet.', 0.7, '#ffffff', { seed: 83, th: 0.04 }), 0, -1.4, 0.13)), hit + 0.24, { x: 0, y: 1.4, z: 1.9, rz: -0.03 }); ding(hit + 0.3, 'thump', 1.2); });
  // 4. The name and where to get it.
  shot(w(28), END + 1, (s) => { const t0 = w(28); s.still(wall(C.mint, 'rays'), 0, 0, -0.6);
    s.pop(X.mark(0.062, C.green), t0 + 0.02, { x: 0, y: 5.0, z: -0.42 }); s.pop(L('RemitBridge', 0.95, C.green, { seed: 7 }), w(30), { x: 0, y: 2.6, z: -0.42 }); ding(w(30), 'bell', 0.6);
    const low = torn(-1.9, C.green, 15, 1.2); s.put(low, [[t0, { y: -4 }], [t0 + 0.25, { y: 0 }]]); ding(t0, 'tear', 0.7);
    s.pop(tag("it's free", 0.88, C.pale, 8), w(33), { x: -2.0, y: 0.6, z: 1.5, rz: -0.03 });
    const badge = (i, x, y, a, b, h) => rect(h * a / b, h, '#000000', { map: X.badgeTex(i, x, y, a, b), r: 0.14, th: 0.05, wob: 0.006, core: 0.1 });
    s.put(badge(apple, 0, 0, apple.naturalWidth, apple.naturalHeight, 1.35), [[w(38), { x: -10, y: -3.1, z: 1.9, rz: -0.2 }], [w(38) + 0.28, { x: 0, rz: 0.012 }]]); s.put(badge(google, 41, 41, 564, 168, 1.35), [[w(41), { x: 10, y: -4.8, z: 1.9, rz: 0.2 }], [w(41) + 0.28, { x: 0, rz: -0.012 }]]); ding(w(38), 'slide'); ding(w(41), 'slide');
    const rm = makeRemmy(); X.clay(rm); s.put(rm, (m, t) => { const f = Math.floor(t * FPS) / FPS, u = p(f, t0 + 0.4, t0 + 0.65); m.visible = u > 0; m.position.set(mix(8, 2.6, ease.out(u)), -0.35 + (f > w(41) ? Math.abs(Math.sin((f - w(41)) * 6)) * 0.35 : 0), 1.6); m.scale.setScalar(1.3); m.rotation.set(-0.06, -0.3, 0.05 * Math.sin(f * 3)); m.userData.pose({ lx: -0.6, ly: f < w(38) ? 0.7 : -0.6, wink: f > w(42) && f < w(42) + 0.4 ? 1 : 0, shades: -1, sx: 1, sy: 1 }); }); });
  return { pickAt: END + 2, badge: '', quiet: [[0, END + 1]] };
}
