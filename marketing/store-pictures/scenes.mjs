/**
 * The seven store pictures. A short tagline on one chunky green block, Remmy doing the thing it
 * says, and the real screen, large, underneath. One palette: brand green, pale mint, white, and
 * gold for money only. W and H are design units (1320 wide on phones, 1760 and 1500 on tablets).
 */
import { G, remmy } from './remmy.mjs';

const INK = '#10332a', GREEN = '#14705a', DARK = '#0d5443', MID = '#8fc2b1', SOFT = '#bcdccf', GOLD = '#f2bd42', GOLD_D = '#cf9420';
const at = (x, y, html) => `<div style="position:absolute;left:${x}px;top:${y}px">${html}</div>`;
const coinG = (x, y, r, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 20})"><circle cy="3" r="19" fill="${GOLD_D}"/><circle r="19" fill="${GOLD}"/><circle r="14" fill="none" stroke="#dda62c" stroke-width="2.4"/><path d="M5.4-5.4c-1-1.9-3-2.6-5.4-2.6-3 0-5.3 1.4-5.3 3.9 0 5.4 11 2.6 11 8.1 0 2.6-2.5 4-5.7 4-2.7 0-5-.9-5.9-3M0-10.7v21.4" stroke="#a87413" stroke-width="2.7" stroke-linecap="round" fill="none"/></g>`;
const draw = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible">${inner}</svg>`;
const bubble = (html, w, tail = 'left') => `<div class="bubble ${tail}" style="width:${w}px">${html}</div>`;

const FLAGS = {
  us: '<g transform="translate(X Y)"><rect width="112" height="74" rx="8" fill="#fff"/><path d="M0 8a8 8 0 0 1 8-8H104a8 8 0 0 1 8 8v3H0Z M0 21H112V32H0Z M0 42H112V53H0Z M0 63H112v3a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="#c8434f"/><path d="M8 0H52V42H0V8a8 8 0 0 1 8-8Z" fill="#33507e"/><circle cx="10" cy="9" r="2.4" fill="#fff"/><circle cx="21" cy="9" r="2.4" fill="#fff"/><circle cx="32" cy="9" r="2.4" fill="#fff"/><circle cx="43" cy="9" r="2.4" fill="#fff"/><circle cx="10" cy="21" r="2.4" fill="#fff"/><circle cx="21" cy="21" r="2.4" fill="#fff"/><circle cx="32" cy="21" r="2.4" fill="#fff"/><circle cx="43" cy="21" r="2.4" fill="#fff"/><circle cx="10" cy="33" r="2.4" fill="#fff"/><circle cx="21" cy="33" r="2.4" fill="#fff"/><circle cx="32" cy="33" r="2.4" fill="#fff"/><circle cx="43" cy="33" r="2.4" fill="#fff"/></g>',
  in: '<g transform="translate(X Y)"><rect width="112" height="74" rx="8" fill="#fff"/><path d="M0 24V8a8 8 0 0 1 8-8H104a8 8 0 0 1 8 8V24Z" fill="#ee9a43"/><path d="M0 50H112V66a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="#3b8f52"/><circle cx="56" cy="37" r="8.6" fill="none" stroke="#33507e" stroke-width="2.6"/><path d="M56 28.4V45.6M47.4 37H64.6M50 31L62 43M62 31L50 43" stroke="#33507e" stroke-width="1.5"/></g>',
};

/** Money crossing from a US city to a home abroad, over the bridge from the RemitBridge mark. */
function crossing() {
  const windows = (x, y, cols, rows, lit) => Array.from({ length: cols * rows }, (_, i) => `<rect x="${x + (i % cols) * 40}" y="${y + Math.floor(i / cols) * 48}" width="22" height="28" rx="5" fill="${lit.includes(i) ? GOLD : '#e6f2ed'}"/>`).join('');
  const pole = (x, y, code) => `<rect x="${x}" y="${y}" width="9" height="150" rx="4.5" fill="${INK}"/>${FLAGS[code].replace('X Y', `${x + 9} ${y + 6}`)}`;
  const Y = (x) => 470 - 210 * (1 - ((x - 600) / 370) ** 2);
  const posts = [330, 420, 510, 600, 690, 780, 870].map((x) => `<path d="M${x} ${Y(x)} V520" stroke="${MID}" stroke-width="13"/>`).join('');
  return draw(1200, 520, `
    ${pole(196, 60, 'us')}
    <rect x="20" y="250" width="118" height="280" rx="14" fill="${MID}"/>${windows(38, 276, 2, 5, [1, 6])}
    <rect x="122" y="150" width="142" height="380" rx="14" fill="${GREEN}"/>${windows(144, 180, 3, 7, [2, 7, 12])}
    ${posts}
    <path d="M230 470 Q600 50 970 470" fill="none" stroke="${DARK}" stroke-width="40" stroke-linecap="round" transform="translate(0 9)"/>
    <path d="M230 470 Q600 50 970 470" fill="none" stroke="${GREEN}" stroke-width="40" stroke-linecap="round"/>
    ${pole(1072, 110, 'in')}
    <rect x="952" y="330" width="216" height="200" rx="12" fill="#fff"/><path d="M924 340 L1060 222 L1196 340Z" fill="${GREEN}" stroke="${GREEN}" stroke-width="22" stroke-linejoin="round"/>
    <rect x="1034" y="424" width="56" height="106" rx="10" fill="${INK}"/><rect x="976" y="376" width="44" height="44" rx="8" fill="${GOLD}"/><rect x="1104" y="376" width="44" height="44" rx="8" fill="${GOLD}"/>
    ${coinG(352, 302, 35, -16)}${coinG(828, 288, 35, 14)}`);
}

/** The app's own screen, wide, running off the bottom. `from` is the first screenshot row shown. */
function panel(ctx, name, y, from, bg = '#f9fafb') {
  const { W, tablet, screen } = ctx, w = W - (tablet ? 180 : 100), src = tablet ? 2050 : 1320;
  return `<div class="panel" style="left:${(W - w) / 2}px;top:${y}px;width:${w}px;background:${bg}"><img src="${screen(name)}" style="margin-top:${-from[tablet ? 1 : 0] * (w / src)}px"></div>`;
}
const tagline = (html) => `<h1><span>${html}</span></h1>`;

export const SCENES = [
  { slug: 'compare', draw: (c) => { const x = c.W / 2 - 600;
    return tagline('Compare money<br>transfers for free') + at(x, 500, crossing()) + panel(c, 'compare', 1010, [405, 330], `linear-gradient(${GREEN} 40%, #f9fafb 40%)`)
      + at(c.W / 2 - 175, 474, remmy({ mood: 'open', look: [0.8, 0.5], brow: 1.6, size: 350 })); } },
  { slug: 'hidden-costs', draw: (c) => { const x = c.W / 2;
    const lens = `<g transform="translate(88 26)"><path d="M13 17 L27 37" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle r="23" fill="${INK}"/><circle r="18.6" fill="#fff"/><text y="-2" text-anchor="middle" font-family="J" font-weight="800" font-size="6.6" fill="${INK}">Markup</text><text y="9" text-anchor="middle" font-family="J" font-weight="800" font-size="11" fill="${GREEN}">$0.87</text></g>`;
    return tagline('Spot the<br>hidden costs') + at(x - 500, 500, remmy({ mood: 'smirk', look: [1, 0.2], brow: 1.6, tilt: -6, size: 620, front: lens, hands: [[108, 55, 54, 1.1, 'grip']] }))
      + panel(c, 'quote', 1060, [150, 160]); } },
  { slug: 'receipt', draw: (c) => { const x = c.W / 2;
    const receipt = `<g transform="translate(73 24) rotate(9)"><path d="M-14 -21 H14 V23 L9.3 20 4.7 23 0 20 -4.7 23 -9.3 20 -14 23Z" fill="${MID}" transform="translate(0 1.6)"/><path d="M-14 -21 H14 V23 L9.3 20 4.7 23 0 20 -4.7 23 -9.3 20 -14 23Z" fill="#fff"/><rect x="-10" y="-16" width="20" height="3.6" rx="1" fill="${INK}"/><rect x="-10" y="-10" width="13" height="3.6" rx="1" fill="${INK}"/><path d="M-10 -1 H2 M7 -1 H10 M-10 5 H0 M6 5 H10" stroke="${MID}" stroke-width="2.2" stroke-linecap="round"/><rect x="-10" y="10" width="20" height="5" rx="1.5" fill="${GOLD}"/></g>`;
    return tagline('See what you<br>really paid') + at(x - 560, 500, remmy({ mood: 'oh', eyes: 'big', look: [1, 0], brow: 3.4, size: 600, front: receipt, hands: [[61, 45, 60, 1, 'grip']] }))
      + at(x + 180, 690, bubble('Got an old receipt?', 400)) + panel(c, 'scan', 1060, [690, 560]); } },
  { slug: 'remmy', draw: (c) => { const x = c.W / 2;
    return tagline('Ask Remmy<br>before you send') + at(x - 410, 500, remmy({ mood: 'open', eyes: 'wink', brow: 1.6, tilt: 5, size: 820, hands: [[68, 6, 24, 1.2]] }))
      + panel(c, 'remmy', 1240, [20, 0]); } },
  { slug: 'yearly-cost', draw: (c) => { const x = c.W / 2;
    const pile = Array.from({ length: 12 }, (_, i) => { const col = [0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2][i], n = [0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5, 6][i]; const cx = 80 + col * 170, cy = 440 - n * 46; return `<rect x="${cx - 70}" y="${cy}" width="140" height="42" rx="21" fill="${GOLD_D}"/><rect x="${cx - 70}" y="${cy - 9}" width="140" height="42" rx="21" fill="${GOLD}"/><path d="M${cx - 40} ${cy + 12} H${cx + 40}" stroke="#dda62c" stroke-width="7" stroke-linecap="round"/>`; }).join('');
    return tagline('Watch small<br>costs add up') + at(x - 560, 500, remmy({ mood: 'oh', eyes: 'big', look: [1, -0.2], brow: 3.4, blush: false, size: 620, hands: [[8, 40, 24, 1.05], [56, 40, -24, 1.05]] }))
      + at(x + 60, 575, draw(500, 480, pile)) + panel(c, 'yearly', 1060, [c.H < 2500 ? 945 : 170, 200])
      + '<p class="source">$200 sent every month at the world average cost, 6.36%. Source: World Bank, Q3 2025.</p>'; } },
  { slug: 'whatsapp', draw: (c) => { const x = c.W / 2;
    return tagline('Get prices<br>on WhatsApp') + at(x - 560, 500, remmy({ mood: 'smile', look: [1, 0], brow: 1.8, tilt: -5, size: 620, hands: [[66, 50, 22, 1.1, 'thumb']] }))
      + at(x + 90, 640, '<div class="chat">500 to India</div>') + panel(c, 'whatsapp', 1060, [600, 500]); } },
  { slug: 'games', draw: (c) => { const x = c.W / 2;
    return tagline('Learn with<br>quick games') + at(x - 400, 520, remmy({ mood: 'open', eyes: 'closed', brow: 2.4, size: 800, hands: [[-6, 6, -28, 1.15], [70, 6, 28, 1.15]] }))
      + panel(c, 'match', 1240, [20, 0]); } },
];

/** Google Play's banner, 1024x500. The bridge says what the app is about without small print. */
export const BANNER = { draw: () => `<h1 class="banner">Compare<br>money<br>transfers<br>for free</h1>` + at(388, 136, `<div style="transform:scale(.52);transform-origin:0 0">${crossing()}</div>`)
  + at(610, 122, remmy({ mood: 'open', look: [0.8, 0.5], brow: 1.6, size: 180 })) + '<div class="ground"></div>' };
