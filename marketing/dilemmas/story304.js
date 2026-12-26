// The paper pictures behind the "same transfer, different country" carousel (D258), one second a slide. The shared props are in story303.js.
import { kit } from './story303.js';
export const cue = { words: [[0, 0.01, '', 0]], count: 90, end: 90, dur: 12 };
export function tell(k) {
  const { THREE, C, cut, rect, disc, oval, poly, group, at, X, WHO } = k, { CREAM, RED, page, buck, bank, stall, remmy, app, done } = kit(k);
  WHO.aunt = { skin: '#bd8860', style: 'long', top: C.mid, seed: 13, earrings: true };
  // 0: the same envelope twice. One loses a coin, the other loses seven.
  page(0, C.green, (s) => { [[-2.15, 1], [2.15, 7]].forEach(([x, n], j) => { for (let i = 0; i < n; i++) s.still(buck(j * 9 + i, 0.56, true), x + 0.05 * (i % 2 ? 1 : -1), -2.95 + i * 0.4, 0.02 - i * 0.05, 0.12 * (i % 2 ? 1 : -1)); s.still(X.envelope(3.7, 2.2), x, -4.2, 0.3, j ? 0.03 : -0.03); }); });
  // One page for each section of the blog post. 1: four stalls that want your business, and one that's by itself.
  ['mama', 'clerk', 'uncle'].forEach((n) => { WHO[n + '2'] = { ...WHO[n], seed: 13 }; });
  page(1, CREAM, (s) => { [[-3.05, -1.6], [-0.75, -1.55], [-3.0, -4.15], [-0.7, -4.2], [2.95, -4.2]].forEach(([x, y], i) => { const alone = i === 4; s.still(stall([C.green, C.gold, C.mid, C.deep, RED][i], 20 * i), x, y, 0, 0.015 * (i % 2 ? 1 : -1), 0.35); s.still(rect(2.2, 1.35, C.deep, { th: 0.08, seed: 60 + i }), x, y - 1.0, 0.36); s.who(['sender', 'aunt', 'mama2', 'clerk2', 'uncle2'][i], x, y - 0.28, 0.235, 0.05, [[-1, { lx: alone ? 0 : 0.5, ly: alone ? -0.4 : 0.2, mouth: alone ? 'flat' : 'grin', lift: alone ? 0 : 0.6 }]]); }); });
  // 2: eight banks and three of them are gone, which is about 37%.
  const gone = (n) => { const c = '#d6c8a6'; return group(at(rect(4.6, 0.5, c, { th: 0.01, seed: n }), 0, -1.75), at(rect(4.0, 3.2, c, { th: 0.01, seed: n + 1 }), 0, -0.1), at(poly([[-2.5, 0], [2.5, 0], [0, 1.4]], c, { th: 0.01, seed: n + 2 }), 0, 1.3)); };
  page(2, CREAM, (s) => { for (let i = 0; i < 8; i++) s.still([2, 4, 7].includes(i) ? gone(i) : bank(i + 1), -3.2 + (i % 4) * 2.13, i < 4 ? -1.75 : -4.2, [2, 4, 7].includes(i) ? -0.55 : 0, 0.02 * (i % 2 ? 1 : -1), 0.38); });
  // 3: a tap with one coin coming out of it.
  page(3, C.mint, (s) => { const q = new THREE.Shape(); q.moveTo(-6, 0.5); q.lineTo(0, 0.5); q.quadraticCurveTo(1.35, 0.5, 1.35, -0.9); q.lineTo(1.35, -1.1); q.lineTo(0.35, -1.1); q.lineTo(0.35, -0.9); q.quadraticCurveTo(0.35, -0.5, -0.1, -0.5); q.lineTo(-6, -0.5); q.closePath();
    s.still(cut(q, C.mid, { th: 0.24, seed: 2 }), -0.2, -1.55, 0); s.still(rect(1.35, 0.3, C.deep, { th: 0.3, seed: 3 }), 0.65, -2.7, 0); s.still(rect(0.4, 1.35, C.deep, { th: 0.32, seed: 5 }), -3.1, -1.55, 0); s.still(rect(0.34, 0.7, C.deep, { th: 0.12, seed: 6 }), -1.3, -0.85, -0.05); s.still(rect(2.0, 0.42, C.gold, { th: 0.2, r: 0.2, seed: 7 }), -1.3, -0.45, 0.05, 0.03);
    s.still(buck(4, 0.42), 0.65, -3.45, 0.1, 0.15); s.still(oval(1.45, 0.2, C.night, { th: 0.04, seed: 8 }), 0.65, -4.3, 0); s.still(poly([[-1.5, 0], [-0.7, -0.17], [0, -0.2], [0.7, -0.17], [1.5, 0], [1.15, -1.75], [-1.15, -1.75]], C.green, { th: 0.16, seed: 9 }), 0.65, -4.3, 0.05); });
  // 4: a gate that doesn't open for everybody.
  page(4, CREAM, (s) => { s.who('clerk', 0.75, -3.75, 0.92, 0, [[-1, { ls: 10, le: 8, rs: 10, re: 8, lx: -0.7, ly: -0.3, mouth: 'flat', lift: 0.5, tiltB: -0.4 }]]);
    s.still(rect(1.3, 3.4, C.deep, { th: 0.3, seed: 3 }), -3.4, -4.75, 0.9); s.still(rect(1.6, 0.34, C.green, { th: 0.34, seed: 4 }), -3.4, -2.95, 0.9);
    const arm = group(rect(7.6, 0.72, C.snow, { th: 0.14, seed: 5 })); for (let i = 0; i < 6; i++) arm.add(at(poly([[-0.42, -0.36], [0.18, -0.36], [0.42, 0.36], [-0.18, 0.36]], C.green, { th: 0.02, seed: 6 + i, wob: 0.012 }), -2.85 + i * 1.24, 0, 0.145)); s.still(arm, 0.55, -4.25, 1.3, 0.015); s.still(group(disc(0.82, RED, { th: 0.1, seed: 12 }), at(rect(1.05, 0.28, C.snow, { th: 0.03, seed: 13 }), 0, 0, 0.1)), 0.7, -4.25, 1.5); });
  // 5: a long road out to one house.
  page(5, C.mint, (s) => { const hill = (y, a, p, c, seed) => { const t = []; for (let i = 0; i <= 24; i++) { const x = -5.5 + i * 11 / 24; t.push([x, a * Math.sin(x * 0.55 + p)]); } return at(poly([...t.reverse(), [-5.5, -6], [5.5, -6]], c, { th: 0.1, seed }), 0, y, 0); };
    s.box.add(at(hill(-2.25, 0.55, 0.3, C.pale, 3), 0, -2.25, -0.35)); s.still(X.house(), 2.75, -1.35, -0.2, 0.02, 0.27); s.box.add(at(hill(-3.3, 0.45, 2.2, C.mid, 4), 0, -3.3, -0.15));
    const mid = [[2.35, -1.95, 0.1], [1.5, -2.45, 0.14], [2.3, -3.0, 0.2], [2.2, -3.6, 0.28], [0.2, -4.0, 0.38], [-1.6, -4.5, 0.52], [-1.2, -5.2, 0.68], [0.4, -6.2, 0.85]], c = new THREE.CatmullRomCurve3(mid.map((q) => new THREE.Vector3(q[0], q[1], q[2]))), L = [], R = []; for (let i = 0; i <= 40; i++) { const a = c.getPoint(i / 40), t = c.getTangent(i / 40), l = Math.hypot(t.x, t.y) || 1; L.push([a.x - t.y / l * a.z, a.y + t.x / l * a.z]); R.push([a.x + t.y / l * a.z, a.y - t.x / l * a.z]); }
    s.still(poly([...L, ...R.reverse()], CREAM, { th: 0.03, seed: 6, wob: 0.004 }), 0, 0, 0.0);
    [[-3.6, -3.2, 1.5], [-2.7, -3.35, 1.1], [3.75, -4.4, 1.6]].forEach(([x, y, h], i) => s.still(X.pine(h, i % 2 ? C.green : C.deep, 5 + i), x, y - 0.4, 0.12));
    const truck = group(at(rect(1.7, 1.15, C.gold, { th: 0.2, seed: 7 }), -0.4, 0.2), at(poly([[0, 0], [1.05, 0], [1.05, 0.5], [0.72, 0.95], [0, 0.95]], C.deep, { th: 0.2, seed: 8 }), 0.5, -0.38), at(poly([[0, 0], [0.5, 0], [0.26, 0.36], [0, 0.36]], '#cfe6dd', { th: 0.02, seed: 9 }), 0.8, 0.1, 0.21), at(buck(3, 0.34), -0.4, 0.22, 0.21)); [-0.85, 0.95].forEach((x, i) => truck.add(at(group(disc(0.34, C.night, { th: 0.12, seed: 10 + i }), at(disc(0.14, C.snow, { th: 0.03 }), 0, 0, 0.12)), x, -0.45, 0.2))); s.still(truck, -0.85, -4.35, 0.35, 0.1, 1.0); });
  // 6: one coin for the phone, four for the bank. 14.55% is four times 3.63%.
  page(6, CREAM, (s) => { s.still(X.phone(3.6, { seed: 4, screen: '#cfe6dd' }), -2.7, -3.55, 0, 0.03); s.still(buck(1, 0.5), -2.7, -3.55, 0.25); s.still(bank(3), 1.75, -3.85, 0, -0.01, 0.8); s.still(buck(5, 0.42, true), -2.7, -0.9, 0.1, 0.05); for (let i = 0; i < 4; i++) s.still(buck(6 + i, 0.42, true), 0.35 + i * 0.94, -0.9, 0.1, 0.08 * (i % 2 ? 1 : -1)); });
  // 7: everybody waits at the same window.
  page(7, C.mint, (s) => { s.still(stall(RED, 5), 2.75, -3.75, -0.2, 0, 0.6); s.who('clerk', 2.75, -4.35, 0.42, -0.05, [[-1, { lx: -0.7, mouth: 'smile' }]]); const st = { ls: 8, le: 6, rs: 8, re: 6, lx: 0.85, ly: 0.05 };
    s.who('mama', -3.45, -4.45, 0.66, 0.1, [[-1, { ...st, mouth: 'sad', tiltB: -0.6 }]]); s.who('sender', -1.85, -4.5, 0.66, 0.3, [[-1, { ...st, mouth: 'flat', lift: 0.4 }]]); s.who('aunt', -0.15, -4.55, 0.66, 0.5, [[-1, { ...st, mouth: 'side', tiltB: 0.4 }]]); });
  // 8: a signpost, and Remmy working out which way is which.
  const sign = (w, c, seed) => poly([[-w / 2, -0.44], [w / 2 - 0.45, -0.44], [w / 2, 0], [w / 2 - 0.45, 0.44], [-w / 2, 0.44]], c, { th: 0.12, seed });
  page(8, C.gold, (s) => { s.still(rect(0.42, 5.4, C.deep, { th: 0.16, seed: 2 }), -2.0, -3.4, 0); s.still(sign(3.2, C.snow, 3), -1.75, -1.35, 0.2, 0.07); s.still(sign(3.0, C.green, 4), -2.2, -2.5, 0.2, Math.PI - 0.05); s.still(sign(2.6, CREAM, 5), -1.85, -3.6, 0.2, -0.05); remmy(s, 2.0, -3.7, 1.55, { lx: -0.8, ly: 0.5 }, -0.25); });
  app(9);
  return done;
}
