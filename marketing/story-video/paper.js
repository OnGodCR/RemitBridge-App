// The workshop: everything in the film is cut from paper on a table, except the coins, the thread,
// the scissors and Remmy. This file makes the paper and moves it by hand, twelve poses a second.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

export const FPS = 12, TAU = Math.PI * 2;
export const C = { white: '#f3f5f0', snow: '#fbfcf9', mint: '#dcebe4', mint2: '#bfdccf', pale: '#8fcab6', mid: '#46a085', green: '#14705a', deep: '#0b4f3f', night: '#083a2f', ink: '#1c2a26', gold: '#e9a93a', goldDk: '#c98a20', cloth: '#e7a53b' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const p = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, k) => a + (b - a) * k;
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const ease = {
  hand: (x) => { return 0.55 * x + 0.45 * (1 - Math.pow(1 - x, 2.4)); }, // pushed by a hand, a bit less each time
  out: (x) => 1 - Math.pow(1 - x, 3), in: (x) => x * x * x, io: (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, lin: (x) => x,
  drop: (x) => x < 0.62 ? Math.pow(x / 0.62, 2) : 1 - 0.09 * Math.sin((x - 0.62) / 0.38 * Math.PI),
};
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- paper ----
const PAPER = `
varying vec3 vP; uniform float uSeed, uInk, uTable,uGrain;
float ph(vec2 p){ p=fract(p*vec2(123.34,456.21)+uSeed); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float pn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y); }
float tooth(vec2 p){ float a=0.; a+=.5*pn(p*26.); a+=.3*pn(p*61.+7.); a+=.2*pn(mat2(.8,.6,-.6,.8)*p*vec2(18.,95.)); return a; }
float buckle(vec2 p){ vec2 q=p*.33+uSeed*9.; float a=pn(q), b=pn(q*2.1+4.); return a*.7+.3*b; } // a big sheet never lies flat
float crumb(vec2 p){ vec2 i=floor(p*2.3), f=fract(p*2.3)-.5; float h=ph(i+3.7); vec2 o=(vec2(ph(i+11.),ph(i+23.))-.5)*.8; float a=ph(i+31.)*6.3, r=.012+.03*ph(i+41.); vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*(f-o); d.x*=.45; return step(.94,h)*(1.-smoothstep(r*.55,r,length(d))); }
float fiber(vec2 p){ float s=0.; for(int i=0;i<3;i++){ float a=float(i)*1.9+uSeed*6.; vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p*vec2(3.1,46.); s+=smoothstep(.86,.97,pn(q+float(i)*13.)); } return s; }`;
export function paperMat(color, { map = null, seed = 1, rough = 0.93, side = THREE.FrontSide, table = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, map, roughness: rough, metalness: 0, side });
  m.onBeforeCompile = (s) => { s.uniforms.uSeed = { value: rnd(seed) }; s.uniforms.uInk = { value: map ? 0.35 : 1 }; s.uniforms.uTable = { value: table ? 1 : 0 }; s.uniforms.uGrain = { value: rough < 0.6 ? 0.1 : 1 }; /* photo paper is smooth */
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PAPER)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float t=tooth(vP.xy), b=pn(vP.xy*1.3+3.); diffuseColor.rgb*=1.+(.09*(t-.5)+.05*(b-.5))*mix(.6,1.,uInk)*uGrain; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.12+.02,.35*fiber(vP.xy)*uInk); if(uTable>.5){ diffuseColor.rgb*=.965+.07*pn(vP.xy*.5+8.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.16,.12),.62*crumb(vP.xy)+.4*crumb(vP.xy*2.9+5.)); } }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hh=(tooth(vP.xy)+.25*fiber(vP.xy))*.0075*uGrain+uTable*.115*buckle(vP.xy); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(dt)*normal-g); }`); };
  m.customProgramCacheKey = () => 'paper'; return m;
}
export const lighten = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k).getHexString();

// Scissors never cut a perfect line: the outline wanders a little and corners stay corners.
function cutLine(pts, wob, seed) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], L = a.distanceTo(b), k = Math.max(1, Math.ceil(L / 0.32)); const nx = -(b.y - a.y) / (L || 1), ny = (b.x - a.x) / (L || 1);
    for (let j = 0; j < k; j++) { const q = j / k, w = wob * (rnd(seed * 31 + i * 7.3 + j * 3.1) - 0.5) * (j ? 1.6 : 0.8); out.push(new THREE.Vector2(mix(a.x, b.x, q) + nx * w, mix(a.y, b.y, q) + ny * w)); } }
  return out;
}
const tess = new Map();
// shape: a THREE.Shape. th: thickness. curl: how much the sheet lifts at its ends.
export function cut(shape, color, { th = 0.05, curl = 0, wob = 0.022, seed = 1, map = null, div = 14, core = 0.42, box = null, rough, table = false } = {}) {
  wob *= 1.7; // shaky on purpose
  const gapMin = Math.max(1e-4, wob * 2.2), ex = shape.extractPoints(div), clean = (a) => { const q = []; a.forEach((v) => { if (!q.length || v.distanceTo(q.at(-1)) > gapMin) q.push(v); }); while (q.length > 3 && q[0].distanceTo(q.at(-1)) <= gapMin) q.pop(); return q; }; // points closer than the wobble would cross over
  const s = new THREE.Shape(cutLine(clean(ex.shape), wob, seed)); s.holes = ex.holes.map((h, i) => new THREE.Path(cutLine(clean(h), wob * 0.7, seed + i + 5)));
  let g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 1, bevelOffset: -0.007, curveSegments: 1 });
  g.computeBoundingBox(); const b = box || [g.boundingBox.min.x, g.boundingBox.min.y, g.boundingBox.max.x, g.boundingBox.max.y];
  if (curl) { const n0 = g.groups[0].count, N = g.attributes.position.count; // keep the front and the edge apart while the sheet is cut finer
    const col = new Float32Array(N * 3); for (let i = 0; i < N; i++) col[i * 3] = i < n0 ? 0 : 1; g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g = new TessellateModifier(0.42, 5).modify(g);
    const P = g.attributes.position, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, hw = Math.max(0.3, (b[2] - b[0]) / 2), hh = Math.max(0.3, (b[3] - b[1]) / 2), a = rnd(seed + 40), c2 = rnd(seed + 41);
    for (let i = 0; i < P.count; i++) { const u = (P.getX(i) - cx) / hw, v = (P.getY(i) - cy) / hh; P.setZ(i, P.getZ(i) + curl * (0.55 * (a > 0.5 ? u * u : v * v) + 0.45 * Math.pow(clamp((u * (c2 > 0.5 ? 1 : -1) + v) / 2), 2) * 2)); }
    g.computeVertexNormals(); const E = g.attributes.color, front = [], edge = []; for (let i = 0; i < P.count; i += 3) (E.getX(i) < 0.5 ? front : edge).push(i, i + 1, i + 2); g.setIndex([...front, ...edge]); g.clearGroups(); g.addGroup(0, front.length, 0); g.addGroup(front.length, edge.length, 1); g.deleteAttribute('color'); }
  const P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, (P.getX(i) - b[0]) / (b[2] - b[0]), (P.getY(i) - b[1]) / (b[3] - b[1]));
  const m = new THREE.Mesh(g, [paperMat(map ? '#ffffff' : color, { map, seed, rough, table }), paperMat(lighten(color, core), { seed })]); m.castShadow = m.receiveShadow = true; m.userData.th = th; return m;
}
export function rectShape(w, h, r = 0.06) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
export const rect = (w, h, color, o = {}) => cut(rectShape(w, h, o.r ?? 0.05), color, o);
export const disc = (r, color, o = {}) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU); return cut(s, color, { div: 40, wob: 0.012, ...o }); };
export const oval = (a, b, color, o = {}) => { const s = new THREE.Shape(); s.absellipse(0, 0, a, b, 0, TAU); return cut(s, color, { div: 40, wob: 0.014, ...o }); };
export const poly = (pts, color, o = {}) => cut(new THREE.Shape(pts.map((q) => new THREE.Vector2(...q))), color, o);
// A drawing written as an SVG path, y down, in its own units.
export function svg(d, color, { s = 1, ox = 0, oy = 0, ...o } = {}) {
  const sp = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0], sh = sp.toShapes(), g = new THREE.Group();
  const f = (v) => new THREE.Vector2((v.x - ox) * s, -(v.y - oy) * s);
  sh.forEach((q, i) => { const e = q.extractPoints(o.div || 14), n = new THREE.Shape(e.shape.map(f).reverse()); n.holes = e.holes.map((h) => new THREE.Path(h.map(f).reverse())); g.add(cut(n, color, { ...o, seed: (o.seed || 1) + i })); });
  return g;
}
export function letters(font, str, size, color, o = {}) { const g = new THREE.Group(), track = o.track ?? 0.012 * size; let x = 0; [...str].forEach((ch, i) => { if (ch === ' ') { x += size * 0.32; return; } const sh = font.generateShapes(ch, size); const l = new THREE.Group(); let mnx = 1e9, mxx = -1e9; sh.forEach((s) => s.getPoints(8).forEach((q) => { mnx = Math.min(mnx, q.x); mxx = Math.max(mxx, q.x); })); const c = (mnx + mxx) / 2; sh.forEach((s, j) => { const m = cut(s, color, { th: 0.05, wob: 0.013 * size, div: 10, ...o, seed: (o.seed || 3) + i * 5 + j }); m.position.x = -c; l.add(m); }); l.position.x = x + (mxx - mnx) / 2; x += mxx - mnx + track + size * 0.05; g.add(l); }); const w = x - track; g.children.forEach((l) => { l.position.x -= w / 2; l.userData.home = l.position.x; }); g.userData.w = w; return g; }
export function canvasTex(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 16; return t; }
export const print = (w, h, draw, o = {}) => rect(w, h, o.color || C.white, { map: canvasTex(Math.round(w * (o.px || 220)), Math.round(h * (o.px || 220)), (g, W, H) => { g.fillStyle = o.color || C.white; g.fillRect(0, 0, W, H); g.save(); g.scale(o.px || 220, o.px || 220); draw(g, w, h); g.restore(); }), curl: Math.min(0.09, w * 0.022), ...o });

// ---- the things that aren't paper ----
export const env = { map: null };
export const metal = (color, rough = 0.32, k = 1) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, envMap: env.map, envMapIntensity: k });
let coinG, coinM;
export function coin(r = 0.36) {
  if (!coinG) { const pts = [[0, 0], [0.97, 0], [1, 0.03], [1, 0.17], [0.97, 0.2], [0.86, 0.2], [0.83, 0.165], [0, 0.165]].map((q) => new THREE.Vector2(...q)); coinG = new THREE.LatheGeometry(pts, 72); coinG.rotateX(Math.PI / 2);
    // The bridge from the logo, pressed into the face.
    const bump = canvasTex(512, 512, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); g.filter = 'blur(2.5px)'; g.strokeStyle = '#fff'; g.lineWidth = 40; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(112, 292); g.quadraticCurveTo(256, 172, 400, 292); g.stroke(); g.beginPath(); g.moveTo(190, 392); g.lineTo(190, 354); g.quadraticCurveTo(256, 294, 322, 354); g.lineTo(322, 392); g.stroke(); for (let i = 0; i < 40; i++) { g.fillStyle = '#ddd'; g.beginPath(); g.arc(256 + 238 * Math.cos(i / 40 * TAU), 256 + 238 * Math.sin(i / 40 * TAU), 7, 0, TAU); g.fill(); } }, { data: true });
    const P = coinG.attributes.position, uv = coinG.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 1.75 + 0.5, P.getY(i) / 1.75 + 0.5);
    coinM = metal('#eeb04a', 0.36, 1.15); coinM.bumpMap = bump; coinM.bumpScale = 5; }
  const m = new THREE.Mesh(coinG, coinM); m.castShadow = m.receiveShadow = true; m.scale.setScalar(r); const g = new THREE.Group(); g.add(m); g.userData.coin = m; return g;
}
// Thread: a twisted cotton cord through a list of points. Rebuilt when it moves.
export function thread(color, r = 0.045) {
  const tx = canvasTex(64, 32, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 32); for (let i = -2; i < 6; i++) { g.strokeStyle = 'rgba(0,0,0,.34)'; g.lineWidth = 5; g.beginPath(); g.moveTo(i * 16, 34); g.lineTo(i * 16 + 26, -2); g.stroke(); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  const mt = new THREE.MeshStandardMaterial({ color, map: tx, roughness: 1 }), m = new THREE.Mesh(new THREE.BufferGeometry(), mt); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  let last = ''; m.userData.set = (pts, k0 = 0, k1 = 1) => { if (pts.length < 2 || k1 - k0 <= 0.004) { m.visible = false; return; } const key = pts.flat().map((q) => q.toFixed(3)).join() + k0.toFixed(3) + k1.toFixed(3); if (key === last) return; last = key;
    const full = new THREE.CatmullRomCurve3(pts.map((q) => v3(q[0], q[1], q[2] ?? r)), false, 'centripetal'), part = new THREE.Curve(); part.getPoint = (u) => full.getPointAt(clamp(mix(k0, k1, u))); const L = full.getLength() * (k1 - k0), seg = Math.max(8, Math.min(2600, Math.round(L * 14))); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(part, seg, r, 8); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / (r * 5)); };
  return m;
}
export const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
export const at = (o, x, y, z = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.z = rz; o.scale.setScalar(s); return o; };

// ---- moving things by hand ----
// keys: [time, {x, y, z, rx, ry, rz, s}, ease?]. Before the first key the thing isn't on the table.
// Every pose is a hair off, the way it is when fingers put it there, and things at rest still get nudged.
let seedN = 1;
export const EVENTS = []; // every move, so the sound effects land where the pictures do
const size = new THREE.Vector3();
export function act(o, keys, { stay = false, jit = 1 } = {}) { o.userData.seed ??= seedN++;
  { const st = { x: 0, y: 0, z: 0 }; new THREE.Box3().setFromObject(o).getSize(size); keys.forEach(([t, k, e], i) => { const q = { ...st }; Object.assign(st, k); if (i && Object.keys(k).length) { const d = Math.hypot(st.x - q.x, st.y - q.y, st.z - q.z); if (d > 0.25) EVENTS.push({ a: keys[i - 1][0], b: t, d: +d.toFixed(2), drop: e === 'drop', out: Math.abs(st.x) > 10 || Math.abs(st.y) > 6.5, coin: !!o.userData.coin, area: +(size.x * size.y).toFixed(2) }); } }); }
  return (t) => { let f = Math.floor(t * FPS + 1e-6), T = f / FPS; if (T < keys[0][0] - 1e-6 && !stay) { o.visible = false; return; } o.visible = true; const sd = o.userData.seed;
    let i = 0; while (i < keys.length - 1 && T >= keys[i + 1][0] - 1e-6) i++;
    let st = {}; for (let j = 0; j <= i; j++) Object.assign(st, keys[j][1]); let mv = 0; const nx = keys[i + 1]; let wx = 0, wy = 0;
    if (nx && nx[2] === 'drop') { Object.assign(st, nx[1]); const n = Math.round((T - keys[i][0]) * FPS); if (n < 2) { st.rz = (st.rz || 0) + (rnd(sd * 5 + 2) - 0.5) * 0.34 * jit; wx = (rnd(sd * 5 + 3) - 0.5) * 0.3 * jit; wy = (rnd(sd * 5 + 4) - 0.5) * 0.3 * jit; } } // set down crooked, then straightened
    else if (nx && T > keys[i][0] + 1e-6 && !nx[3]) { let k = p(T, keys[i][0], nx[0]); const goal = { ...st, ...nx[1] }, moves = Object.keys(nx[1]).length > 0, L = nx[0] - keys[i][0];
      if (moves && jit) { if (k > 0.1 && k < 0.9) k = clamp(k + (rnd(sd * 3 + f * 1.9) - 0.5) * 0.22 * Math.min(1, 0.4 / L)); const dx = (goal.x || 0) - (st.x || 0), dy = (goal.y || 0) - (st.y || 0), D = Math.hypot(dx, dy); if (D > 0.6 && k < 0.98) { const w = (rnd(sd * 9 + f * 2.3) - 0.5) * Math.min(0.42, D * 0.05) * jit; wx = -dy / D * w; wy = dx / D * w; } } // no two pushes are the same length, or quite in line
      const e = ease[nx[2] || 'hand'](k); for (const q in goal) st[q] = mix(st[q] ?? (q === 's' ? 1 : 0), goal[q], e); mv = moves ? 1 : 0; }
    const nudge = Math.floor((f + sd * 5) / 9), J = (n) => jit * (rnd(sd * 17 + (mv ? f : nudge) * 3.7 + n) - 0.5) * (mv || (rnd(sd + nudge * 1.3) > 0.55 ? 0.3 : 0.12)); o.position.set((st.x || 0) + J(1) * 0.06 + wx, (st.y || 0) + J(2) * 0.06 + wy, st.z || 0); o.rotation.set(st.rx || 0, st.ry || 0, (st.rz || 0) + J(3) * 0.085); o.scale.setScalar(st.s ?? 1); if (st.sy) o.scale.y *= st.sy; if (st.hide) o.visible = false; };
}
// Shorthands for the usual ways a thing arrives.
export const slideIn = (o, t0, from, to, d = 0.5) => act(o, [[t0, { ...to, ...from }], [t0 + d, to]]);
export const dropIn = (o, t0, to, d = 0.34, h = 3.2, tilt = 0.25) => act(o, [[t0, { ...to, z: (to.z || 0) + h, rz: (to.rz || 0) + tilt, rx: 0.18 }], [t0 + d, { rz: 0, ...to, rx: 0 }, 'drop']]);
export { THREE, RoundedBoxGeometry };
