// The cast: Remmy, the coin, the phone and the people.
import * as THREE from 'three';
import { C, TAU, shine, clamp, mix, rnd, mat, glowMat, mesh, box, cyl, ball, limb, tube, group, card, slab, text3, portalMat, v3 } from './kit.js';

// Remmy, sculpted from the app's drawing (mobile/src/components/remmy.tsx). fx, fy and on()
// take that drawing's 64-unit coordinates and find the matching point on the rounded body.
export function makeRemmy({ fog = true } = {}) {
  const Zs = 0.82, fx = (x) => (x - 32) / 24, fy = (y) => (30 - y) / 24;
  const on = (x, y, lift = 0) => { const X = fx(x), Y = fy(y); return [X, Y, Zs * Math.sqrt(Math.max(0.02, 1 - X * X - Y * Y)) + lift]; };
  const skin = mat('#0f7a5f', { roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.15, sheenColor: new THREE.Color(C.pale), sheenRoughness: 0.4, fog, unique: 1 });
  const white = mat('#ffffff', { roughness: 0.22, clearcoat: 1, fog, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, unique: 1 }), lip = mat('#ffffff', { roughness: 0.22, clearcoat: 1, fog, unique: 1 }), mint = mat(C.mint, { roughness: 0.3, clearcoat: 0.7, fog, unique: 1 });
  const dark = mat('#0a2f26', { roughness: 0.08, clearcoat: 1, fog, unique: 1 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const b = ball(1, skin, 0, 0, 0, 96); b.scale.z = Zs; body.add(b);
  // The speech-bubble tail, a tapering curl.
  const tail = new THREE.CatmullRomCurve3([v3(-0.3, -0.6, 0), v3(-0.47, -0.86, 0.02), v3(-0.66, -1.04, 0.03), v3(-0.89, -1.17, 0.03)]);
  const tg = new THREE.TubeGeometry(tail, 40, 1, 24), P = tg.attributes.position, N = tg.attributes.normal;
  for (let i = 0; i <= 40; i++) { const c = tail.getPointAt(i / 40), r = mix(0.33, 0.035, Math.pow(i / 40, 0.8)); for (let j = 0; j <= 24; j++) { const k = i * 25 + j; P.setXYZ(k, c.x + N.getX(k) * r, c.y + N.getY(k) * r, c.z + N.getZ(k) * r); } }
  tg.computeVertexNormals(); body.add(mesh(tg, skin), ball(0.036, skin, -0.89, -1.17, 0.03, 16));
  const quad = (a, q, z, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [m * m * a[0] + 2 * m * t * q[0] + t * t * z[0], m * m * a[1] + 2 * m * t * q[1] + t * t * z[1]]; });
  const stroke = (pts, r, m, lift) => { const w = pts.map(([x, y]) => on(x, y, lift)); return group(tube(w, r, m, 64), ball(r, m, ...w[0], 20), ball(r, m, ...w.at(-1), 20)); };
  const brow = stroke(quad([17, 23], [32, 10], [47, 23]), 0.068, mint, 0.0); body.add(brow);
  const mouth = stroke(quad([25, 39], [32, 44.5], [39, 39]), 0.056, lip, 0.0); body.add(mouth);
  const eyes = [25, 39].map((x) => { const g = new THREE.Group(); g.position.set(...on(x, 30, -0.02)); const w = ball(1, white, 0, 0, 0, 40); w.scale.set(0.152, 0.194, 0.085); const pu = group(ball(0.078, dark, 0, 0, 0, 32), ball(0.022, glowMat('#ffffff', 1.4, { fog }), 0.026, 0.036, 0.062, 12)); pu.children[0].scale.z = 0.62; g.add(w, pu); g.userData = { w, pu }; body.add(g); return g; });
  const lid = stroke(quad([35.6, 31], [39, 27.4], [42.4, 31]), 0.043, white, 0.03); lid.visible = false; body.add(lid);
  // The sunglasses. The left lens can open onto the next scene.
  const frame = mat('#070b0a', { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04, fog, unique: 1 }), glass = mat('#020504', { roughness: 0.04, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.8, fog, unique: 1 });
  const ls = (s) => { const q = new THREE.Shape(); q.moveTo(-0.3 * s, 0.17 * s); q.lineTo(0.3 * s, 0.17 * s); q.bezierCurveTo(0.36 * s, 0.12 * s, 0.33 * s, -0.2 * s, 0.1 * s, -0.25 * s); q.bezierCurveTo(-0.08 * s, -0.27 * s, -0.33 * s, -0.24 * s, -0.33 * s, 0.05 * s); q.bezierCurveTo(-0.33 * s, 0.12 * s, -0.33 * s, 0.16 * s, -0.3 * s, 0.17 * s); return q; };
  const shades = new THREE.Group(), portalK = { value: 0 }; let lens;
  [-1, 1].forEach((s) => { const g = new THREE.Group(), fr = new THREE.ExtrudeGeometry(ls(1), { depth: 0.05, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 5, curveSegments: 24 }); g.add(mesh(fr, frame)); const face = new THREE.ShapeGeometry(ls(0.93), 24); const l = mesh(face, glass, 0, 0, 0.075); g.add(l); if (s < 0) { const po = new THREE.Mesh(face, portalMat(portalK)); po.position.z = 0.078; g.add(po); lens = l; } g.scale.x = -s; const flip = new THREE.Group(); flip.add(g); if (s < 0) g.scale.x = 1; else g.children.forEach((m) => { m.material = m.material.clone(); m.material.side = THREE.DoubleSide; }); flip.position.set(s * 0.37, 0, 0); flip.rotation.y = s * 0.22; shades.add(flip); });
  shades.add(box(0.16, 0.06, 0.07, frame, 0, 0.12, 0.09, 0.025));
  [-1, 1].forEach((s) => { const a = limb([s * 0.7, 0.13, -0.03], [s * 0.99, 0.12, -0.75], 0.032, frame); shades.add(a); });
  shades.position.set(0, 0.04, 0.83); body.add(shades);
  root.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
  root.userData = { lens, portalK, skin, white,
    pose({ lx = 0, ly = 0, blink = 0, wink = 0, shades: s = -1, sx = 1, sy = 1, browUp = 0 } = {}) {
      eyes.forEach((e, i) => { const c = i ? Math.max(blink, wink) : blink; e.scale.y = Math.max(0.05, 1 - c); e.visible = !(i && wink > 0.6); e.userData.pu.position.set(0.02 + lx * 0.055, -0.03 + ly * 0.055, 0.052 - Math.abs(lx) * 0.008); });
      lid.visible = wink > 0.6; brow.position.y = browUp * 0.06; shades.visible = s >= 0; shades.position.y = 0.04 + (1 - s) * 3.2; shades.rotation.x = (1 - s) * -0.5; body.scale.set(sx, sy, sx);
    } };
  root.userData.pose(); return root;
}

// The coin: reeded edge, enamel face, raised dollar sign, and up to six bites out of it.
const coinMats = {};
export function makeCoin(font, bites = 0) {
  const metal = coinMats.metal ||= mat('#bfe0d3', { metalness: 1, roughness: 0.24, envMap: shine.env, envMapIntensity: 0.62, unique: 1 }), enamel = coinMats.face ||= mat('#d9efe5', { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMap: shine.env, envMapIntensity: 0.3, unique: 1 }), sign = coinMats.sign ||= mat(C.green, { roughness: 0.25, clearcoat: 1, envMap: shine.env, envMapIntensity: 0.4, unique: 1 }), raw = coinMats.raw ||= mat('#7fb09d', { metalness: 1, roughness: 0.5, envMap: shine.env, envMapIntensity: 0.5, unique: 1 });
  const R = (a) => { let r = 1; for (let i = 0; i < bites; i++) { const q = i * 2.2 + 0.5, br = 0.3 + 0.07 * rnd(i + 4), cx = Math.cos(q) * 1.03, cy = Math.sin(q) * 1.03, d = cx * Math.cos(a) + cy * Math.sin(a), s = br * br - (cx * cx + cy * cy - d * d); if (d > 0 && s > 0) r = Math.min(r, d - Math.sqrt(s) + 0.018 * Math.sin(a * 60 + i)); } return r; };
  const ring = (f, n = 540) => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = i / n * TAU, r = f(R(a), a); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
  const g = new THREE.Group();
  const bg = new THREE.ExtrudeGeometry(ring((r, a) => (r > 0.995 ? 0.975 + 0.008 * Math.sin(a * 90) : r - 0.02)), { depth: 0.2, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 1 }); bg.translate(0, 0, -0.1);
  g.add(mesh(bg, [metal, bites ? raw : metal]));
  [1, -1].forEach((s) => { const f = group(mesh(new THREE.ShapeGeometry(ring((r) => Math.min(0.82, r - 0.06))), enamel, 0, 0, 0.128)); const d = text3(font, '$', 0.92, 0.07, sign, 0.022); d.position.set(0, -0.43, 0.15); f.add(d); if (!bites) { f.add(mesh(new THREE.TorusGeometry(0.83, 0.022, 12, 120), metal, 0, 0, 0.13)); for (let i = 0; i < 36; i++) f.add(ball(0.016, sign, Math.cos(i / 36 * TAU) * 0.74, Math.sin(i / 36 * TAU) * 0.74, 0.132, 8)); } if (s < 0) f.rotation.y = Math.PI; g.add(f); });
  return g;
}

// The phone, with one of the App Store screenshots on it. Height is 6 units.
export function makePhone(tex) {
  const h = 6, w = h * 1320 / 2868, g = new THREE.Group();
  const steel = mat('#5d6b66', { metalness: 1, roughness: 0.22 }), black = mat('#030504', { roughness: 0.12, clearcoat: 1 });
  g.add(mesh(slab(w + 0.2, h + 0.2, 0.34, 0.5, 0.07), steel), mesh(slab(w + 0.13, h + 0.13, 0.05, 0.47, 0.02), black, 0, 0, 0.16));
  [[-1, 1.5, 0.35], [-1, 0.85, 0.55], [-1, 0.15, 0.55], [1, 0.9, 0.85]].forEach(([s, y, l]) => g.add(box(0.05, l, 0.13, steel, s * (w / 2 + 0.115), y, 0, 0.02)));
  const scr = new THREE.Mesh(card(w, h, 0.4), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.93, 0.93, 0.93) })); scr.position.z = 0.19; g.add(scr);
  const isl = mesh(slab(0.62, 0.17, 0.01, 0.084, 0.002), mat('#000000', { roughness: 0.2 }), 0, h / 2 - 0.22, 0.192); isl.castShadow = false; g.add(isl);
  const gl = new THREE.Mesh(card(w, h, 0.4), mat('#ffffff', { roughness: 0.03, transparent: true, opacity: 0.045, envMapIntensity: 3, unique: 1 })); gl.position.z = 0.2; g.add(gl);
  g.userData = { w, h, scr }; return g;
}
// A row of the screenshot as its own thick card. px: [x, y, w, h] in screenshot pixels.
export function makeLift(tex, px, scale) {
  const f = 6 / 2868, [x, y, w, h] = px, W = w * f, Hh = h * f, g = new THREE.Group();
  g.add(mesh(slab(W + 0.1, Hh + 0.1, 0.12, 0.13, 0.04), mat('#ffffff', { roughness: 0.35, clearcoat: 0.6 })));
  const fpl = new THREE.Mesh(card(W, Hh, 0.08, [x / 1320, 1 - (y + h) / 2868, (x + w) / 1320, 1 - y / 2868]), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.96, 0.96, 0.96) })); fpl.position.z = 0.0625; g.add(fpl);
  g.userData = { home: [(x + w / 2 - 660) * f, (1434 - y - h / 2) * f], scale }; return g;
}

// People: rounded, simple, with just enough face to feel something.
export function makePerson({ skin = '#8d5a3b', hair = '#1b1210', top = '#2f7f69', style = 'short', arms = [[0.95, -1.5, 0.35], [0.5, -0.95, 0.95]], smile = 0.5, trim = '#e8f2ee' } = {}) {
  const S = mat(skin, { roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ffb08a'), sheenRoughness: 0.5 }), Hm = mat(hair, { roughness: 0.6, sheen: 0.25, sheenColor: new THREE.Color('#5a463c') }), T = mat(top, { roughness: 0.9, sheen: 0.8, sheenColor: new THREE.Color('#9fd8c5') }), K = mat('#120b09', { roughness: 0.15, clearcoat: 1 });
  const g = new THREE.Group(), prof = [[0.02, -2.5], [0.8, -2.5], [0.84, -1.8], [0.88, -1], [0.86, -0.62], [0.7, -0.34], [0.42, -0.17], [0.27, -0.1], [0.02, -0.08]].map((q) => new THREE.Vector2(...q));
  const torso = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(50), 48), T); torso.scale.z = 0.66; g.add(torso);
  const col = mesh(new THREE.TorusGeometry(0.29, 0.055, 12, 40), mat(trim, { roughness: 0.9 }), 0, -0.1, 0.02); col.rotation.x = Math.PI / 2 - 0.12; g.add(col, cyl(0.2, 0.24, 0.42, S, 0, 0.05, 0));
  const head = new THREE.Group(); head.position.y = 0.22; g.add(head);
  const sk = ball(0.52, S, 0, 0.5, 0, 48); sk.scale.set(0.94, 1.1, 0.96); const jaw = ball(0.36, S, 0, 0.2, 0.1, 32); jaw.scale.set(1, 0.82, 0.95); head.add(sk, jaw, (() => { const n = ball(0.062, S, 0, 0.385, 0.52, 20); n.scale.set(1, 0.85, 0.8); return n; })());
  [-1, 1].forEach((s) => { const e = ball(0.11, S, s * 0.49, 0.42, 0, 20); e.scale.set(0.5, 1, 0.8); const ey = ball(0.05, K, s * 0.19, 0.5, 0.47, 20); ey.scale.set(1, 1.25, 0.6); head.add(e, ey, limb([s * 0.12, 0.66, 0.49], [s * 0.28, 0.655, 0.43], 0.018, Hm)); });
  head.add(tube([[-0.13, 0.24 + 0.04 * smile, 0.45], [0, 0.24 - 0.04 * smile, 0.475], [0.13, 0.24 + 0.04 * smile, 0.45]], 0.016, mat('#5a2a20', { roughness: 0.5 }), 20));
  const cap = mesh(new THREE.SphereGeometry(0.57, 48, 32, 0, TAU, 0, 1.75), Hm, 0, 0.53, -0.045); cap.scale.set(0.97, 1.1, 1); cap.rotation.x = -0.52; head.add(cap);
  if (style === 'bun') head.add(ball(0.25, Hm, 0, 1.12, -0.3, 28));
  if (style === 'long') { const l = mesh(new THREE.SphereGeometry(0.62, 40, 30), Hm, 0, 0.2, -0.2); l.scale.set(0.95, 1.25, 0.62); head.add(l); }
  if (style === 'short') for (let i = 0; i < 150; i++) { const a = i * 2.39996, h = 0.16 + 0.84 * (i / 150), r = Math.sqrt(1 - h * h), x = Math.cos(a) * r * 0.55, z = Math.sin(a) * r * 0.55 - 0.03, y = 0.6 + h * 0.52; if (z > 0.3 && y < 0.9) continue; head.add(ball(0.085 + 0.035 * rnd(i + 8), Hm, x, y + (z > 0 ? 0.03 : 0), z, 10)); }
  if (style === 'tails') [-1, 1].forEach((s) => head.add(ball(0.2, Hm, s * 0.6, 0.55, -0.12, 20), ball(0.15, Hm, s * 0.68, 0.32, -0.12, 20)));
  const [el, ha] = arms; [-1, 1].forEach((s) => g.add(limb([s * 0.74, -0.5, 0], [s * el[0], el[1], el[2]], 0.2, T, 0.17), limb([s * el[0], el[1], el[2]], [s * ha[0], ha[1], ha[2]], 0.165, T, 0.13), ball(0.15, S, s * ha[0] * 0.92, ha[1] + 0.08, ha[2] + 0.06, 20)));
  g.userData.head = head; return g;
}
