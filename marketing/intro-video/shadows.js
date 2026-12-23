// The people. They are only ever seen as shadows on a lit window blind, so there are no faces
// to get wrong, and anyone can read their own family into them.
import * as THREE from 'three';
import { TAU, mix, rnd, canvasTex } from './kit.js';

const INK = '#2a1009';
// A smooth closed outline through a list of points.
function shape(g, pts) { const n = pts.length; g.beginPath(); for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n]; if (!i) g.moveTo(...b); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c); } g.closePath(); g.fill(); }
// A limb that narrows along its length.
function taper(g, pts, w0, w1) { const N = 60; for (let i = 0; i <= N; i++) { const k = i / N, q = pts.length === 3 ? [0, 1].map((j) => (1 - k) ** 2 * pts[0][j] + 2 * k * (1 - k) * pts[1][j] + k * k * pts[2][j]) : [0, 1].map((j) => mix(pts[0][j], pts[1][j], k)); g.beginPath(); g.arc(q[0], q[1], mix(w0, w1, k) / 2, 0, TAU); g.fill(); } }
const at = (g, x, y, s, r, fn) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, Math.abs(s)); fn(); g.restore(); };

// A face in profile, looking right, about 220 tall, centered on the ear.
function face(g, { brow = 0, chin = 0, nose = 0 } = {}) { shape(g, [[48, -96], [70, -70], [79 + brow, -44], [77, -26], [86, -7], [98 + nose, 11], [96 + nose, 22], [83, 28], [92, 38], [92, 45], [84, 50], [90, 57], [87, 65], [80, 73], [86 + chin, 86], [80 + chin, 101], [60, 108], [28, 96], [4, 92], [-34, 104], [-72, 66], [-97, 18], [-101, -36], [-78, -88], [-30, -116], [16, -114]]); }
const neck = (g, w = 1) => shape(g, [[-66 * w, 40], [22, 80], [30, 128], [52, 176], [-20, 200], [-104, 178], [-74, 118]]);
function curls(g) { for (let i = 0; i < 74; i++) { const k = i / 73, a = -0.98 - k * 2.72, r = 100 + 16 * Math.sin(k * Math.PI) + 11 * (rnd(i * 3) - 0.5), z = 9 + 9 * rnd(i + 3); g.beginPath(); g.ellipse(-8 + Math.cos(a) * r * 0.94, -18 + Math.sin(a) * r, z, z * 0.8, a + rnd(i) * 2, 0, TAU); g.fill(); } shape(g, [[50, -92], [30, -114], [-20, -126], [-78, -102], [-106, -46], [-102, 14], [-74, 36], [-30, -40]]); }

const soft = (g, px, fn) => { g.filter = `blur(${px}px)`; g.fillStyle = g.strokeStyle = INK; fn(); g.filter = 'none'; };
const layer = (w, h, tex) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); return q; };

// The cloth: warm light from a lamp behind it, a woven texture, soft folds and a hem.
function cloth(w, h, lamp) { return canvasTex(w, h, (g) => {
  g.fillStyle = '#c9803f'; g.fillRect(0, 0, w, h); const [lx, ly] = [lamp[0] * w, lamp[1] * h];
  let q = g.createRadialGradient(lx, ly, 10, lx, ly, w * 0.95); q.addColorStop(0, '#ffe9c4'); q.addColorStop(0.22, '#fbcb8d'); q.addColorStop(0.55, '#dd9650'); q.addColorStop(1, '#93511f'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(80,34,10,${0.05 + 0.07 * rnd(y)})`; g.fillRect(0, y, w, 1.2); } for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,236,205,${0.02 + 0.06 * rnd(x + 5000)})`; g.fillRect(x, 0, 1.1, h); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(70,28,8,${0.05 + 0.08 * rnd(i)})`; const l = 20 + 90 * rnd(i + 1); if (i % 2) g.fillRect(rnd(i + 2) * w, rnd(i + 3) * h, l, 1.6); else g.fillRect(rnd(i + 2) * w, rnd(i + 3) * h, 1.6, l); }
  for (let i = 1; i < 5; i++) { const y = i * h / 5; q = g.createLinearGradient(0, y - 26, 0, y + 16); q.addColorStop(0, 'rgba(60,24,8,0)'); q.addColorStop(0.6, 'rgba(60,24,8,.26)'); q.addColorStop(0.68, 'rgba(255,240,214,.3)'); q.addColorStop(1, 'rgba(255,240,214,0)'); g.fillStyle = q; g.fillRect(0, y - 26, w, 42); }
}); }
const blind = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));

// The sender: head bent over a phone. Returns the pieces that move.
export function senderShadow() {
  const G = new THREE.Group(), W = 4, H = 4.3, w = 1200, h = 1290, u = W / w, back = blind(W, H, cloth(w, h, [0.78, 0.36])); G.add(back);
  // The room behind the cloth, out of focus: the lamp and a shelf.
  const room = layer(W, H, canvasTex(w, h, (g) => { soft(g, 9, () => { g.globalAlpha = 0.34; g.fillRect(0, 300, 330, 16); for (let i = 0; i < 9; i++) g.fillRect(24 + i * 33, 300 - 96 - 40 * rnd(i + 3), 25, 96 + 40 * rnd(i + 3)); g.beginPath(); g.moveTo(880, 520); g.lineTo(1000, 520); g.lineTo(965, 400); g.lineTo(915, 400); g.fill(); g.fillRect(934, 520, 12, 440); g.fillRect(850, 940, 200, 16); }); })); room.position.z = 0.01; G.add(room);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: canvasTex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 4, 128, 128, 126); q.addColorStop(0, '#9fffe0'); q.addColorStop(0.35, '#2f9f80'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }) })); G.add(glow);
  const S = 1.62, X = 470, Y = 520, pt = (x, y) => [((X + x * S) - w / 2) * u, (h / 2 - (Y + y * S)) * u];
  const body = layer(W, H, canvasTex(w, h, (g) => { soft(g, 3.2, () => at(g, X, Y, S, 0, () => {
    neck(g); shape(g, [[-72, 118], [-118, 152], [-176, 200], [-206, 300], [-214, 440], [-216, 640], [150, 640], [138, 470], [120, 340], [104, 244], [74, 186], [44, 160], [28, 122]]);
    shape(g, [[-84, 112], [-60, 88], [-8, 128], [48, 148], [40, 172], [-30, 176], [-92, 150]]); // a hood lying on the back
    taper(g, [[-58, 246], [22, 460]], 116, 86); taper(g, [[22, 460], [130, 440], [214, 330]], 88, 50); // the arm
    shape(g, [[196, 338], [206, 304], [226, 286], [248, 284], [256, 298], [250, 318], [240, 342], [218, 356]]); at(g, 252, 268, 1, 0.42, () => { g.beginPath(); g.roundRect(-15, -78, 30, 150, 8); g.fill(); }); taper(g, [[214, 312], [250, 262]], 18, 13); })); })); body.position.z = 0.03; body.renderOrder = 3; G.add(body);
  const g0 = pt(262, 262); glow.position.set(g0[0] + 0.1, g0[1] + 0.12, 0.02); room.renderOrder = 1; glow.renderOrder = 2;
  const head = layer(3, 3, canvasTex(900, 900, (g) => { soft(g, 3.2, () => at(g, 450, 300, S, 0, () => { face(g); curls(g); neck(g, 0.9); })); })), pivot = new THREE.Group(), pv = pt(-20, 110); pivot.position.set(pv[0], pv[1], 0.04); head.position.set(-(450 - 20 * S - 450) * u, -(450 - (300 + 110 * S)) * u, 0); head.renderOrder = 4; pivot.add(head); G.add(pivot);
  return { group: G, back, head: pivot, body, glow };
}

// The family, looking out toward the bridge. Each is a layer, so each can hop.
export function familyShadows() {
  const G = new THREE.Group(), W = 5, H = 4.4, w = 1500, h = 1320, back = blind(W, 3.3, cloth(1500, 990, [0.5, 0.3])); G.add(back);
  const one = (z, draw) => { const q = layer(W, H, canvasTex(w, h, (g) => soft(g, 2.6, () => draw(g)))); q.position.set(0, -0.55, z); q.renderOrder = -20 + z * 100; G.add(q); return q; };
  const torso = (g, f = 0) => shape(g, [[-72, 118], [-122, 150], [-168, 196], [-190, 300], [-204, 460], [-214, 1100], [170, 1100], [152, 480], [128 + f, 350], [112 + f, 262], [76, 190], [44, 160], [28, 122]]);
  const grandma = one(0.02, (g) => at(g, 390, 430, -1.16, 0, () => { at(g, 0, 6, 1, 0.1, () => { face(g, { nose: 3, chin: 4 }); shape(g, [[56, -92], [30, -124], [-24, -134], [-82, -110], [-114, -50], [-104, 14], [-70, 30], [-36, -30], [20, -70]]); g.beginPath(); g.ellipse(-104, -92, 50, 44, 0.5, 0, TAU); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(-10, -26); g.lineTo(74, -20); g.stroke(); g.beginPath(); g.ellipse(84, -14, 9, 19, -0.1, 0, TAU); g.stroke(); });
    neck(g); torso(g, 14); shape(g, [[-80, 112], [-150, 160], [-216, 260], [-236, 400], [-130, 470], [30, 440], [140, 360], [120, 240], [60, 158], [10, 130]]); })); // a shawl
  const mother = one(0.03, (g) => at(g, 1100, 380, -1.24, 0, () => { at(g, 0, 0, 1, 0.13, () => { face(g, { nose: -4 }); shape(g, [[58, -92], [34, -126], [-20, -138], [-82, -116], [-120, -58], [-128, 20], [-150, 100], [-160, 190], [-146, 262], [-96, 280], [-58, 230], [-46, 140], [-30, 60], [-14, -10], [24, -66]]); });
    neck(g, 0.85); torso(g, 6); taper(g, [[-20, 270], [70, 470]], 92, 70); taper(g, [[70, 470], [150, 480], [236, 400]], 70, 42); shape(g, [[222, 414], [232, 380], [262, 366], [290, 372], [286, 392], [262, 412], [240, 428]]); }));
  const child = one(0.04, (g) => at(g, 800, 660, -0.92, 0, () => { at(g, 0, 0, 1, -0.12, () => { face(g, { brow: 4, nose: -10, chin: -8 }); shape(g, [[58, -92], [34, -126], [-20, -136], [-82, -112], [-112, -54], [-100, 10], [-62, 34], [-34, -30], [20, -70]]); shape(g, [[-86, -98], [-120, -140], [-176, -150], [-206, -104], [-190, -40], [-160, -10], [-150, -56], [-122, -80]]); at(g, -98, -104, 1, 0.7, () => shape(g, [[0, 0], [-34, -34], [-44, 6], [0, 6], [40, 8], [34, -32]])); });
    neck(g, 0.8); torso(g, -14); }));
  const wave = one(0.045, (g) => at(g, 800, 660, -0.92, 0, () => { taper(g, [[60, 230], [176, 190], [152, -20]], 70, 40); g.translate(-46, -84); shape(g, [[178, 74], [172, 34], [178, -6], [190, -8], [192, 20], [198, -18], [210, -16], [210, 18], [220, -10], [231, -6], [226, 26], [238, 12], [246, 20], [232, 52], [214, 80]]); }));
  return { group: G, back, people: [grandma, mother, child], wave };
}
