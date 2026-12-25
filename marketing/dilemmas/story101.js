// Silent short: true or false, zero fees means it's free. The rate loses its end to a pair of scissors.
// Example rates: 95 on the street, 92 in the app. On $500 that is 47,500 against 46,000, so 1,500 less.
import { ending } from './short.js';
export const cue = { words: [], count: 3.5, end: 13.6, dur: 16.6 };
export function tell(k) {
  const { C, FPS, p, rect, poly, disc, print, group, at, X, T, wall, table, tag, L, shot, ding, US, INDIA, pick, inHand, phoneBack } = k, R$ = '\u20b9', RED = '#a83c2e';
  shot(0, 2.5, (s) => { US(s);
    s.who('you', 0, -1.7, 1.2, 0.2, [[0, { rs: 52, re: 118, lx: 0.4, ly: -0.2, mouth: 'grin', wide: 0.7, lift: 0.8 }], [1.35, { lx: 0, ly: 0.1, mouth: 'side', wide: 0, lift: 0.2, tiltB: 0.4, tilt: 5 }]], undefined, inHand(1, phoneBack(), 0.05));
    s.put(L('ZERO FEES', 0.98, C.green, { seed: 5, th: 0.18, wob: 0.02 }), [[0, { x: 0, y: 3.95, z: 0.9, s: 1.12, rz: 0.05 }], [0.17, { s: 1, z: 0.6, rz: -0.02 }, 'drop']]); ding(0.1, 'thump');
    s.pop(tag("means it's free, right?", 0.6, C.gold, 4), 0.75, { x: 0, y: 2.55, z: 1.1, rz: 0.02 }); });
  pick(2.5, ['TRUE'], ['FALSE'], 6.6);
  shot(6.6, 7.7, (s) => { s.still(wall(C.gold, 'rays'), 0, 0, -0.6); s.pop(L('FALSE', 1.8, C.deep, { seed: 9, th: 0.25, wob: 0.03 }), 6.6, { x: 0, y: -0.6, z: 0, rz: -0.05 }); ding(6.6, 'whoosh'); ding(6.75, 'thump'); });
  // The cut: a strip with the real rate on it, and the end of it going into somebody's bag.
  shot(7.7, 11.2, (s) => { s.still(wall(C.mint, 'stripe'), 0, 0, -0.6); s.still(table('#8a5a2c'), 0, 0.6, 0);
    const T1 = 9.15, strip = (w, seed, draw) => print(w, 2.1, draw, { color: C.snow, seed, th: 0.06, r: 0.02, px: 240 });
    const left = strip(6.3, 3, (g) => T(g, `$1 = ${R$}95`, 3.15, 1.5, 1.25, { a: 'center', c: C.green })), right = strip(1.7, 4, () => {});
    const three = at(L(`${R$}3`, 0.85, RED, { seed: 6, th: 0.05, wob: 0.01 }), 0, -0.4, 0.07); right.add(three); s.u.push((t) => { three.visible = t >= T1 - 1e-4; });
    s.put(left, [[7.7, { x: -0.86, y: 1.0, z: 0.8 }], [T1 + 0.1, {}], [T1 + 0.25, { x: -0.98, rz: 0.015 }]]);
    s.put(right, [[7.7, { x: 3.13, y: 1.0, z: 0.8 }], [T1, {}], [T1 + 0.12, { x: 3.2, rz: -0.12 }], [T1 + 0.55, { x: 2.75, y: -2.5, z: 0.9, rz: -0.5 }, 'in']]);
    const sc = X.scissors(); s.put(sc, (m, t) => { const f = Math.floor(t * FPS + 1e-6) / FPS, u = p(f, 8.5, 8.8), o = p(f, 9.45, 9.75); m.visible = f >= 8.5 && f < 9.8; m.position.set(2.28, -7.5 + 5.9 * u - 8 * o, 1.3); m.scale.setScalar(1.05); m.userData.open(f < T1 - 0.15 ? 1 : f < T1 ? 0.5 : 0); }); ding(8.5, 'slide'); ding(T1 - 0.05, 'tear'); ding(T1 + 0.5, 'clink');
    const bag = group(poly([[-1.25, 0], [1.25, 0], [1.45, -1.5], [1.0, -2.6], [-1.0, -2.6], [-1.45, -1.5]], C.goldDk, { th: 0.2, seed: 6, core: 0.2 }), at(rect(2.7, 0.34, C.gold, { th: 0.1, seed: 7 }), 0, 0, 0.12)); s.still(bag, 2.5, -2.45, 1.95); s.still(tag('them', 0.62, C.snow, 8), 2.5, -3.75, 2.2, 0.04);
    s.pop(tag('the real rate', 0.68, C.snow, 5), 7.85, { x: -1.2, y: 3.1, z: 0.9, rz: -0.03 }); s.pop(tag('the rate you got', 0.68, C.gold, 6), 9.85, { x: -1.05, y: 3.12, z: 1.2, rz: 0.02 });
    const now = group(rect(2.75, 1.75, C.gold, { th: 0.05, seed: 8 }), at(L(`${R$}92`, 1.02, C.deep, { seed: 5, th: 0.05, wob: 0.01 }), 0, -0.45, 0.06)); s.pop(now, 9.85, { x: 0.65, y: 0.98, z: 1.1, rz: -0.03 }); ding(9.95, 'thump');
    s.pop(tag('but hey, $0 fee', 0.6, C.snow, 9), 10.4, { x: -1.35, y: -1.55, z: 1.4, rz: 0.03 }); });
  shot(11.2, 13.6, (s) => { INDIA(s);
    s.who('mom', 0, -2.35, 1.12, 0.2, [[11.2, { ls: 24, le: 95, rs: 24, re: 95, lx: 0, ly: -0.8, mouth: 'flat', lift: 0.5 }], [12.1, { ly: 0.1, lx: 0.6, mouth: 'side', tiltB: 0.5, lift: 0 }], [12.8, { lx: 0, tilt: 6, wide: 0.3, shut: 0 }]]);
    s.put(L(`${R$}1,500 less`, 1.05, RED, { seed: 5, th: 0.16, wob: 0.012 }), [[11.3, { x: 0, y: 3.75, z: 1.6, s: 1.2, rz: 0.08 }], [11.47, { s: 1, z: 0.6, rz: -0.02 }, 'drop']]); ding(11.4, 'thump');
    s.pop(tag('on a $500 transfer', 0.6, C.gold, 4), 11.8, { x: 0, y: 2.72, z: 1.3, rz: 0.02 }); });
  ending(k, 13.6);
  return { pickAt: 99, badge: 'TRUE OR FALSE?', note: [[7.7, 13.6, 'example rates']] };
}
