// The whole film as a function of time. 120 bpm, so every cut sits on a half second.
window.DURATION = 20;
const $ = (id) => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), p = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const out = (x) => 1 - Math.pow(1 - clamp(x), 4), io = (x) => { x = clamp(x); return x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
const pop = (x) => { x = clamp(x); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); }; // a little past the end, then back
const move = (el, { x = 0, y = 0, r = 0, s = 1, o = 1 } = {}) => { el.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; el.style.opacity = o; };
// Lines of a heading rise out of their own edge, one after another, and leave upward.
const lines = (id, t, a, b = 99, step = 0.09) => { const h = $(id); h.style.display = t < a || t > b + 0.35 ? 'none' : ''; h.querySelectorAll('.line>span').forEach((s, i) => { s.style.transform = `translateY(${115 * (1 - out(p(t, a + i * step, a + i * step + 0.45))) - 115 * io(p(t, b + i * 0.03, b + 0.25 + i * 0.03))}%)`; }); };
const say = (id, t, a, b = 99) => move($(id), { y: 26 * (1 - out(p(t, a, a + 0.4))), o: p(t, a, a + 0.2) * (1 - p(t, b, b + 0.15)) });

const ROWS = ['*SAMPLE RECEIPT', 'Not a real transfer', 'Northstar Money Transfer', 'Date: 6/26/2026', 'Sender: [Meera Patel]', 'Phone: [(206) 555-0151]', 'Receiver: [Carmen Flores]', '[Oaxaca, Oaxaca]', 'Reference number [7170457973]', 'You Sent: $200.00', '#fee Transfer Fees: USD 1.99', 'Total Amount 201.99 USD', '#fx FX Rate: 1 USD = 16.5387 MXN', '#pick Pickup Fee 49.62 MXN', 'Amount Received: 3,258.12 MXN'];
for (const id of ['p1', 'p4']) $(id).innerHTML = ROWS.map((r) => { let m = ''; if (r[0] === '#') { const k = r.slice(1, r.indexOf(' ')); m = `<i class="mark" data-k="${k}"></i>`; r = r.slice(r.indexOf(' ') + 1); } const t = r[0] === '*'; if (t) r = r.slice(1); return `<div class="row${t ? ' t' : ''}">${m}<em>${r.replace(/\[(.*?)\]/g, '<span class="bar">$1<u></u></span>')}</em></div>`; }).join('');
const mark = (k, v) => { $('p1').querySelector(`[data-k=${k}]`).style.transform = `scaleX(${v})`; };
$('p4').querySelectorAll('.mark').forEach((m) => m.remove()); $('p1').querySelectorAll('u').forEach((u) => u.remove());

const CUTS = [0, 7, 9, 13.5, 16.5, 99], draw = [
  (t) => { // the receipt: the fee, then the rest of the cost
    const q = io(p(t, 3.3, 4.1)), a = out(p(t, -0.35, 0.75));
    move($('r1'), { y: mix(mix(620, 0, a) - 10 * t, -372, q), x: mix(0, 34, q), r: mix(mix(9, -3, a) + 0.25 * t, 0.6, q), s: mix(1, 1.12, q) });
    mark('fee', out(p(t, 1.0, 1.45)) * (1 - p(t, 3.3, 3.6))); mark('fx', out(p(t, 3.9, 4.3))); mark('pick', out(p(t, 4.9, 5.2)));
    lines('h1a', t, 0.05, 3.3); lines('h1b', t, 3.62);
    const v = t < 4.0 ? 1.99 : t < 4.9 ? mix(1.99, 13.14, out(p(t, 4.0, 4.7))) : mix(13.14, 15.98, out(p(t, 4.9, 5.4))); $('count').textContent = '$' + v.toFixed(2);
    move($('t1'), { s: t < 4.1 ? 0 : pop(p(t, 4.1, 4.45)), r: -2 }); move($('t2'), { s: t < 5.05 ? 0 : pop(p(t, 5.05, 5.4)), r: 1.5 });
    say('src', t, 0.5); },
  (t) => { const q = t - 7, a = out(p(q, 0, 0.55));
    move($('r2'), { y: mix(760, 0, a) - 6 * q, r: mix(16, 0, a) + 1.2 * Math.sin(q * 2.2), s: 1 + 0.012 * q }); lines('h2', q, 0.02); },
  (t) => { const q = t - 9, H = 740 / 1320;
    lines('h3a', q, 0.02, 2.75); lines('h3b', q, 3.05); say('say3', q, 3.35);
    move($('pan3'), { y: mix(820, 0, out(p(q, 0, 0.6))) });
    const typed = q < 1.95 ? 'start' : q < 2.15 ? 'amt0' : q < 2.3 ? 'amt1' : q < 2.45 ? 'amt2' : 'amt3', src = `shots/${q >= 1.6 && q < 1.95 ? 'picked' : typed}.png`; if (!$('cmp').src.endsWith(src)) $('cmp').src = window.SHOTS?.[src] ?? src;
    // The list comes up, scrolls down a way, and comes back to the Philippines, the third row.
    const up = out(p(q, 0.62, 0.95)) * (1 - io(p(q, 1.62, 1.9))); $('sheetw').style.display = up <= 0 ? 'none' : ''; $('sheetw').style.transform = `translateY(${mix(1210, 0, up)}px)`;
    $('pan3').style.top = mix(250, 120, up) + 'px'; $('pan3').style.height = mix(454, 1200, up) + 'px';
    const sc = q < 1.15 ? 900 * io(p(q, 0.8, 1.15)) : 900 * (1 - io(p(q, 1.15, 1.45))); $('sheet').style.top = -sc + 'px'; $('sheettop').style.clipPath = `inset(0 0 ${7200 - 340}px 0)`; 
    const hit = (x, y, a) => { const k = p(q, a, a + 0.32); return k > 0 && k < 1 ? { x, y, s: mix(0.6, 1.25, out(k)), o: 1 - k * k } : null; };
    move($('tap'), hit(1080 + 960 * H - 37, 250 + 180 * H - 37, 0.42) ?? hit(1080 + 420 * H - 37, 120 + 800 * H - 37, 1.42) ?? { o: 0 });
    const r = out(p(q, 2.7, 3.25)); move($('r3'), { y: mix(1100, 600, r) - 8 * Math.max(0, q - 3.2), r: mix(12, 0, r) }); },
  (t) => { const q = t - 13.5, a = out(p(q, 0, 0.55)), b = out(p(q, 1.3, 1.85));
    lines('h4', q, 0.02); say('say4', q, 0.55);
    move($('r4'), { x: mix(-20, -64, b), y: mix(760, 0, a) - 6 * q, r: mix(8, 1.5, a) - 6 * b, s: 0.96 });
    $('p4').querySelectorAll('u').forEach((u, i) => { u.style.transform = `scaleX(${out(p(q, 0.5 + i * 0.1, 0.68 + i * 0.1))})`; });
    move($('pan4'), { y: mix(1020, 40, b) - 6 * q, r: mix(6, 0, b) }); },
  (t) => { const q = t - 16.5, a = out(p(q, 0, 0.6));
    move($('r5'), { y: mix(800, 0, a), r: mix(-14, 0, a) + 1.4 * Math.sin(q * 2.4), s: 1 }); lines('h5', q, 0.02); say('say5', q, 0.7); say('badges', q, 0.9); say('url', q, 1.1); },
];
window.seek = (t) => { const n = CUTS.findIndex((c, i) => t >= c && t < CUTS[i + 1]); for (let i = 0; i < 5; i++) $('s' + (i + 1)).style.display = i === n ? 'block' : 'none'; draw[n](t); };
window.ready = (async () => { await document.fonts.ready; const names = ['start', 'picked', 'amt0', 'amt1', 'amt2', 'amt3'].map((n) => `shots/${n}.png`); window.KEEP = await Promise.all(names.map(async (n) => { const i = new Image(); i.src = n; await i.decode(); return i; })); await Promise.all([...document.images].map((i) => i.decode())); await Promise.all(['800', '600', '500'].map((w) => document.fonts.load(`${w} 40px J`))); seek(0); })();
if (!location.search.includes('render')) window.ready.then(() => { const s = performance.now(); const loop = () => { seek(((performance.now() - s) / 1000) % DURATION); requestAnimationFrame(loop); }; loop(); });
