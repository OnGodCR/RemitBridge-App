// Not a post: a mockup for Angad of how the videos with him in them would look (../filming.md, D271). Three moments of day one: the day
// card, the tear, and the same piece of paper moving by itself. The paper person stands in for him. The words are the ones in his script.
const say = [[0.3, 'Day'], [0.55, 'one'], [0.8, 'of'], [0.95, 'making'], [1.3, 'international'], [1.9, 'banking'], [2.35, 'easy.', 2.8],
  [3.3, 'Say'], [3.5, 'you'], [3.65, 'send'], [3.95, '200'], [4.3, 'dollars.', 4.8], [5.1, 'About'], [5.4, '13'], [5.75, 'of'], [5.9, 'it'], [6.05, 'is'], [6.25, 'gone.', 6.7],
  [8.6, 'Some'], [8.85, 'of'], [8.95, 'that'], [9.2, 'is'], [9.35, 'the'], [9.5, 'fee.', 9.95], [10.6, 'The'], [10.75, 'rest'], [11.05, 'is'], [11.2, 'in'], [11.3, 'the'], [11.45, 'exchange'], [11.95, 'rate.', 12.4]];
export const cue = { words: say.map(([t, s, e], i) => [t, e ?? say[i + 1][0] - 0.03, s, i]), count: 90, end: 90, dur: 14.6 };
export function tell(k) {
  const { C, FPS, THREE, rnd, rect, oval, poly, print, group, at, X, L, WHO, wall, windowPane, table, w, e, talk, shot, ding, END } = k;
  const SKIN = '#c79a6b', YEL = '#f2cf63', CREAM = '#f7efd8', RED = '#a83c2e', INK = '#1c2a26';
  WHO.stand = { skin: SKIN, style: 'short', top: C.green, seed: 21 };
  const hand = (g, s, x, y, size, c = INK) => X.pen(g, s, x, y, size, { a: 'center', c, seed: 3 });
  const where = (s, t, words, seed) => s.pop(X.label(words, 0.5, { bg: C.snow, seed }), t + 0.05, { x: 0, y: 6.75, z: -0.42, rz: (seed % 2 ? 1 : -1) * 0.012 });
  const room = (s) => { s.still(wall('#e9e4d6'), 0, 0, -0.6); s.still(windowPane(false), 2.75, 3.2, -0.5); s.still(table('#8a5a2c'), 0, -2.6, 2.2); };
  const you = (s, keys, said) => { return s.who('stand', 0, -0.5, 1.4, 0.2, keys, said); };
  // Fingers over the front edge of whatever is being held.
  const grip = (k) => { const g = new THREE.Group(); g.add(at(oval(0.46, 0.5, SKIN, { th: 0.1, seed: 31 + k }), k * 0.3, -0.05, -0.16), at(oval(0.2, 0.42, SKIN, { th: 0.09, seed: 33 + k }), -k * 0.12, 0.12, 0.12, k * 0.75)); return g; };

  // 1. The day card, right up to the lens and then back.
  shot(0, 3.1, (s) => { room(s); where(s, 0, '1. you, on camera', 1);
    you(s, [[0, { ls: 80, le: 214, rs: 80, re: 214, mouth: 'smile', lift: 0.6, wide: 0.4 }], [w(3), { tilt: 3 }], [w(5), { tilt: -3, lift: 0.3 }], [w(6) + 0.3, { mouth: 'grin', tilt: 0, lift: 0.8 }]], talk(0, 6));
    const card = group(print(3.5, 3.5, (g) => { hand(g, 'DAY', 1.75, 1.05, 0.95); hand(g, '1', 1.75, 3.05, 2.5, C.deep); }, { color: YEL, seed: 4, th: 0.04 }), at(grip(-1), -1.75, -0.7, 0.05), at(grip(1), 1.75, -0.7, 0.05));
    s.put(card, [[0, { x: 0, y: 0.6, z: 3.6, s: 2.1, rz: -0.05 }], [0.62, {}], [1.02, { y: -2.25, z: 1.5, s: 1, rz: 0.03 }]]); ding(0.62, 'slide', 0.6);
  });

  // 2. The strip, and the end coming off it. 13 out of 200 is a small piece, so the piece is small.
  const W = 7.2, H = 1.9, cutAt = 0.55, rag = Array.from({ length: 13 }, (_, i) => [0.13 * (rnd(i * 2.7) - 0.5) + 0.05 * Math.sin(i * 1.3), -H / 2 + H * i / 12]);
  const torn = (o) => poly([...rag.map(([x, y]) => [x, y]), [cutAt, H / 2], [cutAt, -H / 2]], CREAM, { th: 0.04, seed: 8, ...o });
  shot(3.1, 8.3, (s) => { room(s); where(s, 3.1, '2. you, on camera', 2); const T = w(17) + 0.12; ding(3.1, 'flip', 0.5);
    you(s, [[3.0, { ls: 0, le: 125, rs: 0, re: 125, mouth: 'flat', lx: 0, ly: 0 }], [w(10), { lift: 0.5 }], [w(13), { lx: 0.9, ly: -0.5, lift: 0.2 }], [T, { rs: 4, re: 112, wide: 0.4 }], [T + 0.4, { rs: 8, re: 96, ly: -1 }], [T + 1.0, { lx: 0, ly: 0.05, wide: 0, tiltB: 0.2, lift: 0.9, mouth: 'side', tilt: 5 }]], talk(7, 17));
    const left = group(at(print(W - cutAt, H, (g) => hand(g, '$200', (W) / 2, 1.42, 1.5, C.deep), { color: CREAM, seed: 7, th: 0.04, px: 200 }), 0, 0, 0)), edge = rag.map(([x, y]) => [x + (W - cutAt) / 2, y]);
    left.add(at(poly([...edge, [(W - cutAt) / 2 - 0.3, H / 2 - 0.02], [(W - cutAt) / 2 - 0.3, -H / 2 + 0.02]], CREAM, { th: 0.042, seed: 9 }), 0, 0, 0.002), at(grip(-1), -(W - cutAt) / 2, -0.35, 0.05));
    s.put(left, [[3.1, { x: -cutAt / 2, y: -2.35, z: 1.5 }], [T, {}], [T + 0.16, { x: -cutAt / 2 - 0.12, rz: 0.035 }], [T + 0.5, { rz: 0.01 }]]);
    const bit = torn(), hold = grip(1), x0 = (W - cutAt) / 2 - cutAt / 2;
    s.put(bit, [[3.1, { x: x0, y: -2.35, z: 1.5 }], [T, {}], [T + 0.16, { x: x0 + 0.3, y: -2.6, rz: -0.35 }], [T + 0.65, {}], [T + 1.0, { x: x0 - 0.5, y: -7.0, z: 2.5, rz: -1.5 }, 'in']]);
    s.put(hold, [[3.1, { x: x0 + cutAt, y: -2.7, z: 1.55 }], [T, {}], [T + 0.16, { x: x0 + 0.3 + cutAt, y: -2.95 }], [T + 0.65, {}], [T + 0.9, { x: x0 + 0.95, y: -2.8 }]]);
    ding(T, 'tear', 1.4); ding(T + 1.0, 'tap', 0.8); });

  // 3. The same piece, close up on the desk, with nobody touching it.
  shot(8.3, END + 1, (s) => { s.still(wall('#8a5a2c'), 0, 0, -0.6); s.still(rect(8.0, 9.6, C.green, { th: 0.05, seed: 12 }), 0, 0.9, -0.45, 0.02); where(s, 8.3, '3. it moves by itself', 3); ding(8.3, 'thump', 0.7);
    // One piece with $13 on it tears in two. Each half has the reason on its back.
    const tex = (w, h, draw) => print(w, h, draw, { color: CREAM, px: 200 }).material[0].map, edge = (y, amp, seed) => Array.from({ length: 13 }, (_, i) => [-1.9 + 3.8 * i / 12, y + amp * (rnd(i * 2.3 + seed) - 0.5)]);
    const mid = edge(0, 0.3, 5), hi = edge(2.2, 0.05, 6), lo = edge(-2.2, 0.05, 7), sum = (dy) => (g) => hand(g, '$13', 1.9, 2.9 - dy, 1.95, RED);
    const sheet = (a, b, h, draw, seed) => poly([...a, ...[...b].reverse()], CREAM, { th: 0.05, seed, map: tex(3.8, h, draw), wob: 0.004 });
    const whole = sheet(lo, hi, 4.4, sum(0), 20), t1 = w(18) + 0.75, t2 = w(23) - 0.05, t3 = w(29) - 0.05;
    const front = [sheet(mid, hi, 2.3, sum(0), 21), sheet(lo, mid, 2.3, sum(2.1), 22)], back = [['fee', INK], ['rate', RED]].map(([q, c], i) => sheet(...(i ? [lo, mid] : [mid, hi]), 2.3, (g) => hand(g, q, 1.9, 1.65, 1.6, c), 23 + i));
    const [top, low] = front.map((f, i) => { const g = group(f, back[i]); return g; });
    s.put(whole, [[8.3, { x: -0.1, y: 1.0, z: 0.4, rz: -0.06, s: 1.3 }]]);
    s.put(top, [[8.3, { x: -0.1, y: 1.0, z: 0.4, rz: -0.06, s: 1.3 }], [t1, {}], [t1 + 0.25, { x: -0.85, y: 1.7, rz: 0.08, s: 1.2 }]]);
    s.put(low, [[8.3, { x: -0.1, y: 1.0, z: 0.4, rz: -0.06, s: 1.3 }], [t1, {}], [t1 + 0.25, { x: 0.95, y: 0.35, rz: -0.09, s: 1.2 }], [w(30) + 0.5, {}], [w(30) + 0.75, { x: 1.7, y: 0.0, rz: -0.3 }], [w(30) + 1.0, { x: 2.6, y: 0.6, rz: -0.03 }], [w(30) + 1.25, { x: 3.9, y: 0.0, rz: -0.33 }], [w(30) + 1.55, { x: 8.2, y: 0.5, rz: -0.1 }]]);
    const flip = (g, i, at0) => s.u.push((t) => { const f = Math.floor(t * FPS + 1e-6) / FPS, u = (f - at0) / 0.3; front[i].visible = u < 0.5; back[i].visible = u >= 0.5; if (u > 0 && u < 1) g.scale.x *= Math.max(0.1, Math.abs(Math.cos(u * Math.PI))); });
    flip(top, 0, t2); flip(low, 1, t3); s.u.push((t) => { whole.visible = t < t1; top.visible = low.visible = t >= t1; });
    ding(t1, 'tear', 0.9); ding(t2, 'flip'); ding(t3, 'flip'); [0.5, 0.75, 1.0, 1.3].forEach((q) => ding(w(30) + q, 'slide', 0.5));
  });
  return { pickAt: 0, badge: '', quiet: [[-1, 0.2]] };
}
