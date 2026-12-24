// The YouTube thumbnail: the film's last page, with Remmy and a title on it (Angad's pick).
// THUMB=1 node render.mjs stills <dir> 90 0
import { THREE, C, rect, letters, at } from './paper.js';
import * as X from './things.js';
import { makeRemmy } from '../intro-video/props.js';

export function makeThumb({ font, apple, google }) {
  const root = new THREE.Group(), add = (m, x, y, z = 0, rz = 0) => root.add(at(m, x, y, z, rz));
  add(rect(18.6, 11, '#e8e3d8', { th: 0.05, seed: 151, r: 0.02, wob: 0.02, table: true }), 0, 0, -0.06);
  add(X.mark(0.056, C.green), -3.1, 3.42);
  add(X.label('the story of', 0.88, { bg: C.gold, seed: 8, pad: 0.46 }), -3.1, 1.42, 0.1, 0.03);
  add(letters(font, 'RemitBridge', 1.72, C.green, { seed: 7, th: 0.1 }), 0, -1.4, 0, 0.004);
  const badge = (img, sx, sy, sw, sh, h) => rect(h * sw / sh, h, '#000000', { map: X.badgeTex(img, sx, sy, sw, sh), r: 0.15, th: 0.04, wob: 0.006, core: 0.1 });
  add(badge(apple, 0, 0, apple.naturalWidth, apple.naturalHeight, 1.25), -2.35, -3.25, 0, 0.01); add(badge(google, 41, 41, 564, 168, 1.25), 2.35, -3.25, 0, -0.01);
  const rm = makeRemmy(); X.clay(rm); rm.scale.setScalar(1.6); rm.rotation.set(-0.06, -0.12, -0.08); rm.position.set(3.75, 2.55, 1.2); rm.userData.pose({ lx: -0.5, ly: 0.1 }); root.add(rm);
  return { root, update: () => ({}) };
}
