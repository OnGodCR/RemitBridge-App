// The film: which set is on screen when, where the camera is, how each shot becomes the next,
// and the renderer. Every frame is the average of many sub-frames, each with its own instant,
// lens position and pixel offset. That gives real motion blur, depth of field, soft shadows
// and clean edges, all from the same loop.
import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { C, W, H, TAU, shine, clamp, p, mix, out, io, inn, smooth, back, rnd, mixV, portalU, softboxes, v3 } from './kit.js';
import { makeWorld, deck, cross, BITES, BITE_T, SENDER, WINDOW } from './world.js';
import { makeKitchen, makeDrop, makeScan, makeMarkup, makeCompare, MONTHS, TICK0, TICK } from './sets.js';
import { overlay } from './type.js';

export const DURATION = 50;
export async function makeFilm(canvas) {
  const gl = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const tl = new THREE.TextureLoader(), tex = async (u) => { const t = await tl.loadAsync(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }, SH = '../../docs/store/screenshots/iphone-6.9/';
  const [ttf, scan, compare, quote] = await Promise.all([new TTFLoader().loadAsync('../../site/fonts/PlusJakartaSans_800ExtraBold.ttf'), tex(SH + '1-scan.png'), tex(SH + '2-compare.png'), tex(SH + '3-quote.png'), document.fonts.load('800 40px PJ'), document.fonts.load('600 40px PJ')]);
  const img = Object.fromEntries(await Promise.all([['apple', '../../site/app-store-badge.svg'], ['google', '../../site/google-play-badge.png']].map(async ([k, u]) => { const i = new Image(); i.src = u; await i.decode(); return [k, i]; })));
  const font = new FontLoader().parse(ttf);
  const night = softboxes(R, '#0a2a24', [[0, 30, -10, 40, 20, '#9fe0cf', 1.6], [-30, 10, 10, 14, 24, '#ffb678', 2.2], [30, 8, 14, 14, 18, '#bff5e2', 2]]);
  const stage = softboxes(R, '#2a3f38', [[0, 14, 4, 16, 9, '#ffffff', 7], [-15, 4, 6, 6, 14, '#eafff7', 6], [15, 5, 3, 5, 13, '#d5fff0', 5], [0, -12, 0, 26, 26, '#1b7a62', 0.8], [0, 5, 16, 5, 3, '#ffffff', 5]]);
  shine.env = stage;
  const sets = { world: makeWorld(font, night), kitchen: makeKitchen(night), drop: makeDrop(font, stage), scan: makeScan(stage, scan), markup: makeMarkup(font, stage, quote), compare: makeCompare(font, stage, compare) };

  // ---- cameras: [position, target, field of view, focus distance or null for the target, aperture] ----
  const lerpCam = (a, b, k) => [mixV(a[0], b[0], k), mixV(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k), mix(a[4], b[4], k)];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const cam = {
    world(t) {
      if (t < 30) { const d = deck(cross(t)), S = SENDER, w = WINDOW;
        const A = [[S[0] - 0.4 - 0.5 * p(t, 0, 2.4), S[1] + 0.5, 8.6 + 0.9 * p(t, 0, 2.4)], [S[0] - 1.75, S[1] + 0.25, S[2]], 30, 9.9, 0.11], B = [[1, 13, 76], [0.5, 9.3, 0], 31, 78, 0.18], F = [[d.x + 4 + 5 * p(t, 6.5, 12), d.y + 3.2, 21], [d.x + 1.6, d.y + 2.1, 0], 32, 21.5, 0.2];
        const G = [[33.5, 5.6, 26], [27.2, 5.0, 0], 32, 25, 0.14], I = [[w[0], w[1] + 0.05, 14], [w[0], w[1], 1], 30, 13, 0.08], J = [[w[0], w[1], 4.2], [w[0], w[1], 0], 30, 3.4, 0.01];
        let c = lerpCam(A, B, io(p(t, 2.0, 5.6))); c = lerpCam(c, F, io(p(t, 5.9, 7.7))); c = lerpCam(c, G, io(p(t, 10.9, 12.5))); c = lerpCam(c, I, smooth(p(t, 12.3, 13.45))); return lerpCam(c, J, inn(p(t, 13.0, 14))); }
      const d = deck(io(p(t, 41.75, 44.3))), wh = 1 - out(p(t, 41.9, 42.35));
      const F = [[d.x + 5, d.y + 4.4, 20], [d.x + 1.6, d.y + 3.6 + 24 * wh, 0], 32, 20.5, 0.18], G = [[34, 5.4, 25], [28.6, 5, 0], 32, 24.5, 0.16], L = [[0, -58, 361], [0, -58, 0], 28.35, 361, 0]; let c = lerpCam(F, G, io(p(t, 43.2, 44.5))); const k = io(p(t, 44.95, 46.1)); return lerpCam(c, L, k); },
    kitchen(t) { const k = out(p(t, 13, 15.4)), e = p(t, 15, 20), near = io(p(t, 18.0, 19.5)); return lerpCam([[mix(0.2, -1.3, k) + 0.3 * e, mix(3.1, 2.3, k), mix(7.4, 11.4, k) - 0.8 * e], [mix(0.2, -1.9, k), mix(1.7, 1.75, k), 0], 34, mix(7.4, 11, k), 0.075], [[0.4, 1.7, 6.4], [-0.35, 1.25, 0.6], 34, 6, 0.06], near); },
    drop(t) { if (t < 24) return [[0, 0, mix(12.4, 10.8, p(t, 22.6, 24))], [0, 0, 0], 30, 11, 0]; const b = t - 24; const A = [[1.9 * Math.sin(b * 0.55), -0.5 + 0.25 * b, mix(9.6, 11.3, out(p(t, 24, 25)))], [0, 0, 0], 32, mix(8.6, 10.3, out(p(t, 24, 25))), 0.06]; const B = [[0.9, -0.35, 14.2], [0, 0.15, 0], 32, 13, 0.07]; let c = lerpCam(A, B, io(p(t, 26.3, 27.2))); const k = p(t, 28.95, 29.98); if (k > 0) { const l = v3(), n = v3(); sets.drop.lensAt(l, n); const m = (d) => l.clone().addScaledVector(n, d).toArray(); const e = inn(k) * 0.75 + smooth(k) * 0.25; c = lerpCam(c, [m(0.42), l.toArray(), 32, 0.42, 0], Math.min(1, e * 1.0)); const dd = mix(14, 0.42, 1 - Math.pow(1 - e, 1.7)); const q = mixV([0.9, -0.35, 14.2], m(dd), smooth(clamp(k * 1.5))); c = [k > 0.66 ? m(dd) : q, mixV([0, 0.15, 0], l.toArray(), smooth(clamp(k * 1.5))), 32, Math.max(0.42, dd), 0.02 * (1 - k)]; } return c; },
    scan(t) { const q = t - 30; return [[mix(-0.9, 0.2, out(p(q, -0.7, 1.4))) + 0.25 * q, 0.6, mix(10.2, 13.3, out(p(q, -0.6, 0.9))) - 0.12 * q], [0.1, 0.05, 0], 34, 13.0 - 0.12 * q, 0.075]; },
    markup(t) { const q = t - 34; return [[0.9 - 0.42 * q, 0.7, 13.6 - 0.18 * q], [0, 0.45, 0], 34, 12.0 - 0.18 * q, 0.09]; },
    compare(t) { const q = t - 38, wh = inn(p(q, 3.5, 3.95)); return [[-0.7 + 0.38 * q, 0.8, 13.6 - 0.18 * q], [0, 0.35 + 34 * wh, 0], 34, 12.6 - 0.18 * q, 0.08]; },
  };
  const HITS = [[24, 0.34], [26, 0.2], [44.4, 0.12]];

  // Which set, which set shows through it, and any full-frame wipe between the two.
  function shot(t) {
    if (t < 14) return { a: 'world', b: t > 12.95 ? 'kitchen' : null };
    if (t < 20) return { a: 'kitchen' };
    if (t < 30) { sets.drop.remmy.userData.portalK.value = smooth(p(t, 29.3, 29.75)); return { a: 'drop', b: t > 29.25 ? 'scan' : null }; }
    if (t < 33.95) return { a: 'scan', b: t > 33.3 ? 'markup' : null, wipe: 1, k: p(t, 33.35, 33.95) };
    if (t < 38.05) return { a: 'markup', b: t > 37.38 ? 'compare' : null, wipe: 2, k: p(t, 37.4, 38.05) };
    if (t < 41.93) return { a: 'compare' };
    return { a: 'world' };
  }

  // ---- targets and passes ----
  const mk = (s) => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: s });
  const rA = mk(4), rB = mk(4), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }), post = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }); portalU.tex.value = rB.texture;
  const addU = { a: { value: rA.texture }, b: { value: rB.texture }, w: { value: 1 }, wipe: { value: 0 }, k: { value: 0 }, t: { value: 0 } }, vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const add = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: addU, vertexShader: vs, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, fragmentShader: `varying vec2 u; uniform sampler2D a,b; uniform float w,k,t; uniform int wipe;
    float eo(float x){ x=clamp(x,0.,1.); return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.; }
    void main(){ vec3 c=min(texture2D(a,u).rgb,vec3(14.));
      // The next set slides down over the old one like a sheet with a torn edge.
      if(wipe==1){ float x=u.x*1920., l=mix(1.35,-.4,eo(k))+(u.x-.5)*.16+(6.*sin(x*.021)+3.*sin(x*.063+2.)+2.*sin(x*.17))/1080.; float d=(u.y-l)*1080.; vec3 n=min(texture2D(b,u).rgb,vec3(14.)); float fib=7.+4.*sin(x*.041)+2.*sin(x*.23); c*=1.-.45*exp(-max(-d,0.)/20.); c=d>fib?n:d>0.?vec3(.86,.83,.74):c; }
      // The old picture is torn down the middle and the halves pull apart. type.js has the same edge.
      if(wipe==2){ vec2 P=(u-.5)*vec2(1920.,1080.); vec3 n=min(texture2D(b,u).rgb,vec3(14.)); float sh=1.; vec3 r=n; bool hit=false; for(int j=0;j<2;j++){ float s=j==0?-1.:1., th=s*.16*k*k, cs=cos(th), sn=sin(th); vec2 v=P-vec2(s*1260.*k*k,0.), q=vec2(cs*v.x-sn*v.y,sn*v.x+cs*v.y); float e=s*(q.x-(40.+60.*sin(q.y*.006+1.)+22.*sin(q.y*.021)+9.*sin(q.y*.063+2.)+4.*sin(q.y*.17))); vec2 w=q/vec2(1920.,1080.)+.5; bool in_=abs(w.x-.5)<.5&&abs(w.y-.5)<.5; if(k<=0.||(e>0.&&in_)){ hit=true; vec3 o=min(texture2D(a,k<=0.?u:w).rgb,vec3(14.)); float fib=(s<0.?13.:7.)+4.*sin(q.y*.047)+3.*sin(q.y*.19+1.); r=(e<fib&&k>0.)?vec3(.86,.83,.74)*(.92+.08*sin(q.y*.9+q.x)):o; } else if(e<=0.) sh*=1.-.5*exp(e/34.); } c=hit?r:n*sh; }
      gl_FragColor=vec4(c*w,1.); }` }));
  const copy = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { a: { value: acc.texture } }, vertexShader: vs, fragmentShader: 'varying vec2 u; uniform sampler2D a; void main(){ gl_FragColor=vec4(texture2D(a,u).rgb,1.); }', depthTest: false, depthWrite: false }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.62, 1.0); bloom.setSize(W, H);
  const fU = { a: { value: post.texture }, t: { value: 0 }, vig: { value: 0.5 }, fl: { value: 0 }, ex: { value: 1 } };
  const fin = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: fU, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D a; uniform float t,vig,fl,ex;
    vec3 neutral(vec3 c){ float s=.8-.04,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04; c-=o; float pk=max(c.r,max(c.g,c.b)); if(pk<s) return c; float e=1.-s,np=1.-e*e/(pk+e-s); c*=np/pk; float g=1.-1./(d*(pk-np)+1.); return mix(c,vec3(np),g); }
    float h(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 q=u-.5; float r=dot(q,q); vec3 c=texture2D(a,u).rgb*ex; c*=1.-vig*smoothstep(.12,.62,r*1.35); c+=fl*vec3(.85,1.,.93); c=neutral(c); c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); float l=dot(c,vec3(.3,.6,.1)); c+=(h(u*vec2(1920.,1080.)+fract(t*7.13)*91.)-.5)*.034*(.35+l*(1.-l)*2.6); gl_FragColor=vec4(c,1.); }` }));

  const K = new THREE.PerspectiveCamera(30, W / H, 0.05, 1600), Rg = v3(), Up = v3();
  function aim(name, t, i, n, jx, jy) { const [pos, tar, fov, foc, ap] = cam[name](t); K.fov = fov; K.near = name === 'drop' ? 0.02 : name === 'world' ? 0.4 : 0.1; K.position.set(...pos); K.up.set(0, 1, 0);
    let sx = 0, sy = 0; HITS.forEach(([c, m]) => { const q = t - c; if (q > 0 && q < 0.5) { const k = m * Math.pow(1 - q / 0.5, 2); sx += Math.sin(q * 80) * k; sy += Math.cos(q * 67) * k; } }); K.lookAt(tar[0] + sx, tar[1] + sy, tar[2]);
    K.setViewOffset(W, H, jx, jy, W, H); K.updateProjectionMatrix(); K.updateMatrixWorld(); const a = i * 2.39996 + 0.6, r = Math.sqrt((i + 0.5) / n) * ap; const dx = Math.cos(a) * r, dy = Math.sin(a) * r; if (ap > 0) { Rg.setFromMatrixColumn(K.matrixWorld, 0); Up.setFromMatrixColumn(K.matrixWorld, 1); K.position.addScaledVector(Rg, dx).addScaledVector(Up, dy); K.projectionMatrix.elements[8] -= K.projectionMatrix.elements[0] * dx / foc; K.projectionMatrix.elements[9] -= K.projectionMatrix.elements[5] * dy / foc; K.projectionMatrixInverse.copy(K.projectionMatrix).invert(); K.updateMatrixWorld(); }
    if (name === 'world') { const s = clamp(foc * 0.62, 7, 48); sets.world.frame(tar[0], tar[1], tar[2], s, Math.cos(a * 1.7) * s * 0.03 * r / Math.max(ap, 1e-6), Math.sin(a * 1.7) * s * 0.03); } (sets[name].lights || []).forEach((l) => l.position.copy(l.userData.home).add(v3(Math.cos(a * 1.7) * 0.8, Math.sin(a * 1.7) * 0.8, 0).multiplyScalar(Math.sqrt((i + 0.5) / n))));
  }
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  // More sub-frames where the camera is moving fastest.
  const fast = (t) => (t > 41.45 && t < 42.35) || (t > 24 && t < 24.5) || (t > 45 && t < 45.9) ? 32 : (t > 29.3 && t < 30) || (t > 20 && t < 22.6) ? 12 : (t > 33.3 && t < 33.95) ? 30 : (t > 12.9 && t < 14) || (t > 37.3 && t < 38.05) ? 16 : t > 46.6 ? 12 : t < 12.9 ? 22 : 18;
  const g = canvas.getContext('2d'); R.autoClear = true;
  function render(t, quality = 1) { t = clamp(t, 0, DURATION - 0.001); const n = Math.max(1, Math.round(fast(t) * quality)); R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear();
    if (!(t >= 20 && t < 22.55)) for (let i = 0; i < n; i++) { const ts = Math.min(DURATION - 0.001, t + (quality > 0.2 ? (i + 0.5) / n * 0.55 / 60 : 0)); const s = shot(t), jx = halton(i + 1, 2) - 0.5, jy = halton(i + 1, 3) - 0.5; if (s.wipe) s.k = shot(ts).a === s.a ? shot(ts).k : 1; 
      if (s.b) { sets[s.b].update(ts); aim(s.b, ts, i, n, jx, jy); R.setRenderTarget(rB); R.clear(); R.render(sets[s.b].scene, K); }
      sets[s.a].update(ts); if (s.a === 'drop' && s.b) shot(ts); aim(s.a, ts, i, n, jx, jy); R.setRenderTarget(rA); R.clear(); R.render(sets[s.a].scene, K);
      addU.w.value = 1 / n; addU.wipe.value = s.wipe && s.b ? s.wipe : 0; addU.k.value = s.k || 0; R.setRenderTarget(acc); R.autoClear = false; add.render(R); R.autoClear = true; }
    R.setRenderTarget(post); copy.render(R); bloom.strength = t < 14 ? 0.08 : t < 24 ? 0.05 : t > 42 && t < 46 ? 0.04 : 0; bloom.threshold = 1; R.autoClear = false; bloom.render(R, null, post, 0, false); R.autoClear = true;
    fU.t.value = t; fU.vig.value = t < 24 ? 0.34 : t > 46 ? 0.12 : 0.2; fU.fl.value = t >= 24 ? 0.3 * Math.pow(1 - p(t, 24, 24.22), 2) : 0; fU.ex.value = t < 24 ? p(t, 0, 1.1) * 1.12 : 1.05; R.setRenderTarget(null); fin.render(R);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(gl, 0, 0);
    // Screen positions for the call-outs that follow the bridge.
    let anchors = null; if (t > 6.5 && t < 12.6) { aim('world', t, 0, 1, 0, 0); anchors = [0, 2].map((j) => { const q = deck(BITES[j]).project(K); return [(q.x + 1) * W / 2, (1 - q.y) * H / 2]; }); }
    overlay(g, t, { img, anchors, BITE_T, MONTHS, TICK0, TICK }); }
  return { render, info: R.info };
}
