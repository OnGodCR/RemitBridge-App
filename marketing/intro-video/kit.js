// Shared pieces: math, materials, canvas-drawn textures and the small shaders.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

export const W = 1920, H = 1080, TAU = Math.PI * 2;
// The app's tokens (mobile/src/constants/theme.ts), plus set-dressing colors.
export const C = { green: '#14705a', deep: '#0b4f3f', depth: '#0e4a3c', mint: '#e8f2ee', mint2: '#cde5dc', mid: '#46a085', pale: '#8fcab6', ink: '#1c2024', lamp: '#ffc58a' };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const p = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, k) => a + (b - a) * k;
export const out = (x) => 1 - Math.pow(1 - x, 4);
export const inn = (x) => x * x * x;
export const io = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const smooth = (x) => x * x * (3 - 2 * x);
export const back = (x, c = 1.9) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const mixV = (a, b, k) => a.map((q, i) => mix(q, b[i], k));

// ---- materials ----
// Paint: long soft strokes in the color, fine bristle ridges in the surface. The ridges fade out
// before they get smaller than a pixel, so nothing shimmers.
export function painted(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPaint;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPaint;
float ph(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float pn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 w=vPaint+.12*vec3(pn(vPaint*3.),pn(vPaint*3.+9.),0.); float broad=pn(w*vec3(1.6,4.5,1.6)+3.), mid=pn(w*vec3(4.,15.,4.)); diffuseColor.rgb*=1.+.2*(broad-.5)+.13*(mid-.5); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,1.,.93),pn(vPaint*2.2+20.)*.6); }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 b=vPaint*vec3(9.,24.,9.); float px=max(length(dFdx(b)),length(dFdy(b))), hh=(pn(b)+.5*pn(vPaint*vec3(7.,16.,7.)+5.))*.0042*(1.-smoothstep(.3,.9,px));
vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(dt)*normal-g); }`);
}
const cache = new Map();
export function mat(color, o = {}) {
  const key = o.map || o.bumpMap || o.emissiveMap || o.unique ? null : color + JSON.stringify(o);
  if (key && cache.has(key)) return cache.get(key);
  // Everything is painted by hand unless it says `raw`: matte, a little uneven, with brush marks
  // you can see up close. The phone and the sunglasses are the only real gloss in the film.
  const { unique, raw, ...rest } = o, q = { roughness: 0.7, metalness: 0, ...rest };
  if (!raw) { q.roughness = Math.max(0.62, q.roughness); q.metalness = Math.min(0.12, q.metalness); q.clearcoat = 0; }
  const m = new THREE.MeshPhysicalMaterial({ color, ...q });
  if (!raw) m.onBeforeCompile = painted;
  if (key) cache.set(key, m);
  return m;
}
export const glowMat = (color, k = 1, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), ...o });

export function mesh(geo, m, x = 0, y = 0, z = 0) { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; }
export function box(w, h, d, m, x = 0, y = 0, z = 0, r = 0.04) { r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); return mesh(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z); }
export const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, s = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z);
export const ball = (r, m, x = 0, y = 0, z = 0, s = 32) => mesh(new THREE.SphereGeometry(r, s, s * 0.75 | 0), m, x, y, z);
export function limb(a, b, r, m, r2 = r) { // a rounded stick from a to b
  const A = v3(...a), B = v3(...b), g = new THREE.Group(), c = cyl(r2, r, A.distanceTo(B), m, 0, 0, 0, 20);
  c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), B.clone().sub(A).normalize());
  g.add(c, ball(r, m, ...a, 16), ball(r2, m, ...b, 16)); return g;
}
export const tube = (pts, r, m, seg = 48) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => v3(...q))), seg, r, 12), m);
export const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
export const put = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };
export function roundedRect(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
// A flat rounded card whose texture coordinates run 0..1 (or the crop given) across it.
export function card(w, h, r, crop = [0, 0, 1, 1]) { const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 12), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, crop[0] + (a.getX(i) / w + 0.5) * (crop[2] - crop[0]), crop[1] + (a.getY(i) / h + 0.5) * (crop[3] - crop[1])); return g; }
export function slab(w, h, d, r, bevel = 0.03) { const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, Math.max(0.01, r - bevel)), { depth: d - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 16 }); g.translate(0, 0, -d / 2 + bevel); return g; }
export function text3(font, s, size, depth, m, bevel = 0.02) { const g = new TextGeometry(s, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelSize: bevel * size, bevelThickness: bevel * size, bevelSegments: 4 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, 0, -depth / 2); const q = mesh(g, m); q.userData.w = b.max.x - b.min.x; return q; }

// Many copies of one shape. fn(i) returns [x, y, z, rx, ry, rz, sx, sy, sz, color?] or null.
const D = new THREE.Object3D(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
export function many(geo, m, n, fn) { const q = new THREE.InstancedMesh(geo, m, n); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.userData.fn = fn; refresh(q, fn); return q; }
export function refresh(q, fn = q.userData.fn) {
  for (let i = 0; i < q.count; i++) { const a = fn(i); if (!a) { q.setMatrixAt(i, Z); continue; }
    D.position.set(a[0], a[1], a[2]); D.rotation.set(a[3] || 0, a[4] || 0, a[5] || 0); D.scale.set(a[6] ?? 1, a[7] ?? a[6] ?? 1, a[8] ?? a[6] ?? 1); D.updateMatrix(); q.setMatrixAt(i, D.matrix); if (a[9]) q.setColorAt(i, new THREE.Color(a[9])); }
  q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true;
}

// ---- textures ----
export function canvasTex(w, h, draw, { data = false, repeat } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 16; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
function speckle(g, w, h, n, seed, a, size = 2) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd(i + seed) > 0.5 ? '255,255,255' : '0,0,0'},${a * rnd(i * 3 + seed)})`; g.fillRect(rnd(i * 5 + seed) * w, rnd(i * 7 + seed) * h, size * (0.5 + rnd(i)), size * (0.5 + rnd(i + 9))); } }
export const grain = (repeat = [1, 1]) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, 3, 0.35, 3); speckle(g, w, h, 500, 8, 0.12, 40); }, { data: true, repeat });
export const wood = (base, repeat = [1, 1], planks = 5) => canvasTex(1024, 1024, (g, w, h) => {
  const ph = h / planks;
  for (let q = 0; q < planks; q++) { g.fillStyle = base; g.fillRect(0, q * ph, w, ph); g.fillStyle = `rgba(0,0,0,${0.22 * rnd(q + 4)})`; g.fillRect(0, q * ph, w, ph);
    for (let i = 0; i < 90; i++) { const y0 = q * ph + rnd(i + q * 99) * ph; g.strokeStyle = `rgba(${rnd(i) > 0.45 ? '20,8,2' : '255,225,190'},${0.05 + 0.14 * rnd(i + 7)})`; g.lineWidth = 1 + 2 * rnd(i + 2); g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.006 + i + q) * 7 + Math.sin(x * 0.021 + q * 3) * 3); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, q * ph, w, 4); }
}, { repeat });
// A wall of windows: one drawing for color, one for what glows.
export function facade(cols, rows, seed, wall, litShare = 0.35) {
  const cw = 96, ch = 128;
  const paint = (lit) => canvasTex(cols * cw, rows * ch, (g, w, h) => {
    g.fillStyle = lit ? '#000' : wall; g.fillRect(0, 0, w, h);
    if (!lit) { speckle(g, w, h, 9000, seed, 0.09, 3); for (let y = 0; y < h; y += 8) for (let x = (y / 8 % 2) * 9; x < w; x += 18) { g.fillStyle = `rgba(0,0,0,${0.05 + 0.13 * rnd(x * 3 + y * 7 + seed)})`; g.fillRect(x, y, 17, 7); } }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * cw + 24, y = r * ch + 24, ww = 48, hh = 76, id = seed * 31 + r * 17 + c * 5, on = rnd(id) < litShare;
      if (!lit) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x - 6, y - 6, ww + 14, hh + 16); g.fillStyle = '#b9c8c1'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10); g.fillStyle = '#d5e0da'; g.fillRect(x - 9, y + hh + 4, ww + 18, 7); }
      const q = g.createLinearGradient(x, y, x, y + hh);
      if (on) { const warm = ['#ffcf9a', '#ffdcb5', '#f7b77c', '#cfe9df'][id % 4]; q.addColorStop(0, warm); q.addColorStop(1, lit ? '#8a5a33' : '#c98d59'); } else { q.addColorStop(0, lit ? '#000' : '#1c3b36'); q.addColorStop(1, lit ? '#000' : '#0a1a17'); }
      g.fillStyle = q; g.fillRect(x, y, ww, hh);
      if (on) { g.fillStyle = 'rgba(40,18,8,0.55)'; const k = id % 5; if (k === 0) { g.fillRect(x, y, 13, hh); g.fillRect(x + ww - 13, y, 13, hh); } if (k === 1) g.fillRect(x, y, ww, hh * 0.35); if (k === 2) { g.fillRect(x, y, 11, hh); g.beginPath(); g.moveTo(x + 26, y + 44); g.lineTo(x + 38, y + 44); g.lineTo(x + 42, y + 56); g.lineTo(x + 22, y + 56); g.fill(); g.fillRect(x + 31, y + 56, 2, 14); g.fillRect(x + 20, y + 70, 28, 6); } if (k === 3) { g.fillRect(x + 9, y + 65, 12, 11); g.lineWidth = 2.4; g.strokeStyle = 'rgba(40,18,8,0.55)'; for (let j = -3; j <= 3; j++) { g.beginPath(); g.moveTo(x + 15, y + 66); g.quadraticCurveTo(x + 15 + j * 2, y + 50, x + 15 + j * 4.4, y + 46 + Math.abs(j) * 3); g.stroke(); } } if (k === 4) for (let j = 0; j < hh; j += 6) g.fillRect(x, y + j, ww, 2); }
      g.fillStyle = lit ? '#000' : '#b9c8c1'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.45, ww, 4);
    }
  });
  return { map: paint(false), emissiveMap: paint(true) };
}

// ---- small shaders ----
export const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }`;
const PASS_UV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
export function shaderPlane(w, h, uniforms, frag, o = {}) { const m = new THREE.ShaderMaterial({ uniforms, vertexShader: PASS_UV, fragmentShader: `varying vec2 vUv; ${NOISE} ${frag}`, transparent: true, depthWrite: false, ...o }); const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.userData.u = uniforms; return q; }

// A surface that looks through to the next scene. The next scene is drawn first, full frame,
// and shown at the same screen position, so when the surface fills the frame the cut is invisible.
export const shine = { env: null }; // the soft-box light that polished metal always reflects
export const portalU = { tex: { value: null } };
export function portalMat(k = { value: 0 }, tint = '#000000', o = {}) {
  const m = new THREE.ShaderMaterial({ uniforms: { tex: portalU.tex, k, tint: { value: new THREE.Color(tint) }, res: { value: new THREE.Vector2(W, H) } }, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D tex; uniform float k; uniform vec3 tint; uniform vec2 res; void main(){ gl_FragColor=vec4(texture2D(tex,gl_FragCoord.xy/res).rgb,k); }', transparent: true, ...o });
  m.userData.k = k; return m;
}

// Makes a material burn away as u.value goes 0 to 1, with a pale torn edge.
export function dissolvable(root) {
  const u = { value: 0 }, seen = new Map();
  root.traverse((q) => { if (!q.isMesh) return; if (!seen.has(q.material)) { const m = q.material.clone(); m.onBeforeCompile = (s) => { painted(s); s.uniforms.uD = u;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uD; ${NOISE} float dn;`).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\ndn=.55*fbm(vWP.xy*3.+vWP.z*2.)+.45*(1.-clamp(vWP.y/2.6,0.,1.)); if(uD>0. && dn<uD*1.15) discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif(uD>0.) gl_FragColor.rgb+=vec3(.5,.46,.38)*.55*smoothstep(.035,0.,dn-uD*1.15);'); };
    m.customProgramCacheKey = () => 'dissolve'; seen.set(q.material, m); } q.material = seen.get(q.material); });
  root.userData.dissolve = (k) => { u.value = k; root.visible = k < 0.999; root.traverse((q) => { if (q.isMesh) q.castShadow = k < 0.45; }); };
  return root;
}

// Image-based light: soft boxes in a dark room, which is what gives metal and gloss their shape.
export function softboxes(renderer, base, lights) { const s = new THREE.Scene(); s.background = new THREE.Color(base); lights.forEach(([x, y, z, w, h, c, k]) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glowMat(c, k, { side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); }); const g = new THREE.PMREMGenerator(renderer), r = g.fromScene(s, 0.03).texture; g.dispose(); return r; }
