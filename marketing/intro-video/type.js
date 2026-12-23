// Everything lettered: titles, the rolling counters, call-outs, sources and the end card.
import { C, W, H, clamp, p, mix, out, io, inn, back } from './kit.js';

const font = (g, size, w = 800, track = w === 800 ? -0.035 : -0.005) => { g.font = `${w} ${size}px PJ`; g.letterSpacing = size * track + 'px'; };
export function text(g, s, x, y, size, color, { w = 800, align = 'left', a = 1 } = {}) { if (a <= 0) return; g.save(); g.globalAlpha *= a; font(g, size, w); g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y); g.restore(); }
// Letters rise out of a mask one by one, tipping upright as they land, and leave the same way.
function title(g, s, x, y, size, color, t, t0, t1 = 99, { align = 'left', step = 0.018, accent = {}, w = 800, shadow = 0 } = {}) {
  if (t < t0 || t > t1 + 0.5) return; g.save(); font(g, size, w); g.textAlign = 'left'; const total = g.measureText(s).width + (s.split(' ').length - 1) * size * 0.05; let cx = align === 'center' ? x - total / 2 : x;
  if (shadow) { g.shadowColor = `rgba(0,14,11,${shadow})`; g.shadowBlur = size * 0.45; } let word = 0, i = 0;
  g.beginPath(); g.rect(0, y - size * 1.02, W, size * 1.32); g.clip();
  for (const ch of s) { const k = out(p(t, t0 + i * step, t0 + i * step + 0.6)), e = inn(p(t, t1 + i * step * 0.4, t1 + i * step * 0.4 + 0.3)), cw = g.measureText(ch).width; if (ch === ' ') word++; g.save(); g.translate(cx, y + (1 - k) * size * 1.25 - e * size * 1.35); g.rotate((1 - k) * 0.22 - e * 0.12); g.fillStyle = accent[word] || color; g.fillText(ch, 0, 0); g.restore(); cx += cw + (ch === ' ' ? size * 0.05 : 0); i++; }
  g.restore();
}
// Letters laid out like title(), handed to a drawing function one at a time.
function glyphs(g, s, x, y, size, draw) { font(g, size); g.textAlign = 'left'; let cx = x; [...s].forEach((ch, i) => { const w = g.measureText(ch).width; g.save(); g.translate(cx, y); draw(ch, i, w); g.restore(); cx += w + (ch === ' ' ? size * 0.05 : 0); }); }
// The wipes in film.js cut the outgoing lettering along the same edge as the picture.
const eo = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
function cutByWipe(g, t) {
  g.beginPath(); if (t < 33.95) { const l = mix(1.35, -0.4, eo(p(t, 33.35, 33.95))); g.moveTo(0, (1 - l + 0.08) * H); g.lineTo(W, (1 - l - 0.08) * H); g.lineTo(W, H * 3); g.lineTo(0, H * 3); g.closePath(); }
  else { const k = p(t, 37.35, 38.05); for (let i = 0; i < 9; i++) { const o = Math.abs(i - 5) * 0.055 + 0.035 * Math.sin(i * 4.7), h = k > 0 ? eo((k - o * 0.9) / 0.67) * 1.12 : 0; g.rect(i * W / 9, 0, W / 9 + 0.5, Math.max(0, (1 - h) * H)); } } g.clip();
}
// A mechanical counter: each digit rolls to its next value.
function counter(g, from, to, k, x, y, size, color, { align = 'left', a = 1 } = {}) {
  if (a <= 0) return; const A = '$' + from.toFixed(2), B = '$' + to.toFixed(2), F = A.padStart(B.length, ' '), T = B.padStart(A.length, ' '); g.save(); g.globalAlpha *= a; font(g, size, 800, 0); const dw = g.measureText('0').width * 0.9, wd = (c) => (c === '.' ? dw * 0.42 : dw); const total = [...T].reduce((q, c) => q + (c === ' ' ? 0 : wd(c)), 0); let cx = align === 'center' ? x - total / 2 : x; g.textAlign = 'center'; g.shadowColor = 'rgba(0,14,11,.55)'; g.shadowBlur = size * 0.35; g.beginPath(); g.rect(0, y - size * 0.92, W, size * 1.16); g.clip(); g.fillStyle = color;
  [...T].forEach((c, i) => { if (c === ' ') return; const w = wd(c), mx = cx + w / 2, f = F[i], q = c === f ? 1 : out(clamp(k * 1.25 - (T.length - i) * 0.03)); if (q < 1) { g.save(); g.globalAlpha *= 1 - q; g.fillText(f, mx, y - q * size); g.restore(); g.save(); g.globalAlpha *= 0.3 + 0.7 * q; g.fillText(c, mx, y + (1 - q) * size); g.restore(); } else g.fillText(c, mx, y); cx += w; }); g.restore();
}
const src = (g, s, t, a, b, color = C.mint) => text(g, s, 120, 1012, 25, color, { w: 600, a: 0.8 * p(t, a, a + 0.4) * (1 - p(t, b, b + 0.3)) });

export function overlay(g, t, { img, anchors, BITE_T, MONTHS, TICK0, TICK }) {
  if (t < 14) {
    title(g, "It's payday.", 120, 560, 118, '#fff', t, 0.9, 2.5, { shadow: 0.6 });
    title(g, 'You send $200 home.', 960, 215, 118, '#fff', t, 3.5, 5.8, { align: 'center', accent: { 2: C.pale }, shadow: 0.5 });
    if (t > 6.4) { const n = BITE_T.filter((b) => t > b).length, v = (k) => 200 - 12.72 * k / 6; counter(g, v(Math.max(0, n - 1)), v(n), n ? p(t, BITE_T[n - 1], BITE_T[n - 1] + 0.32) : 1, 960, 205, 168, n && t - BITE_T[n - 1] < 0.2 ? C.pale : '#fff', { align: 'center', a: p(t, 6.4, 6.8) * (1 - p(t, 12.6, 12.95)) }); }
    // A thin line ties each name to the place the piece came off.
    if (anchors) [['Upfront fee', 0, -1], ['Exchange-rate markup', 2, 1]].forEach(([s, j, d], i) => { const c = BITE_T[j], k = out(p(t, c, c + 0.4)), [x, y] = anchors[i], a = (1 - p(t, i ? 11.3 : 10.0, i ? 11.6 : 10.3)) * p(x, -40, 40); if (t < c || a <= 0) return; const ey = y - (i ? 265 : 150) * k, ex = Math.max(x + d * 60 * k, d < 0 ? 380 : 20); g.save(); g.globalAlpha = a; g.strokeStyle = C.mint; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(ex, ey); g.lineTo(ex + d * 40 * k, ey); g.stroke(); g.fillStyle = C.mint; g.beginPath(); g.arc(x, y - 14, 6, 0, 7); g.fill(); g.shadowColor = 'rgba(0,14,11,.7)'; g.shadowBlur = 18; text(g, s, ex + d * 54, ey + 14, 42, '#fff', { align: d < 0 ? 'right' : 'left', a: p(t, c + 0.12, c + 0.35) }); g.restore(); });
    title(g, '$12.72 never makes it.', 120, 930, 104, '#fff', t, 11.7, 12.75, { accent: { 0: C.pale }, shadow: 0.7 });
    src(g, 'World average cost of sending $200: 6.36%. World Bank, Remittance Prices Worldwide, Q3 2025.', t, 11.9, 12.75);
  } else if (t < 20) {
    const n = clamp(Math.floor((t - TICK0) / TICK) + 1, 0, 12), k = n ? p(t, TICK0 + (n - 1) * TICK, TICK0 + (n - 1) * TICK + 0.2) : 1, a = p(t, 14.2, 14.5) * (1 - p(t, 18.0, 18.3));
    counter(g, 12.72 * Math.max(0, n - 1), 12.72 * n, k, 112, 470, 190, '#fff', { a });
    for (let i = 0; i < 12; i++) { g.save(); g.globalAlpha = a; g.fillStyle = i < n ? C.mid : 'rgba(232,242,238,.16)'; g.beginPath(); g.roundRect(124 + i * 62, 522, 50, 9, 4.5); g.fill(); g.restore(); text(g, MONTHS[i].slice(0, 3), 149 + i * 62, 566, 25, i < n ? '#fff' : 'rgba(232,242,238,.38)', { w: 600, align: 'center', a }); }
    title(g, 'That was groceries.', 120, 690, 84, '#fff', t, 16.7, 17.95); 
    title(g, 'That was medicine.', 120, 560, 104, '#fff', t, 18.25, 19.5, { shadow: 0.6 });
    src(g, '$200 a month at the 6.36% world average. World Bank, Q3 2025.', t, 14.3, 19.2);
  } else if (t < 24) {
    title(g, 'The fee is easy to see.', 960, 500, 108, '#fff', t, 20.15, 22.1, { align: 'center' });
    // The second line is there all along; a passing light is what shows it.
    if (t > 20.9 && t < 22.5) { g.save(); font(g, 108); g.textAlign = 'center'; const x = mix(380, 1560, io(p(t, 20.95, 22.05))), q = g.createRadialGradient(x, 612, 10, x, 612, 330); q.addColorStop(0, '#f2fff9'); q.addColorStop(0.35, 'rgba(143,202,182,.95)'); q.addColorStop(1, 'rgba(143,202,182,.035)'); g.fillStyle = q; g.globalAlpha = 1 - p(t, 22.1, 22.4); g.fillText("The markup isn't.", 960, 645); g.restore(); }
  } else if (t < 30) {
    title(g, 'Remmy reads the fine print with you.', 960, 1000, 64, '#fff', t, 27.45, 28.75, { align: 'center', step: 0.01, shadow: 0.8 });
  } else if (t < 42) {
    const S = [[30, C.ink, C.green, 'Scan the', 'receipt.', 'Your name and number get covered first.', 120, 158, 33.2], [34, '#fff', C.mint2, 'See the', 'markup.', "The cost that's tucked into the rate.", 1130, 158, 37.2], [38, '#fff', C.pale, 'Compare', 'what arrives.', 'Ranked by what your family receives.', 120, 138, 41.3]][t < 33.95 ? 0 : t < 38.05 ? 1 : 2], [a, fg, ac, l1, l2, sub, x, z, e] = S, y = S[0] === 38 ? 250 : 330;
    const y2 = y + z * 1.04, ys = y2 + 88, F = S[0] === 38; g.save(); if (!F) cutByWipe(g, t);
    if (a === 30) { // Scan: a line of light passes down and leaves the words behind it.
      const k = io(p(t, 30.15, 31.05)), top = y - z, ed = mix(top, ys + 40, k); g.save(); g.beginPath(); g.rect(0, 0, W, ed); g.clip(); text(g, l1, x, y, z, fg); text(g, l2, x, y2, z, ac); text(g, sub, x + 6, ys, 38, fg, { w: 600 }); g.restore();
      if (k > 0 && k < 1) { const f = Math.sin(k * Math.PI), q = g.createLinearGradient(x - 60, 0, x + 900, 0); q.addColorStop(0, 'rgba(70,160,133,0)'); q.addColorStop(0.12, C.mid); q.addColorStop(0.8, C.mid); q.addColorStop(1, 'rgba(70,160,133,0)'); g.globalAlpha = Math.min(1, f * 2); g.fillStyle = q; g.fillRect(x - 60, ed - 3, 960, 6); g.globalAlpha = 1; }
    } else if (a === 34) { // Markup: the word "rate" is a flap, and the markup is what it was covering.
      title(g, l1, x, y, z, fg, t, 34.15); const k = io(p(t, 35.0, 35.5)), sy = Math.cos(k * Math.PI / 2), top = y2 - z * 0.8, bot = top + z * 1.08;
      if (k > 0) { g.save(); g.beginPath(); g.rect(0, top + (bot - top) * sy, W, H); g.clip(); text(g, l2, x, y2, z, ac); g.restore(); }
      if (k < 1) { if (k === 0) title(g, 'rate.', x, y2, z, '#fff', t, 34.3); else { g.save(); g.translate(x, top); g.scale(1 + 0.05 * Math.sin(k * Math.PI), sy); text(g, 'rate.', 0, y2 - top, z, '#fff'); g.restore(); } }
      title(g, sub, x + 6, ys, 38, fg, t, 35.35, 99, { w: 600, step: 0.007 });
    } else { // Compare: the letters stand up in turn, like the blocks beside them.
      title(g, l1, x, y, z, fg, t, a + 0.15, e); const out1 = inn(p(t, e, e + 0.3)); if (out1 < 1) glyphs(g, l2, x, y2, z, (ch, i) => { const k = back(p(t, 38.35 + i * 0.035, 38.75 + i * 0.035), 1.6) * (1 - out1); if (k <= 0) return; g.scale(1, k); g.fillStyle = ac; g.fillText(ch, 0, 0); });
      title(g, sub, x + 6, ys, 38, fg, t, a + 1.0, e, { w: 600, step: 0.007 }); }
    text(g, 'App screens from 2026. Prices change, so check before you send.', x + 6, 1024, 24, fg, { w: 600, a: 0.8 * p(t, a + 0.9, a + 1.3) * (F ? 1 - p(t, e, e + 0.2) : 1) }); g.restore();
  } else {
    title(g, 'So more of it gets home.', 960, 172, 116, '#04352a', t, 42.35, 44.95, { align: 'center' });
    title(g, 'RemitBridge', 960, 545, 196, '#fff', t, 46.0, 99, { align: 'center', step: 0.028 }); title(g, 'See what really arrives.', 960, 650, 72, C.mint2, t, 46.4, 99, { align: 'center', step: 0.012 }); title(g, 'Free. No ads. It never touches your money.', 960, 722, 38, '#fff', t, 46.85, 99, { align: 'center', step: 0.006, w: 600 });
    [[img.apple, 0], [img.google, 0.12]].forEach(([im, d], i) => { const k = back(p(t, 47.2 + d, 47.65 + d), 1.4); if (k <= 0) return; const y = 780 + (1 - k) * 360; if (i === 0) g.drawImage(im, 632, y, 311, 104); else g.drawImage(im, 957, y - 23.2, 388, 150.2); });
    text(g, 'app.remitbridgelabs.org', 960, 966, 36, '#fff', { w: 600, align: 'center', a: p(t, 47.8, 48.2) });
  }
}
