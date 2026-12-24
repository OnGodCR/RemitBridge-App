/**
 * The eight store pictures. Each one is its own little scene: a color, a headline, Remmy doing
 * something, and the real screen. W and H are the picture's size in design units (width 1320 on
 * phones, 1760 on tablets), so one scene fits every store size. Colors are flat, and the only
 * depth is the darker lip the app's own buttons have.
 */
import { G, remmy } from './remmy.mjs';

const INK = '#10332a';
const at = (x, y, html, more = '') => `<div style="position:absolute;left:${x}px;top:${y}px;${more}">${html}</div>`;
const star = (x, y, s, c, r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${r}deg)" width="${s}" viewBox="0 0 24 24"><path d="M12 1.8l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.1l7.1-.7z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const coin = (x, y, s, r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${r}deg)" width="${s}" viewBox="0 0 40 43" overflow="visible"><circle cx="20" cy="23" r="19" fill="#d99413"/><circle cx="20" cy="20" r="19" fill="#ffc93c"/><circle cx="20" cy="20" r="14" fill="none" stroke="#eaa91d" stroke-width="2.4"/><path d="M25.4 14.6c-1-1.9-3-2.6-5.4-2.6-3 0-5.3 1.4-5.3 3.9 0 5.4 11 2.6 11 8.1 0 2.6-2.5 4-5.7 4-2.7 0-5-.9-5.9-3M20 9.3v21.4" stroke="#b87708" stroke-width="2.7" stroke-linecap="round" fill="none"/></svg>`;
const bubble = (html, w, tail = 'left') => `<div class="bubble ${tail}" style="width:${w}px">${html}</div>`;
const hill = (H, y, c) => `<svg style="position:absolute;left:0;top:${y}px" width="100%" height="${H - y}" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 14 Q50 -14 100 14 V100 H0Z" fill="${c}"/></svg>`;

/** The device, with the app's screen on it. `y` is its top edge. */
export function device(ctx, name, y, { tilt = 0, dx = 0, bar = '#14705a', dark = false } = {}) {
  const { W, tablet, android, screen } = ctx, w = tablet ? Math.min(1270, W) + (android ? 90 : 0) : 960, x = (W - w) / 2 + dx, ink = dark ? '#1c2024' : '#fff';
  const status = tablet ? 64 : 104;
  return `<div class="device${tablet ? ' tablet' : ''}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${tilt}deg)"><div class="screen"><div class="status" style="height:${status}px;background:${bar};color:${ink}"><span>9:41</span>${tablet ? '' : `<i${android ? ' class="hole"' : ''}></i>`}<svg width="60" viewBox="0 0 30 15"><rect x="1" y="1" width="24" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3.6" y="3.6" width="18.8" height="7.8" rx="1.8" fill="currentColor"/><rect x="26.6" y="5" width="2" height="5" rx="1" fill="currentColor"/></svg></div><img src="${screen(name)}"></div></div>`;
}
const light = { bar: '#f9fafb', dark: true };
const title = (html, color, y = 130) => `<h1 style="color:${color};top:${y}px">${html}</h1>`;

/** Google Play's banner, 1024x500. No screen and no small print: Play shrinks it a lot. */
export const BANNER = { slug: 'feature-graphic', bg: '#ffc93c', draw: () => coin(560, 40, 74, -14) + coin(930, 300, 84, 18) + coin(520, 390, 52, 10)
  + '<h1 style="left:64px;right:auto;top:112px;width:500px;margin:0;text-align:left;font-size:76px;color:#10332a">Who gets your family the most?</h1>'
  + at(566, 14, remmy({ mood: 'open', eyes: 'wink', brow: 1.6, tilt: 5, size: 470, hands: [[67, 6, 24, 1.15]] })) };

export const SCENES = [
  { slug: 'compare', bg: '#ffc93c', draw: (c) => {
    const { W } = c, top = 900, s = 660;
    return title('Who gets your family the most?', INK) + coin(W / 2 - 590, 640, 170, -14) + coin(W / 2 + 430, 560, 130, 16) + coin(W / 2 + 480, 760, 90, -8)
      + at(W / 2 - s / 2, 470, remmy({ mood: 'open', look: [0, 0.9], brow: 2, size: s, blush: true }))
      + device(c, 'compare', top)
      + at(W / 2 - s / 2, 470, `<svg viewBox="-16 -14 96 88" width="${s}" overflow="visible">${['5', '59'].map((x) => `<g transform="translate(${x} 48.6)"><rect x="-7" y="-3.6" width="14" height="11.4" rx="5.6" fill="${G.handShade}"/><rect x="-7" y="-5" width="14" height="11.4" rx="5.6" fill="${G.hand}"/></g>`).join('')}</svg>`);
  } },
  { slug: 'true-cost', bg: '#ff8f6b', draw: (c) => {
    const { W } = c, s = 640;
    const glass = `<g transform="translate(66 36) rotate(28)"><rect x="-3" y="12" width="6" height="20" rx="3" fill="${INK}"/><circle r="14.5" fill="${INK}"/><circle r="11" fill="#e9fbff"/><path d="M-6 -3 A7 7 0 0 1 0 -7" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>`;
    return title('See where every dollar goes', INK) + at(W / 2 - 610, 440, remmy({ mood: 'smirk', look: [1, 0.5], brow: 1.4, tilt: -6, size: s, front: glass, hands: [[52, 63, 28, 1, 'grip']] }))
      + at(W / 2 + 60, 560, bubble('The rate costs you too.', 440))
      + device(c, 'quote', 960, light);
  } },
  { slug: 'remmy', bg: '#14a07c', draw: (c) => {
    const { W } = c, s = 940;
    return title('Hi, I’m Remmy. Ask me what it costs.', '#fff') + at(W / 2 - 660, 470, remmy({ mood: 'open', eyes: 'wink', brow: 1.6, tilt: 5, size: s, hands: [[66, 4, 24, 1.2]] }))
      + `<svg style="position:absolute;left:${W / 2 + 190}px;top:500px" width="130" viewBox="0 0 30 30" fill="none" stroke="#ffc93c" stroke-width="3.4" stroke-linecap="round"><path d="M4 12 Q12 8 14 1"/><path d="M12 22 Q24 16 27 5"/></svg>`
      + at(W / 2 + 190, 830, bubble('$500 to India? One second.', 420))
      + device(c, 'remmy', 1230, light);
  } },
  { slug: 'scan', bg: '#8fd8ff', draw: (c) => {
    const { W } = c, s = 640;
    const receipt = `<g transform="translate(70 22) rotate(9)"><path d="M-13 -19 H13 V22 L8.7 19 4.3 22 0 19 -4.3 22 -8.7 19 -13 22Z" fill="#c9d6d1" transform="translate(0 1.6)"/><path d="M-13 -19 H13 V22 L8.7 19 4.3 22 0 19 -4.3 22 -8.7 19 -13 22Z" fill="#fff"/><rect x="-9" y="-14" width="18" height="3.4" rx="1" fill="${INK}"/><rect x="-9" y="-8.4" width="12" height="3.4" rx="1" fill="${INK}"/><path d="M-9 0 H2 M6 0 H9 M-9 6 H0 M5 6 H9" stroke="#a9bbb4" stroke-width="2" stroke-linecap="round"/><rect x="-9" y="10.4" width="18" height="4.6" rx="1.4" fill="#ffc93c"/></g>`;
    return title('Scan a receipt, see the real cost', INK) + at(W / 2 - 600, 430, remmy({ mood: 'oh', eyes: 'big', look: [1, -0.1], brow: 3.4, size: s, front: receipt, hands: [[59, 42, 60, 1, 'grip']] }))
      + at(W / 2 + 170, 620, bubble('I cover your name first.', 400))
      + device(c, 'scan', 960);
  } },
  { slug: 'games', bg: '#8a6df0', draw: (c) => {
    const { W } = c, s = 660;
    const confetti = [[-560, 470, '#ffc93c', 20], [-470, 800, '#8fd8ff', -30], [520, 470, '#ff8f6b', 40], [430, 640, '#7fe3c4', -20], [560, 780, '#ffc93c', 10], [-600, 660, '#ff8f6b', 60], [360, 450, '#fff', 15], [-390, 450, '#7fe3c4', -10]]
      .map(([x, y, f, r]) => `<div style="position:absolute;left:${W / 2 + x}px;top:${y}px;width:54px;height:26px;border-radius:9px;background:${f};transform:rotate(${r}deg)"></div>`).join('');
    return title('Learn 80 money words by playing', '#fff') + confetti + at(W / 2 - s / 2, 445, remmy({ mood: 'open', eyes: 'closed', brow: 2.4, size: s, hands: [[-6, 4, -28, 1.15], [70, 4, 28, 1.15]] }))
      + device(c, 'module', 960, light);
  } },
  { slug: 'learn', bg: '#7fe3c4', draw: (c) => {
    const { W } = c, s = 600;
    const flag = `<g transform="translate(74 28)"><rect x="-1.8" y="-32" width="3.6" height="52" rx="1.8" fill="${INK}"/><path d="M1.6 -31 L25 -23.4 L1.6 -14.6Z" fill="#ff8f6b" stroke="#ff8f6b" stroke-width="2" stroke-linejoin="round"/></g>`;
    return title('Climb through 8 short modules', INK) + at(W / 2 - 430, 470, remmy({ mood: 'smile', look: [0.7, -0.5], brow: 1.4, tilt: 4, size: s, front: flag, hands: [[73, 44, 80, 1, 'grip']] }))
      + star(W / 2 - 590, 560, 130, '#ffc93c', -12) + star(W / 2 + 460, 720, 100, '#ffc93c', 14) + star(W / 2 - 540, 780, 70, '#fff', 10)
      + device(c, 'learn', 960);
  } },
  { slug: 'whatsapp', bg: '#2fc26e', draw: (c) => {
    const { W } = c, s = 680;
    return title('Or text me on WhatsApp', INK) + at(W / 2 - 640, 430, remmy({ mood: 'smile', look: [0.9, 0], brow: 1.6, tilt: -5, size: s, hands: [[-5, 12, -18, 1.1, 'thumb']] }))
      + at(W / 2 + 236, 470, '<div class="chat me">500 to India</div>') + at(W / 2 + 60, 640, bubble('On it. Here’s what each company would deliver.', 520))
      + device(c, 'whatsapp', 980);
  } },
  { slug: 'yearly-cost', bg: '#ffb3c7', draw: (c) => {
    const { W } = c, s = 640;
    return title('Small costs add up to $152.64 a year', INK) + coin(W / 2 + 130, 560, 170, 18) + coin(W / 2 + 330, 470, 130, -20) + coin(W / 2 + 480, 640, 150, 30) + coin(W / 2 + 300, 740, 100, 8)
      + at(W / 2 - 620, 440, remmy({ mood: 'oh', eyes: 'big', look: [1, -0.4], brow: 3.4, blush: false, size: s, hands: [[8, 40, 24, 1.05], [56, 40, -24, 1.05]] }))
      + device(c, 'yearly', 960, light)
      + `<p class="source">Sending $200 a month at the world average cost of 6.36%. Source: World Bank, Q3 2025.</p>`;
  } },
];
