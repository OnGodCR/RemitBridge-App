// The people: flat paper, with arms that turn on brass pins. Faces change by swapping the mouth, the way
// cutout animation has always done it. Shoulders are at y 0, the head is about 1.6 above.
import { THREE, C, TAU, mix, cut, rect, disc, oval, poly, group, at, lighten, clamp, rnd, FPS, ease } from '../story-video/paper.js';
import * as X from '../story-video/things.js';
const S = (f) => { const s = new THREE.Shape(); f(s); return s; }, D = Math.PI / 180;
export const pin = (r = 0.1) => { const g = group(disc(r, C.gold, { th: 0.05, wob: 0.004, seed: 3 }), at(disc(r * 0.5, '#f3cd7f', { th: 0.012, wob: 0.003, seed: 4 }), -r * 0.15, r * 0.15, 0.05)); return g; };
const darker = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color('#2a1206'), k).getHexString();
const bow = (w, h, up, c, o) => { const n = 14, a = [], b = [], s = up ? 1 : -1; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, y = s * h * (u * u - 0.5); a.push([u * w, y]); b.push([u * w * 0.94, y + 0.075 * Math.sqrt(1 - u * u * 0.9) * -1]); } return poly([...a, ...b.reverse()], c, { wob: 0.006, th: 0.02, ...o }); };

export function person({ skin = '#b9835a', hair = C.ink, style = 'short', top = C.green, seed = 1, glasses = false, stache = null, bindi = false, earrings = false, drape = null, vest = null, collar = null, w = 1 } = {}) {
  const root = new THREE.Group(), head = new THREE.Group(), body = new THREE.Group(), dk = darker(skin, 0.2); root.add(body, head); let q = seed * 11; const sd = () => q++;
  // body
  body.add(cut(S((s) => { s.moveTo(-1.25 * w, -6); s.lineTo(-1.5 * w, -1.1); s.quadraticCurveTo(-1.45 * w, -0.2, -0.5, 0.02); s.lineTo(0.5, 0.02); s.quadraticCurveTo(1.45 * w, -0.2, 1.5 * w, -1.1); s.lineTo(1.25 * w, -6); s.closePath(); }), top, { th: 0.08, seed: sd() }));
  body.add(at(cut(S((s) => { s.moveTo(-0.5, 0.1); s.quadraticCurveTo(0, -0.75, 0.5, 0.1); s.closePath(); }), dk, { th: 0.03, seed: sd() }), 0, 0, 0.09));
  if (collar) [-1, 1].forEach((k) => body.add(at(poly([[0, -0.62], [k * 0.58, 0.12], [k * 0.72, -0.28], [k * 0.22, -0.95]], collar, { th: 0.04, seed: sd() }), 0, 0, 0.12)));
  if (vest) [-1, 1].forEach((k) => body.add(at(poly([[k * 0.5, 0.02], [k * 1.2, -0.25], [k * 1.32, -1.2], [k * 1.2, -6], [k * 0.1, -6], [k * 0.12, -1.7]], vest, { th: 0.05, seed: sd() }), 0, 0, 0.1)));
  if (drape) { body.add(at(poly([[0.35, 0.12], [1.2, -0.2], [1.38, -0.8], [-0.5, -6], [-1.4, -6], [-1.3, -4.2]], drape, { th: 0.05, seed: sd() }), 0, 0, 0.13)); body.add(at(poly([[0.35, 0.12], [0.5, 0.05], [-1.2, -4.35], [-1.3, -4.2]], C.gold, { th: 0.02, seed: sd() }), 0, 0, 0.19)); }
  body.add(at(rect(0.62, 0.95, dk, { th: 0.05, r: 0.1, seed: sd() }), 0, 0.28, 0.05));
  // head
  head.position.set(0, 0.35, 0.16); const H = new THREE.Group(); H.position.y = 1.22; head.add(H);
  const back = (o, y, z = -0.1) => { const g = at(o, 0, y, z); H.add(g); return g; };
  if (style === 'bun') { back(disc(0.62, hair, { th: 0.07, seed: sd(), wob: 0.03 }), 1.5, -0.09); back(oval(1.22, 1.3, hair, { th: 0.06, seed: sd() }), 0.12); }
  if (style === 'braid') { back(oval(1.3, 1.42, hair, { th: 0.06, seed: sd() }), 0.05); }
  if (style === 'long') { back(cut(S((s) => { s.moveTo(-1.3, 0.2); s.quadraticCurveTo(-1.3, 1.5, 0, 1.5); s.quadraticCurveTo(1.3, 1.5, 1.3, 0.2); s.lineTo(1.42, -2.0); s.quadraticCurveTo(0, -2.3, -1.42, -2.0); s.closePath(); }), hair, { th: 0.06, seed: sd() }), 0, -0.2); }
  [-1, 1].forEach((k) => { H.add(at(oval(0.2, 0.28, dk, { th: 0.05, seed: sd() }), k * 1.08, -0.02, -0.02)); if (earrings) H.add(at(pin(0.12), k * 1.12, -0.36, 0.03)); });
  H.add(cut(S((s) => { s.moveTo(0, 1.3); s.bezierCurveTo(0.8, 1.3, 1.14, 0.75, 1.1, 0.05); s.bezierCurveTo(1.06, -0.65, 0.55, -1.22, 0, -1.22); s.bezierCurveTo(-0.55, -1.22, -1.06, -0.65, -1.1, 0.05); s.bezierCurveTo(-1.14, 0.75, -0.8, 1.3, 0, 1.3); }), skin, { th: 0.07, seed: sd(), div: 22 }));
  const F = new THREE.Group(); F.position.z = 0.08; H.add(F); // the face slides a little when the head turns
  F.add(at(cut(S((s) => { s.moveTo(-0.06, 0.2); s.quadraticCurveTo(-0.02, -0.1, -0.2, -0.2); s.quadraticCurveTo(0.02, -0.34, 0.18, -0.18); s.quadraticCurveTo(0.06, -0.1, 0.06, 0.2); s.closePath(); }), dk, { th: 0.03, wob: 0.006, seed: sd() }), 0, -0.02));
  [-1, 1].forEach((k) => F.add(at(oval(0.2, 0.13, darker(new THREE.Color(skin).lerp(new THREE.Color('#d8603f'), 0.3).getStyle(), 0), { th: 0.008, wob: 0.01, seed: sd() }), k * 0.66, -0.36)));
  const eyes = [-1, 1].map((k) => { const e = at(new THREE.Group(), k * 0.43, 0.12); const wt = oval(0.235, 0.275, C.snow, { th: 0.02, wob: 0.008, seed: sd() }), pu = group(disc(0.125, C.ink, { th: 0.014, wob: 0.005, seed: sd() }), at(disc(0.036, C.snow, { th: 0.006, wob: 0.002 }), 0.04, 0.05, 0.016)), lid = at(oval(0.26, 0.3, dk, { th: 0.02, wob: 0.006, seed: sd() }), 0, 0, 0.045), lash = at(bow(0.23, 0.12, true, C.ink, { seed: sd() }), 0, -0.05, 0.07); pu.position.z = 0.024; const L = group(lid, lash); e.add(wt, pu, L); F.add(e); return { e, pu, L }; });
  const browC = style === 'dad' || style === 'uncle' ? '#6d7773' : C.ink, brows = [-1, 1].map((k) => { const b = at(rect(0.56, 0.13, browC, { th: 0.03, r: 0.05, wob: 0.014, seed: sd() }), k * 0.43, 0.56, 0.02); F.add(b); return b; });
  const M = { flat: at(rect(0.5, 0.075, '#5a2a1e', { th: 0.02, r: 0.03, wob: 0.008, seed: sd() }), 0, -0.62), smile: at(bow(0.36, 0.2, true, '#5a2a1e', { seed: sd() }), 0, -0.6), sad: at(bow(0.32, 0.18, false, '#5a2a1e', { seed: sd() }), 0, -0.68), o: at(oval(0.15, 0.2, '#4a1f18', { th: 0.02, seed: sd() }), 0, -0.68),
    grin: at(group(cut(S((s) => { s.moveTo(-0.42, 0.12); s.lineTo(0.42, 0.12); s.quadraticCurveTo(0.34, -0.32, 0, -0.32); s.quadraticCurveTo(-0.34, -0.32, -0.42, 0.12); }), '#4a1f18', { th: 0.02, wob: 0.008, seed: sd() }), at(rect(0.7, 0.13, C.snow, { th: 0.01, r: 0.03, wob: 0.006, seed: sd() }), 0, 0.04, 0.022)), 0, -0.62),
    talk: at(group(oval(0.25, 0.17, '#4a1f18', { th: 0.02, seed: sd() }), at(rect(0.3, 0.07, C.snow, { th: 0.01, r: 0.02, wob: 0.004, seed: sd() }), 0, 0.09, 0.022)), 0, -0.66), side: at(rect(0.34, 0.075, '#5a2a1e', { th: 0.02, r: 0.03, wob: 0.008, seed: sd() }), 0.14, -0.63, 0, 0.22) };
  Object.values(M).forEach((m) => { m.position.z = 0.012; F.add(m); });
  if (stache) F.add(at(cut(S((s) => { s.moveTo(0, -0.02); s.quadraticCurveTo(0.3, 0.12, 0.56, -0.16); s.quadraticCurveTo(0.3, -0.2, 0, -0.13); s.quadraticCurveTo(-0.3, -0.2, -0.56, -0.16); s.quadraticCurveTo(-0.3, 0.12, 0, -0.02); }), stache, { th: 0.04, wob: 0.02, seed: sd() }), 0, -0.36, 0.04, 0, 1.12));
  if (bindi) F.add(at(disc(0.07, '#b23a2c', { th: 0.012, wob: 0.003 }), 0, 0.56, 0.01));
  if (glasses) F.add(at(X.specs(0.36, C.night, { seed: sd() }), 0, 0.12, 0.09, 0, 1));
  // hair in front
  const cap = (fr, a = 1.19, b = 1.42, y0 = 0.1) => { const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI; pts.push([Math.cos(t) * a, y0 + Math.sin(t) * (b - y0)]); } return at(poly([...pts, ...fr], hair, { th: 0.05, wob: 0.02, seed: sd() }), 0, 0, 0.09); };
  if (style === 'short') { H.add(cap([[-1.04, 0.3], [-0.92, 0.62], [-0.62, 0.98], [-0.2, 0.78], [0.08, 0.96], [0.42, 0.74], [0.78, 0.86], [0.98, 0.52], [1.04, 0.3]])); }
  if (style === 'bun' || style === 'braid' || style === 'long') { H.add(cap([[-1.08, -0.05], [-0.98, 0.45], [-0.55, 0.88], [0, 1.14], [0.55, 0.88], [0.98, 0.45], [1.08, -0.05]], 1.2, 1.43, -0.02)); H.add(at(rect(0.035, 0.34, dk, { th: 0.006, r: 0.01, wob: 0.006 }), 0, 1.27, 0.145)); }
  if (style === 'dad') { H.add(cap([[-1.04, 0.2], [-0.98, 0.62], [-0.6, 1.0], [0.1, 1.08], [0.72, 0.92], [0.98, 0.6], [1.04, 0.2]], 1.17, 1.38)); }
  if (style === 'uncle') [-1, 1].forEach((k) => H.add(at(oval(0.22, 0.5, hair, { th: 0.05, wob: 0.03, seed: sd() }), k * 1.02, 0.35, 0.02)));
  if (style === 'braid') { const b = new THREE.Group(); for (let i = 0; i < 6; i++) b.add(at(oval(0.27 - i * 0.012, 0.25, hair, { th: 0.07, wob: 0.02, seed: sd() }), 0.05 * (i % 2 ? 1 : -1), -i * 0.36, 0.01 * i, (i % 2 ? 1 : -1) * 0.35)); b.add(at(rect(0.34, 0.13, C.gold, { th: 0.08, seed: sd() }), 0, -2.08, 0.02), at(oval(0.16, 0.26, hair, { th: 0.05, wob: 0.03, seed: sd() }), 0, -2.36)); b.position.set(-1.0, -0.6, 0.42); H.add(b); }
  // arms
  const arms = [-1, 1].map((k) => { const sh = at(new THREE.Group(), k * 1.18 * w, -0.72, 0.26), up = at(rect(0.62, 1.95, top, { r: 0.3, th: 0.06, seed: sd() }), 0, -0.78), el = at(new THREE.Group(), 0, -1.6, 0.07), fo = at(rect(0.54, 1.7, top, { r: 0.26, th: 0.06, seed: sd() }), 0, -0.66), hd = at(new THREE.Group(), 0, -1.62, 0.0); hd.add(at(oval(0.3, 0.36, skin, { th: 0.05, seed: sd() }), 0, -0.1, -0.02), at(oval(0.11, 0.24, skin, { th: 0.05, seed: sd() }), -k * 0.27, 0.0, 0.02, -k * 0.5)); if (earrings) hd.add(at(rect(0.62, 0.1, C.gold, { th: 0.06, r: 0.03, seed: sd() }), 0, 0.24, 0.01), at(rect(0.6, 0.08, C.gold, { th: 0.06, r: 0.03, seed: sd() }), 0, 0.38, 0.01)); el.add(fo, hd, at(pin(0.1), 0, 0, 0.07)); sh.add(up, el, at(pin(0.12), 0, 0, 0.07)); root.add(sh); return { sh, el, hd, k }; });
  root.userData.hands = arms.map((a) => a.hd); root.userData.armGroups = arms.map((a) => a.sh);
  // st: look [x, y], brow [tilt, lift], mouth, tilt (head), nod, l [shoulder, elbow] and r [shoulder, elbow] in degrees out from hanging
  root.userData.set = (st, f, talk) => { const j = (n) => rnd(seed * 7.3 + Math.floor(f / 3) * 1.7 + n) - 0.5; const [lx, ly] = [st.lx, st.ly];
    F.position.set(lx * 0.09, ly * 0.06, 0.08); const bl = (f + seed * 13) % 41, blink = st.shut > 0.5 || bl === 0 || bl === 1; eyes.forEach(({ e, pu, L }) => { pu.position.x = lx * 0.095; pu.position.y = ly * 0.11 - 0.01; pu.visible = !blink; L.visible = blink; const s = st.wide; e.scale.set(1 + s * 0.16, 1 + s * 0.22, 1); });
    brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * st.tiltB * 0.42 + j(i) * 0.03; b.position.y = 0.56 + st.lift * 0.17; });
    const m = talk ? ['talk', 'o', 'talk', 'flat'][(f * 7 + seed) % 4 === 3 ? 3 : (f + seed) % 3] : st.mouth; Object.entries(M).forEach(([k, v]) => { v.visible = k === m; });
    head.rotation.z = st.tilt * D + (talk ? j(5) * 0.05 : j(5) * 0.012); head.position.y = 0.35 + st.nod * 0.1 + (talk ? j(6) * 0.04 : 0); body.scale.y = 1 + st.breath * 0.02; root.userData.armGroups.forEach((g) => { g.position.y = -0.72 + st.shrug * 0.22; }); body.position.y = st.shrug * 0.1;
    arms.forEach((a, i) => { const [s0, e0] = i ? [st.rs, st.re] : [st.ls, st.le]; a.sh.rotation.z = a.k * s0 * D + j(8 + i) * 0.015; a.el.rotation.z = a.k * e0 * D + j(10 + i) * 0.02; }); };
  return root;
}
export const REST = { lx: 0, ly: 0, wide: 0, shut: 0, tiltB: 0, lift: 0, mouth: 'flat', tilt: 0, nod: 0, breath: 0, shrug: 0, ls: 8, le: 6, rs: 8, re: 6 };
// keys: [time, {changes}]. Each change takes about a quarter of a second, in steps, like a hand moving the paper.
export function perform(who, keys, said = () => false) {
  return (t) => { const f = Math.floor(t * FPS + 1e-6), T = f / FPS; let a = { ...REST }, i = 0; for (; i < keys.length && keys[i][0] <= T + 1e-6; i++) { const [k0, ch, d = 0.25] = keys[i], k = ease.out(clamp((T - k0) / d)), over = k < 1 ? k + 0.12 * Math.sin(k * Math.PI) : 1; const b = { ...a, ...ch }; for (const q in b) if (typeof b[q] === 'number') a[q] = mix(a[q], b[q], over); else a[q] = b[q]; }
    who.userData.set(a, f, said(T)); };
}
