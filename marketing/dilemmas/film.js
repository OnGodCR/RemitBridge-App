// The camera and the light for the upright stories, the same setup as the story film: each frame is the
// average of many, with the lamp and the sky moved a little each time. Captions are pasted on top.
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { THREE, FPS, TAU, env, v3, clamp, rnd } from '../story-video/paper.js';
import { shine } from '../intro-video/kit.js';
import { makeStory } from './stories.js';
import { pasteWords } from './captions.js';
const W = 1080, H = 1920;
export async function makeFilm(out, n, mod) {
  const canvas = document.createElement('canvas'), pen = out.getContext('2d'); canvas.width = W; canvas.height = H;
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  // What the metal reflects: a bright window up and to the left, a dim room.
  const room = new THREE.Scene(); room.background = new THREE.Color('#3a4640'); [[-9, 9, 14, 13, 9, '#fff4e2', 5], [10, -3, 12, 5, 12, '#cfe9df', 1.6], [0, 0, 20, 7, 7, '#ffffff', 0.9], [3, -14, 6, 20, 5, '#1c2a25', 1]].forEach(([x, y, z, w, h, c, k]) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); room.add(q); });
  const pm = new THREE.PMREMGenerator(R); env.map = pm.fromScene(room, 0.02).texture; shine.env = env.map;
  const [ttf] = await Promise.all([new TTFLoader().loadAsync('../../site/fonts/PlusJakartaSans_800ExtraBold.ttf'), document.fonts.load('800 40px PJ'), document.fonts.load('600 40px PJ')]);
  const story = makeStory(n, new FontLoader().parse(ttf), mod), DURATION = story.duration, S = new THREE.Scene(); S.add(story.root); S.background = new THREE.Color('#dcebe4');
  const lamp = new THREE.DirectionalLight('#fff3e0', 1), sky = new THREE.DirectionalLight('#eef6f3', 1); [lamp, sky].forEach((l, i) => { l.castShadow = true; l.shadow.mapSize.set(i ? 2048 : 4096, i ? 2048 : 4096); const c = l.shadow.camera; c.left = -8; c.right = 8; c.top = 10; c.bottom = -10; c.near = 1; c.far = 60; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.012; l.shadow.radius = 1; S.add(l, l.target); });
  const K = new THREE.PerspectiveCamera(2 * Math.atan(8 / 30) * 180 / Math.PI, W / H, 1, 80);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 0 }), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }), vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const add = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { a: { value: rt.texture }, w: { value: 1 } }, vertexShader: vs, fragmentShader: 'varying vec2 u; uniform sampler2D a; uniform float w; void main(){ gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(6.))*w,1.); }', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
  const fU = { a: { value: acc.texture }, f: { value: 0 }, fl: { value: 1 }, wb: { value: 0 }, hs: { value: v3(0, 0, 0) }, dim: { value: 0 } }, fin = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: fU, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D a; uniform float f,fl,wb,dim; uniform vec3 hs;
    float h(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 e=u-.5; float r2=dot(e,e); vec2 px=e*r2*.0022; vec3 c=vec3(texture2D(a,u+px).r,texture2D(a,u).g,texture2D(a,u-px).b); // a cheap lens, a little soft at the corners
      vec3 s=vec3(0.); for(int i=0;i<8;i++){ float an=float(i)*.7854; s+=texture2D(a,u+vec2(cos(an)*1.78,sin(an))*.0009).rgb; } c=mix(c,s/8.,smoothstep(.06,.5,r2)*.85); c*=fl;
      vec2 q=u-vec2(.2,.74); c*=1.13-.5*smoothstep(.05,1.25,length(q*vec2(.75,1.1))); c*=mix(vec3(1.012,1.,.985),vec3(.965,.985,1.02),smoothstep(.2,1.,u.x)); // the lamp is on the left, the window behind it is losing
      c*=1.+vec3(wb,0.,-wb); c*=1.-hs.z*(1.-smoothstep(.1,.55,length((u-hs.xy)*vec2(1.5,1.)))); // whoever moved that leaned in
      c*=mix(vec3(1.),vec3(.24,.29,.36)+vec3(1.0,.66,.34)*(1.-smoothstep(.02,.52,length((u-vec2(.25,.5))*vec2(1.3,1.)))),dim); c=c/(1.+max(vec3(0.),c-.82)*.9); c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); float l=dot(c,vec3(.3,.6,.1)); c+=(h(u*vec2(1080.,1920.)+f*17.3)-.5)*.024*(.5+l*(1.-l)*2.4); gl_FragColor=vec4(c,1.); }` }));
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  function render(t, n = 40) { t = clamp(t, 0, DURATION - 0.001); const f = Math.floor(t * FPS + 1e-6), T = f / FPS + 1e-4; const cam = story.update(T); R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear();
    for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n);
      const lx = -11.5 + Math.cos(a) * r * 1.9 + (rnd(f * 3.3) - 0.5) * 0.5, ly = 9.5 + Math.sin(a) * r * 1.9 + (rnd(f * 5.1) - 0.5) * 0.5, L = v3(lx, ly, 13).normalize(); lamp.position.copy(L).multiplyScalar(30); lamp.intensity = Math.PI * 0.66 / L.z;
      const u1 = halton(i + 1, 2), u2 = halton(i + 1, 3) * TAU, sr = Math.sqrt(u1) * 0.96, sz = Math.sqrt(1 - sr * sr); sky.position.set(Math.cos(u2) * sr, Math.sin(u2) * sr, sz).multiplyScalar(30); sky.intensity = Math.PI * 0.4 / Math.max(0.3, sz) * Math.min(1, sz / 0.3);
      const c = cam || {}; K.position.set(c.x || 0, c.y || 0, 30 / (c.zoom || 1)); K.rotation.set(0, 0, c.rz || 0); K.setViewOffset(W, H, halton(i + 1, 5) - 0.5, halton(i + 1, 7) - 0.5, W, H); K.updateProjectionMatrix(); K.updateMatrixWorld();
      R.setRenderTarget(rt); R.clear(); R.render(S, K); add.material.uniforms.w.value = 1 / n; R.setRenderTarget(acc); R.autoClear = false; add.render(R); R.autoClear = true; }
    fU.f.value = f % 97; fU.fl.value = 1 + 0.034 * (rnd(f * 1.7) - 0.5) + 0.02 * (rnd(Math.floor(f / 17)) - 0.5); fU.wb.value = 0.012 * (rnd(f * 2.3) - 0.5); fU.dim.value = cam?.dim || 0; const lean = rnd(f * 7.7) > 0.93; fU.hs.value.set(rnd(f * 3.1) > 0.5 ? 1.05 : -0.05, 0.1 + 0.5 * rnd(f * 4.3), lean ? 0.13 + 0.1 * rnd(f) : 0); R.setRenderTarget(null); fin.render(R); pen.drawImage(canvas, 0, 0); pasteWords(pen, story, T); }
  return { render, duration: DURATION, sfx: story.sfx, cue: mod?.cue || null };
}
