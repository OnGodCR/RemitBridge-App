// The YouTube thumbnail, made on the same table as the film. THUMB=1 node render.mjs stills <dir> 90 0
// No faces in it, at Angad's request.
import { THREE, C, rect, letters, at, coin } from './paper.js';
import * as X from './things.js';

export function makeThumb({ font }) {
  const root = new THREE.Group(), add = (m, x, y, z = 0, rz = 0, s = 1) => root.add(at(m, x, y, z, rz, s));
  add(rect(18.6, 11, C.green, { th: 0.05, seed: 23, r: 0.02, wob: 0.02, table: true }), 0, 0, -0.06);
  add(letters(font, '$0 fee?', 2.55, C.snow, { seed: 14, th: 0.12 }), 0, 1.35, 0.05, 0.012);
  // The part of your money that goes missing anyway.
  const w = 9.6; add(X.bill(w, { crop: [0, 0.7], seed: 95, curl: 0.04 }), -3.75, -1.95, 0.1, 0.03);
  add(X.bill(w, { crop: [0.7, 1], seed: 96, curl: 0.05 }), 3.0, -2.55, 0.16, -0.24);
  const sc = X.scissors(); sc.userData.open(0.75); add(sc, 0.35, -2.55, 0.45, -0.06, 0.95);
  add(X.label('yeah, sure', 0.86, { bg: C.gold, seed: 8, pad: 0.42 }), 4.75, 0.05, 0.4, -0.05);
  [[5.6, -2.2], [6.55, -2.95], [5.5, -3.5]].forEach(([x, y], i) => add(coin(0.4), x, y, 0.1, i * 1.7));
  return { root, update: () => ({}) };
}
