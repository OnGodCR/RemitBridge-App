// The outro every video ends on: the real Compare screen, Remmy, the name and where to get it. Joined on by outro.sh.
// The screen is cut off above the prices on purpose, so nothing on it goes out of date.
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const [compare, apple, google] = await Promise.all(['../store-pictures/screens/phone/compare.png', '../../site/app-store-badge.svg', '../../site/google-play-badge.png'].map(img));
export function tell(k) {
  const { C, p, mix, ease, FPS, rect, print, at, X, L, wall, tag, w, e, shot, ding, makeRemmy, END } = k;
  shot(0, END + 1, (s) => {
    s.still(wall(C.mint, 'rays'), 0, 0, -0.6);
    const H = 13.4, W = H * 0.462, ph = X.phone(H, { seed: 5, screen: '#14705a' });
    ph.add(at(print(W * 0.985, H * 0.985, (g) => g.drawImage(compare, 0, 0, W * 0.985, H * 0.985), { r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 170 }), 0, 0, 0.2));
    s.put(ph, [[0, { x: -0.75, y: -5.4, z: 0.2, rz: 0.09 }], [0.34, { y: -3.25, rz: 0.03 }], [w(30), {}], [w(30) + 0.17, { y: -2.98 }], [w(30) + 0.42, { y: -3.25, rz: -0.012 }]]); ding(0, 'slide');
    s.still(rect(11, 8, '#8a5a2c', { th: 0.12, seed: 31, wob: 0.05 }), 0, -6.45, 1.7);
    // The name lands when he says it. Until then the question sits there.
    [['sending money', 0, 6.05, -0.03, 6], ['home for real?', 0.3, 4.45, 0.02, 9]].forEach(([q, x, y, rz, seed], i) => { const t = i ? w(28) : 0.1; s.put(tag(q, 0.92, C.snow, seed), [[0, { x, y: y + 6, z: 0.5 + i * 0.1, rz: 0.12 }], [t, {}], [t + 0.25, { y, rz }], [w(32) - 0.12, {}], [w(32) + 0.12, { x: i ? 11 : -11, y: y + 1, rz: i ? -0.5 : 0.5 }, 'in']]); ding(t + 0.2, 'thump', 0.5); });
    s.pop(X.mark(0.055, C.green), w(32), { x: 0, y: 6.1, z: 0 }); s.pop(L('RemitBridge', 0.98, C.green, { seed: 7 }), w(32) + 0.12, { x: 0, y: 4.15, z: 0 }); ding(w(32), 'bell', 0.6);
    const badge = (i, x, y, a, b, h) => rect(h * a / b, h, '#000000', { map: X.badgeTex(i, x, y, a, b), r: 0.14, th: 0.05, wob: 0.006, core: 0.1 });
    s.put(badge(apple, 0, 0, apple.naturalWidth, apple.naturalHeight, 1.12), [[w(34), { x: -9, y: -3.72, z: 1.9, rz: -0.2 }], [w(34) + 0.3, { x: -2.05, rz: 0.012 }]]); s.put(badge(google, 41, 41, 564, 168, 1.12), [[w(35), { x: 9, y: -3.72, z: 1.9, rz: 0.2 }], [w(35) + 0.3, { x: 1.85, rz: -0.012 }]]); ding(w(34), "slide"); ding(w(35), 'slide');
    s.pop(tag('see what really arrives', 0.5, C.gold, 4), w(38), { x: -0.85, y: -1.62, z: 0.75, rz: -0.03 });
    s.pop(tag("it's free", 0.95, C.gold, 8), w(43), { x: -0.1, y: -5.25, z: 1.95, rz: 0.02 });
    const rm = makeRemmy(); X.clay(rm); s.put(rm, (m, t) => { const f = Math.floor(t * FPS) / FPS, u = p(f, 0.4, 0.65), hop = f > w(43) ? Math.abs(Math.sin((f - w(43)) * 6)) * 0.35 : 0; m.visible = u > 0; m.position.set(mix(8, 2.95, ease.out(u)), -0.75 + hop, 1.1); m.scale.setScalar(1.3); m.rotation.set(-0.06, -0.3, 0.05 * Math.sin(f * 3)); const up = f > w(32) && f < w(35); m.userData.pose({ lx: up ? -0.5 : f > w(43) ? 0 : -0.8, ly: up ? 0.9 : -0.1, wink: f > w(43) + 0.1 && f < w(43) + 0.5 ? 1 : 0, shades: -1, sx: 1, sy: 1 }); });
  });
  return { pickAt: END + 2, badge: '', quiet: [[0, END + 1]] };
}
