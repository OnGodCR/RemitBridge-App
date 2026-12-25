// The last three seconds of a silent short: the name, Remmy and where to get the app. No voice, no price, so it never
// goes out of date. The long voiced videos use story99.js instead.
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const [apple, google] = await Promise.all(['../../site/app-store-badge.svg', '../../site/google-play-badge.png'].map(img));
export { img };
export function ending(k, t0) {
  const { C, p, mix, ease, FPS, rect, X, L, wall, tag, shot, ding, makeRemmy, END } = k;
  shot(t0, END + 1, (s) => {
    s.still(wall(C.mint, 'rays'), 0, 0, -0.6);
    s.pop(X.mark(0.066, C.green), t0, { x: 0, y: 5.0, z: 0 }); s.pop(L('RemitBridge', 1.0, C.green, { seed: 7 }), t0 + 0.12, { x: 0, y: 2.65, z: 0 }); ding(t0, 'bell', 0.6);
    s.pop(tag('see what really arrives', 0.56, C.gold, 4), t0 + 0.4, { x: 0, y: 1.35, z: 0.1, rz: -0.02 });
    const badge = (i, x, y, a, b, h) => rect(h * a / b, h, '#000000', { map: X.badgeTex(i, x, y, a, b), r: 0.14, th: 0.05, wob: 0.006, core: 0.1 });
    s.put(badge(apple, 0, 0, apple.naturalWidth, apple.naturalHeight, 1.12), [[t0 + 0.7, { x: -9, y: -3.6, z: 0.4, rz: -0.2 }], [t0 + 1, { x: -2.05, rz: 0.012 }]]); s.put(badge(google, 41, 41, 564, 168, 1.12), [[t0 + 0.8, { x: 9, y: -3.6, z: 0.4, rz: 0.2 }], [t0 + 1.1, { x: 1.85, rz: -0.012 }]]); ding(t0 + 0.7, 'slide'); ding(t0 + 0.8, 'slide');
    const rm = makeRemmy(); X.clay(rm); s.put(rm, (m, t) => { const f = Math.floor(t * FPS) / FPS, u = p(f, t0 + 0.45, t0 + 0.7); m.visible = u > 0; m.position.set(0, mix(-9, -1.15, ease.out(u)) + 0.07 * Math.sin(f * 5), 0.9); m.scale.setScalar(1.15); m.rotation.set(-0.1, 0.12 * Math.sin(f * 2), 0.05 * Math.sin(f * 3)); m.userData.pose({ lx: 0, ly: f < t0 + 1.2 ? 0.8 : 0.1, wink: f > t0 + 1.6 && f < t0 + 2.1 ? 1 : 0, shades: -1, sx: 1, sy: 1 }); });
  });
}
