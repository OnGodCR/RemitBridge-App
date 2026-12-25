// The outro every video ends on: the real Compare screen, Remmy, the name and where to get it. Joined on by outro.sh.
// The screen is cut off above the prices on purpose, so nothing on it goes out of date. Only our greens and white here
// (Angad, 2026-12-25: the brown table didn't fit), and the same torn paper as the A or B page.
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const [compare, apple, google] = await Promise.all(['../store-pictures/screens/phone/compare.png', '../../site/app-store-badge.svg', '../../site/google-play-badge.png'].map(img));
export function tell(k) {
  const { THREE, C, p, mix, rnd, ease, FPS, rect, poly, print, at, X, L, wall, tag, w, e, shot, ding, makeRemmy, END } = k;
  // A torn sheet that covers the bottom of the page, with its white edge showing.
  const torn = (y, color, seed, z) => { const top = []; for (let i = 0; i <= 40; i++) top.push([-5.6 + i * 0.28, y + 0.16 * Math.sin(i * 0.55 + seed) + 0.24 * (rnd(i * 3.3 + seed) - 0.5)]); const g = new THREE.Group(), down = [[5.6, -10], [-5.6, -10]]; g.add(at(poly([...top.map(([x, q]) => [x, q + 0.15]), ...down], C.snow, { th: 0.04, seed }), 0, 0, z), at(poly([...top, ...down], color, { th: 0.05, seed: seed + 1 }), 0, 0, z + 0.07)); return g; };
  shot(0, END + 1, (s) => {
    s.still(wall(C.mint, 'rays'), 0, 0, -0.6);
    const H = 13.4, W = H * 0.462, ph = X.phone(H, { seed: 5, screen: '#14705a' });
    ph.add(at(print(W * 0.985, H * 0.985, (g) => g.drawImage(compare, 0, 0, W * 0.985, H * 0.985), { r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 170 }), 0, 0, 0.2));
    s.put(ph, [[0, { x: -0.75, y: -5.4, z: 0.2, rz: 0.09 }], [0.34, { y: -3.25, rz: 0.03 }], [w(30), {}], [w(30) + 0.17, { y: -2.98 }], [w(30) + 0.42, { y: -3.25, rz: -0.012 }]]); ding(0, 'slide');
    const low = torn(-2.15, C.green, 15, 1.7); low.add(at(X.mark(0.1, '#1b7c64'), 0, -7.0, 1.83));
    s.put(low, [[0, { y: -1.3 }], [0.25, { y: 0 }]]); ding(0, 'tear'); // it starts high enough to keep the prices covered
    // The name lands when he says it. Until then the question sits there.
    [['sending money', -0.2, 6.0, -0.03, 6], ['home for real?', 0.2, 4.6, 0.02, 9]].forEach(([q, x, y, rz, seed], i) => { const t = i ? w(28) : 0.1; s.put(tag(q, 0.8, C.snow, seed), [[0, { x, y: y + 6, z: -0.3 + i * 0.1, rz: 0.12 }], [t, {}], [t + 0.25, { y, rz }], [w(32) - 0.12, {}], [w(32) + 0.12, { x: i ? 11 : -11, y: y + 1, rz: i ? -0.5 : 0.5 }, 'in']]); ding(t + 0.2, 'thump', 0.5); });
    s.pop(X.mark(0.05, C.green), w(32), { x: 0, y: 6.2, z: -0.42 }); s.pop(L('RemitBridge', 0.88, C.green, { seed: 7 }), w(32) + 0.12, { x: 0, y: 4.4, z: -0.42 }); ding(w(32), 'bell', 0.6);
    const badge = (i, x, y, a, b, h) => rect(h * a / b, h, '#000000', { map: X.badgeTex(i, x, y, a, b), r: 0.14, th: 0.05, wob: 0.006, core: 0.1 });
    s.put(badge(apple, 0, 0, apple.naturalWidth, apple.naturalHeight, 1.02), [[w(34), { x: -9, y: -3.35, z: 1.9, rz: -0.2 }], [w(34) + 0.3, { x: -1.95, rz: 0.012 }]]); s.put(badge(google, 41, 41, 564, 168, 1.02), [[w(35), { x: 9, y: -3.35, z: 1.9, rz: 0.2 }], [w(35) + 0.3, { x: 1.6, rz: -0.012 }]]); ding(w(34), "slide"); ding(w(35), 'slide');
    s.pop(tag('see what really arrives', 0.44, C.pale, 4), w(38), { x: -0.95, y: -1.2, z: 0.75, rz: -0.03 });
    s.pop(tag("it's free", 0.88, C.pale, 8), w(43), { x: -0.1, y: -4.85, z: 1.95, rz: 0.02 });
    const rm = makeRemmy(); X.clay(rm); s.put(rm, (m, t) => { const f = Math.floor(t * FPS) / FPS, u = p(f, 0.4, 0.65), hop = f > w(43) ? Math.abs(Math.sin((f - w(43)) * 6)) * 0.35 : 0; m.visible = u > 0; m.position.set(mix(8, 2.95, ease.out(u)), -0.35 + hop, 1.1); m.scale.setScalar(1.3); m.rotation.set(-0.06, -0.3, 0.05 * Math.sin(f * 3)); const up = f > w(32) && f < w(35); m.userData.pose({ lx: up ? -0.5 : f > w(43) ? 0 : -0.8, ly: up ? 0.9 : -0.1, wink: f > w(43) + 0.1 && f < w(43) + 0.5 ? 1 : 0, shades: -1, sx: 1, sy: 1 }); });
  });
  return { pickAt: END + 2, badge: '', quiet: [[0, END + 1]] };
}
