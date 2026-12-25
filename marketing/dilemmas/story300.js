// The paper pictures behind the "what is a remittance" carousel (D258), one second a slide. See story301.js.
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 9 };
export function tell(k) {
  const { C, disc, group, at, X, L, wall, shot, rnd, makeRemmy } = k;
  const CREAM = '#f3ecd9';
  const page = (i, bg, build) => shot(i, i + 1, (s) => { s.still(wall(bg), 0, 0, -0.6); build(s); });
  const buck = (i, r = 0.62, c = C.gold, face = '#f3cd7f', ink = C.goldDk) => group(disc(r, c, { th: 0.1, seed: 40 + i }), at(disc(r * 0.8, face, { th: 0.02, seed: 50 + i }), 0, 0, 0.1), at(L('$', r * 0.9, ink, { seed: 60 + i, th: 0.03 }), 0, -r * 0.34, 0.12));
  // 0: a lot of people sending at once.
  page(0, C.green, (s) => { [[-2.7, -4.7, 1.25], [1.5, -4.5, 1.5], [-0.7, -2.4, 1.1], [3.1, -1.9, 0.85], [-3.1, -1.3, 0.75], [1.2, -0.6, 0.6]].forEach(([x, y, q], i) => s.still(X.plane(), x, y, 0.3 + i * 0.12, 0.2 + 0.16 * (rnd(i * 7) - 0.5), q)); });
  // 1: money inside a letter home.
  page(1, CREAM, (s) => { s.still(buck(3, 1.5), 0.2, -1.75, -0.15, 0.08); s.still(X.envelope(6.0, 3.5), 0, -3.9, 0.3, -0.03); });
  // 2: what it pays for.
  page(2, CREAM, (s) => { s.still(X.house(), -2.15, -1.35, 0, 0.02, 0.56); s.still(X.backpack(), 2.15, -1.45, 0, -0.03, 0.56); const b = group(X.bowl(1.5), at(X.rice(1.2), 0, 0, 0.12)); s.still(b, -2.15, -4.35, 0.1); s.still(X.pillBottle(), 2.15, -4.45, 0, 0.03, 0.66); });
  // 3: about 6.5% is close to one coin in sixteen, so one of the sixteen has come off.
  page(3, CREAM, (s) => { for (let i = 0; i < 16; i++) { const q = i % 4, r = Math.floor(i / 4), off = i === 3; s.still(off ? buck(i, 0.57, '#a83c2e', '#cf7a68', '#7d2417') : buck(i, 0.57), off ? 3.1 : -2.6 + q * 1.3, off ? -0.45 : -1.0 - r * 1.26, off ? 0.8 : 0.1, off ? -0.35 : 0.12 * (rnd(i) - 0.5)); } });
  // 4: the question.
  page(4, C.gold, (s) => { const m = makeRemmy(); X.clay(m); s.put(m, (o) => { o.position.set(0, -3.3, 0.8); o.scale.setScalar(2.1); o.rotation.set(-0.05, 0, 0.05); o.userData.pose({ lx: 0, ly: 0.6, wink: 0, blink: 0, shades: -1, sx: 1, sy: 1 }); }); });
  return { pickAt: 99, badge: '', quiet: [[-1, 99]] };
}
