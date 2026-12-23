// The opening of every vertical clip: a coin smashes the dark glass, Remmy drops in with the
// sunglasses, and the camera dives through a lens into the clip. Same cast and materials as the
// trailer (../intro-video). Times are in seconds.
import '../intro-video/shadows.js';
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { shine, clamp, p, mix, out, inn, io, smooth, back, rnd, v3, mat, mesh, box, text3, group, wood, softboxes } from '../intro-video/kit.js';
import { makeRemmy, makeCoin } from '../intro-video/props.js';

export const HIT = 0.4, SLAM = 1.42, DIVE = 1.86, END = 2.62;
export async function makeIntro(canvas, name = 'RemitBridge') {
  const W = 1080, H = 1920, R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const font = new FontLoader().parse(await new TTFLoader().loadAsync('/site/fonts/PlusJakartaSans_800ExtraBold.ttf'));
  const env = shine.env = softboxes(R, '#2a3f38', [[0, 14, 4, 16, 9, '#ffffff', 7], [-15, 4, 6, 6, 14, '#eafff7', 6], [15, 5, 3, 5, 13, '#d5fff0', 5], [0, -12, 0, 26, 26, '#1b7a62', 0.8], [0, 5, 16, 5, 3, '#ffffff', 5]]);
  const S = new THREE.Scene(); S.environment = env; S.background = new THREE.Color('#0a2f26');
  const FLOOR = -2.95;
  const wall = mesh(new THREE.PlaneGeometry(60, 60), mat('#1f6a57', { unique: 1 }), 0, 0, -15); S.add(wall);
  const floor = mesh(new THREE.PlaneGeometry(40, 40), mat('#ffffff', { map: wood('#2a5a4c', [2, 3], 7), roughness: 0.9 }), 0, FLOOR, -3); floor.rotation.x = -Math.PI / 2; S.add(floor);
  // Doorway arches, the shape in the logo, one behind another.
  const door = (r, w, h) => { const q = new THREE.Shape(), a = r + w; q.moveTo(-a, 0); q.lineTo(-a, h); q.absarc(0, h, a, Math.PI, 0, true); q.lineTo(a, 0); q.lineTo(r, 0); q.lineTo(r, h); q.absarc(0, h, r, 0, Math.PI, false); q.lineTo(-r, 0); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth: 0.3, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 64 }); };
  const arches = ['#46a085', '#e8f2ee', '#14705a', '#cde5dc', '#46a085'].map((c, i) => { const q = group(mesh(door(2.5 - i * 0.05, 0.62, 4.1), mat(c)), ...[-1, 1].map((s) => box(0.95, 0.16, 1, mat('#3a2d22'), s * (2.81 - i * 0.05), 0.08, 0.15, 0.02))); q.position.set(0, FLOOR, -1.6 - i * 2.1); S.add(q); return q; });
  const remmy = makeRemmy({ fog: false }); remmy.scale.setScalar(1.5); S.add(remmy);
  // The sunglasses' left lens cuts a hole in the picture, and the clip shows through it.
  const hole = { value: 0 }; remmy.traverse((q) => { if (q.material?.type === 'ShaderMaterial') q.material = new THREE.ShaderMaterial({ uniforms: { k: hole }, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; void main(){ gl_FragColor=vec4(0.,0.,0.,k); }', transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }); });
  const coin = makeCoin(font); S.add(coin);
  const row = (s, width, max, y, z, m, at, step) => { const probe = [...s].map((c) => c === ' ' ? null : text3(font, c, 1, 0.24, m, 0.008)), adv = (c) => font.data.glyphs[c].ha / font.data.resolution; let x = 0; const xs = [...s].map((c) => { const q = x + adv(c) / 2; x += adv(c); return q; }), k = Math.min(max, width / x); return probe.map((q, i) => { if (!q) return null; q.scale.setScalar(k); S.add(q); return { q, x: (xs[i] - x / 2) * k, y, z, at: at + i * step, k }; }).filter(Boolean); };
  const cream = mat('#ffffff', { roughness: 0.6 });
  const letters = row(name, 4.45, 1, -2.15, 1.5, cream, 0.86, 0.034);
  const seeds = Array.from({ length: 110 }, (_, i) => { const a = i * 2.39996 + rnd(i) * 0.5, r = 12 * Math.pow((i + 0.3) / 110, 0.75); return [Math.cos(a) * r * 0.62, Math.sin(a) * r]; });
  const gm = mat('#0b2a22', { raw: 1, roughness: 0.5, metalness: 0.1, envMapIntensity: 0.55 });
  const shards = seeds.map(([sx, sy], i) => { let poly = [[-9, -15], [9, -15], [9, 15], [-9, 15]]; seeds.forEach(([ox, oy], j) => { if (i === j || !poly.length) return; const nx = ox - sx, ny = oy - sy, c = (ox * ox + oy * oy - sx * sx - sy * sy) / 2, nw = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c; if (da <= 0) nw.push(a); if (da * db < 0) { const f = da / (da - db); nw.push([mix(a[0], b[0], f), mix(a[1], b[1], f)]); } } poly = nw; }); const q = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(([a, b]) => new THREE.Vector2(a - sx, b - sy))), { depth: 0.16, bevelEnabled: false }), gm); q.userData.c = [sx, sy]; S.add(q); return q; });
  const key = new THREE.SpotLight('#fff4e4', 1700, 70, 0.42, 0.35, 2); key.position.set(-5.5, 8, 15); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 4; key.target.position.set(0, -0.2, 0); S.add(key, key.target);
  const fill = new THREE.DirectionalLight('#bfe3d6', 0.95); fill.position.set(5, 6, 10); S.add(fill);
  [[-6, 4, -6], [7, 3, -5]].forEach((q) => { const l = new THREE.DirectionalLight('#dff3ea', 1.1); l.position.set(...q); S.add(l); });

  function update(t) {
    const go = t >= HIT, b = t - HIT, crack = p(t, HIT - 0.04, HIT);
    S.environmentIntensity = go ? 0.26 : 0.5; wall.visible = floor.visible = go; key.intensity = go ? 1700 : 1000; key.color.set(go ? '#fff4e4' : '#d9fff0'); hole.value = p(t, DIVE - 0.04, DIVE + 0.16);
    // The coin comes from beside the camera, goes through the glass and off down the arches.
    const f = p(t, 0, HIT); coin.visible = t < HIT + 0.5; coin.scale.setScalar(1.25); coin.position.set(go ? -1.2 * b : mix(0.12, 0, f), go ? 0.3 + 2.4 * b - 9 * b * b : mix(-0.45, 0.3, f), go ? -26 * b : mix(7, 0.2, f * f * 0.7 + f * 0.3)); coin.rotation.set(0.16 + t * 0.8, -0.42 + (t / HIT) * Math.PI * 2 * 1.07, 0.12 + t * 0.9);
    shards.forEach((q, i) => { const [cx, cy] = q.userData.c, r = Math.hypot(cx, cy - 0.3); if (!go) { q.visible = true; q.position.set(cx, cy, -0.3 + 0.1 * crack * rnd(i)); q.rotation.set(0.05 * crack * (rnd(i + 2) - 0.5), 0.05 * crack * (rnd(i + 4) - 0.5), 0); q.scale.setScalar(1 - 0.03 * crack); return; }
      const v = (9 + 12 * rnd(i + 3)) * (1 + 3 / (1 + r)), a = Math.atan2(cy - 0.3 + 0.4 * (rnd(i) - 0.5), cx + 0.4 * (rnd(i + 5) - 0.5)); q.visible = b < 0.9; q.position.set(cx + Math.cos(a) * v * b, cy + Math.sin(a) * v * b - 6 * b * b, -0.3 + (10 + 18 * rnd(i + 7)) * b); q.rotation.set(b * 10 * (rnd(i + 2) - 0.5), b * 10 * (rnd(i + 4) - 0.5), b * 6 * (rnd(i + 6) - 0.5)); q.scale.setScalar(0.96); });
    arches.forEach((q, i) => { const a = HIT + 0.03 + i * 0.06, k = back(p(t, a, a + 0.34), 1.3); q.visible = t > a; q.rotation.x = -1.5 * (1 - k); });
    // Remmy springs out of the tunnel, lands, and takes the sunglasses.
    const j = out(p(t, HIT + 0.08, HIT + 0.55)), land = Math.sin(p(t, HIT + 0.42, HIT + 0.72) * Math.PI) * 0.1, sl = Math.sin(p(t, SLAM, SLAM + 0.24) * Math.PI) * 0.12, q = p(t, SLAM - 0.36, SLAM), look = t > SLAM - 0.42 && t < SLAM - 0.02 ? 1 : 0;
    remmy.visible = t > HIT + 0.08; remmy.position.set(0, mix(-1.2, 1.35, j) + 1.1 * Math.sin(p(t, HIT + 0.08, HIT + 0.6) * Math.PI) - land - 0.9 * sl + 0.05 * Math.sin(t * 5) * (1 - p(t, DIVE, DIVE + 0.2)), mix(-13, 0, j));
    remmy.rotation.set(look * -0.12 + sl * 0.7, mix(-5.5, 0, j) + 0.12 * Math.sin((t - 1) * 3) * p(t, 1, 1.2) * (1 - p(t, DIVE - 0.2, DIVE)), 0);
    remmy.userData.pose({ ly: look, blink: t > 1.0 && t < 1.07 ? 1 : 0, shades: t < SLAM - 0.36 ? -1 : inn(q), sx: 1 + sl + land * 0.7, sy: 1 - sl - land * 0.7, browUp: look });
    letters.forEach((l) => { const k = back(p(t, l.at, l.at + 0.3), 1.6), h = Math.sin(p(t, SLAM, SLAM + 0.22) * Math.PI) * 0.1; l.q.visible = t > l.at; l.q.position.set(l.x, l.y - 1.6 * (1 - k) + h, l.z + 0.8 * (1 - k)); l.q.rotation.x = 1.1 * (1 - k) - 0.2; });
  }
  const K = new THREE.PerspectiveCamera(40, W / H, 0.02, 200), L = v3(), N = v3();
  function aim(t, jx, jy) {
    let pos = v3(0.5 * Math.sin(t * 1.3), -0.3 + 0.25 * t, mix(13.2, 14.2, out(p(t, HIT, HIT + 0.5))) - 0.5 * p(t, 1, DIVE)), tar = v3(0, 0.05, 0), roll = 0; const k = p(t, DIVE, END - 0.05);
    [[HIT, 0.34], [SLAM, 0.16]].forEach(([c, m]) => { const q = t - c; if (q > 0 && q < 0.4) { const w = m * Math.pow(1 - q / 0.4, 2); tar.x += Math.sin(q * 85) * w; tar.y += Math.cos(q * 71) * w; } });
    if (k > 0) { remmy.updateWorldMatrix(true, true); const l = remmy.userData.lens; l.localToWorld(L.set(0, -0.03, 0.02)); N.set(0, 0, 1).transformDirection(l.matrixWorld); const e = io(p(k, 0, 1)), d = Math.exp(mix(Math.log(pos.distanceTo(L)), Math.log(0.3), smooth(k) * 0.55 + k * 0.45)); const u = pos.clone().sub(L).normalize().lerp(N, smooth(clamp(k * 1.3))).normalize(); pos = L.clone().addScaledVector(u, d); tar.lerp(L, smooth(clamp(k * 2.2))); roll = 0.5 * Math.sin(k * Math.PI) * (1 - 0.3 * e); }
    K.position.copy(pos); K.up.set(Math.sin(roll), Math.cos(roll), 0); K.lookAt(tar); K.setViewOffset(W, H, jx, jy, W, H); K.updateProjectionMatrix(); K.updateMatrixWorld();
  }
  const T = (type, s) => new THREE.WebGLRenderTarget(W, H, { type, samples: s, depthBuffer: !!s }), rA = T(THREE.HalfFloatType, 4), acc = T(THREE.FloatType, 0), vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const addU = { a: { value: rA.texture }, w: { value: 1 } }, add = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: addU, vertexShader: vs, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fragmentShader: 'varying vec2 u; uniform sampler2D a; uniform float w; void main(){ gl_FragColor=min(texture2D(a,u),vec4(14.))*w; }' }));
  const fU = { a: { value: acc.texture }, c: { value: null }, t: { value: 0 }, fl: { value: 0 }, tail: { value: 0 } };
  const fin = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: fU, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D a,c; uniform float t,fl,tail;
    vec3 neutral(vec3 c){ float s=.8-.04,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04; c-=o; float pk=max(c.r,max(c.g,c.b)); if(pk<s) return c; float e=1.-s,np=1.-e*e/(pk+e-s); c*=np/pk; float g=1.-1./(d*(pk-np)+1.); return mix(c,vec3(np),g); }
    float h(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 q=u-.5; vec4 x=texture2D(a,u); float cov=max(1.-clamp(x.a,0.,1.),tail); vec3 c1=x.rgb*1.08; c1*=1.-.3*smoothstep(.12,.5,dot(q,q)); c1+=fl*vec3(.85,1.,.93)*x.a; c1=neutral(c1); c1=mix(c1*12.92,1.055*pow(max(c1,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c1)); c1+=(h(u*vec2(1080.,1920.)+fract(t*7.13)*91.)-.5)*.02; gl_FragColor=vec4(mix(c1,texture2D(c,u).rgb,cov),1.); }` }));
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, loader = new THREE.TextureLoader();
  let clip = null;
  return { END, async grab(t, fps, clipUrl, n = 20) {
    if (clipUrl) { clip?.dispose(); clip = await loader.loadAsync(clipUrl); clip.colorSpace = THREE.NoColorSpace; clip.generateMipmaps = false; clip.minFilter = THREE.LinearFilter; fU.c.value = clip; }
    R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear();
    for (let i = 0; i < n; i++) { const ts = t + (i + 0.5) / n * 0.55 / fps; update(ts); aim(ts, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5); R.setRenderTarget(rA); R.clear(); R.render(S, K); addU.w.value = 1 / n; R.setRenderTarget(acc); R.autoClear = false; add.render(R); R.autoClear = true; }
    fU.t.value = t; fU.fl.value = t >= HIT ? 0.35 * Math.pow(1 - p(t, HIT, HIT + 0.2), 2) : 0; fU.tail.value = p(t, END - 0.06, END - 0.02); R.setRenderTarget(null); fin.render(R); return canvas.toDataURL('image/png').split(',')[1]; } };
}
