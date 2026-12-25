// Silent short: the Yearly cost screen. $200 a month at the World Bank's average cost (6.36%, Q3 2025) is $12.72 each
// time and $152.64 a year. Both figures and the $72.00 at the UN's 3% goal are on the app's own screen.
import { ending, img } from './short.js';
const screen = await img('../store-pictures/screens/phone/yearly.png');
export const cue = { words: [], count: 99, end: 12.4, dur: 15.4 };
export function tell(k) {
  const { C, FPS, p, mix, rect, print, group, at, X, T, wall, table, tag, L, shot, ding, US, inHand, phoneBack } = k, RED = '#a83c2e';
  shot(0, 2.3, (s) => { US(s);
    s.who('you', 0, -1.7, 1.2, 0.2, [[0, { rs: 52, re: 118, lx: 0.3, ly: -0.3, mouth: 'smile', lift: 0.4 }], [1.2, { lx: 0, ly: 0.8, mouth: 'o', wide: 0.5, lift: 0.8 }]], undefined, inHand(1, phoneBack(), 0.05));
    s.put(L('$200', 1.8, C.green, { seed: 5, th: 0.2, wob: 0.02 }), [[0, { x: 0, y: 3.3, z: 0.9, s: 1.12, rz: 0.05 }], [0.17, { s: 1, z: 0.5, rz: -0.02 }, 'drop']]); ding(0.1, 'thump');
    s.pop(tag('home, every month', 0.72, C.gold, 4), 0.6, { x: 0, y: 2.3, z: 1.1, rz: 0.02 }); });
  shot(2.3, 6.2, (s) => { s.still(wall(C.mint, 'block'), 0, 0, -0.6);
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    s.pop(tag('what sending it costs', 0.62, C.snow, 6), 2.35, { x: 0, y: 5.35, z: 0.2, rz: -0.015 });
    M.forEach((m, i) => { const t = 2.6 + (i < 3 ? i * 0.42 : 1.26 + (i - 3) * 0.19), pg = print(2.55, 1.85, (g) => { g.fillStyle = C.green; g.fillRect(0, 0, 2.6, 0.58); T(g, m, 1.275, 0.43, 0.38, { a: 'center', c: '#fff' }); T(g, '$12.72', 1.275, 1.4, 0.62, { a: 'center', c: RED }); }, { color: C.snow, seed: 20 + i, th: 0.05, r: 0.03, px: 260 });
      s.pop(pg, t, { x: -2.75 + (i % 3) * 2.75, y: 3.65 - Math.floor(i / 3) * 2.05, z: 0.05 + i * 0.004, rz: (i * 7 % 5 - 2) * 0.012 }); if (i % 3 === 0) ding(t + 0.1, 'flip', 0.6); }); });
  // The real screen. The camera is moved in on the total, then on the row for the UN's goal.
  shot(6.2, 12.4, (s) => { s.still(wall(C.gold, 'rays'), 0, 0, -0.6); const H = 15.2, W = H * 0.462, ph = X.phone(H, { seed: 5, screen: '#f9fafb' }), y0 = -0.9, Y = (f) => y0 + H * 0.985 * (0.5 - f), X0 = (f) => W * 0.985 * (f - 0.5);
    ph.add(at(print(W * 0.985, H * 0.985, (g) => g.drawImage(screen, 0, 0, W * 0.985, H * 0.985), { r: 0.34, th: 0.02, wob: 0.006, seed: 12, px: 240 }), 0, 0, 0.2)); s.put(ph, [[6.2, { x: 0, y: y0 - 6, z: 0, rz: 0.05 }], [6.55, { y: y0, rz: 0 }]]); ding(6.2, 'slide');
    const pen = X.pencil(3.4), line = (t, a, b, f) => { const w = X0(b) - X0(a), o = rect(w, 0.085, RED, { th: 0.03, wob: 0.03, r: 0.05, seed: 4 }); s.put(o, (m, q) => { const u = p(Math.floor(q * FPS + 1e-6) / FPS, t, t + 0.5); m.visible = u > 0; m.scale.x = Math.max(0.02, u); m.position.set(X0(a) + w * u / 2, Y(f), 0.36); }); ding(t, 'slide', 0.8); return [t, X0(a), X0(b), Y(f)]; };
    const A = line(7.5, 0.09, 0.4, 0.5075), B = line(9.6, 0.79, 0.93, 0.709);
    s.put(pen, (m, t) => { const f = Math.floor(t * FPS + 1e-6) / FPS, u = p(f, A[0], A[0] + 0.5), v = p(f, B[0], B[0] + 0.5), go = p(f, 9.0, 9.5), out = p(f, 10.3, 10.7), inn = p(f, 7.05, 7.45); m.visible = f > 7.0 && f < 10.7; let x = mix(A[1], A[2], u), y = A[3]; if (go > 0) { x = mix(A[2], B[1], go); y = mix(A[3], B[3], go); } if (v > 0) x = mix(B[1], B[2], v); m.rotation.z = 2.3; m.position.set(x + 1.17 + 6 * (1 - inn) + 6 * out, y - 1.31 - 2 * (1 - inn) - 3 * out, 0.7); }); s.zoomAt = [6.95, { x: 0, y: -1.5, zoom: 1.24 }];
    s.pop(tag('an average year', 0.55, C.snow, 5), 8.1, { x: 0.9, y: Y(0.375), z: 0.6, rz: -0.02 }); s.pop(tag("the UN's goal", 0.55, C.snow, 6), 10.2, { x: -1.0, y: Y(0.765), z: 0.6, rz: 0.02 }); s.pop(tag('now try yours', 0.8, C.gold, 7), 11.1, { x: 0, y: Y(0.86), z: 0.9, rz: -0.03 }); ding(11.2, 'bell', 0.5); });
  ending(k, 12.4);
  return { pickAt: 99, badge: '', note: [[2.3, 6.2, 'World Bank average for $200, Q3 2025']] };
}
