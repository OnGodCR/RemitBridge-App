/**
 * The eight store pictures. The first two are one spread: lettering that runs across the seam and
 * a giant Remmy in the way of it. The other six are a plain line of type over the real screen,
 * which fades out at the bottom. W and H are design units: 1320 wide on phones, 1760 on tablets.
 */
const at = (x, y, w, name, z = 2) => `<img class="r" src="${name}" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z}">`;
// Faint shapes behind everything: the money, and the arch from the mark. Only ever a few.
const ghost = (x, y, size, turn, s) => `<div class="ghost" style="left:${x}px;top:${y}px;font-size:${size}px;transform:rotate(${turn}deg)">${s}</div>`;
const arch = (x, y, w, turn) => `<svg class="ghost" style="left:${x}px;top:${y}px;transform:rotate(${turn}deg)" width="${w}" height="${w * 0.62}" viewBox="0 0 100 62"><path d="M8 34Q50-14 92 34M28 56V46Q50 22 72 46V56" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/></svg>`;

/** Where the big Remmy sits in the spread: just right of the seam, his right side just past the end. */
const seat = ({ W, H, tablet }) => { const body = Math.min(W * 1.09, (tablet && H / W < 1.5 ? H * 0.56 : H * 0.515)), R = body / 0.785, x = W * 2.045 - body - R * 0.112; return [x, H * 0.985 - R * 0.95, R, W * 2.045 - body, body]; };

/** The spread is laid out once, two pictures wide, and cut up. */
export function spread(c) {
  const { W, H, remmy } = c, f = Math.min(W * 0.428, H * (H / W < 1.5 ? 0.225 : 0.205)), lh = f * 0.96, x0 = W * 0.085, y0 = H * 0.05;
  const word = (s, x, i) => `<b style="left:${x}px;top:${y0 + i * lh}px;font-size:${f}px">${s}</b>`;
  // The last word slides along until Remmy is sitting on its last letter, whatever the page's shape.
  const [rx, ry, R, left, body] = seat(c), homeX = left + body * 0.1 - f * (H / W < 1.5 ? 2.5 : 2.2);
  return ghost(W * -0.07, y0 + lh * 0.98, f * 1.02, -12, '₹') + arch(W * -0.12, H * 0.8, H * 0.27, -14) + ghost(W * 0.56, H * 0.76, H * 0.17, 12, '$')
    + word('Get more', x0, 0) + word('money', x0 + f * 0.92, 1) + word('home', homeX, 2)
    + `<i style="left:${Math.min(homeX + f * 0.06, W * 0.95 - f * 1.44)}px;top:${y0 + 3 * lh + f * 0.2}px;font-size:${f * 0.158}px">remmy did the math</i>` + at(rx, ry, R, remmy('unimpressed'));
}

/** Type over a screen. `crop` is [x0, y0, x1] in screenshot pixels, for phone and tablet. */
const screen = (c, name, crop, y, { h, w } = {}) => { const [x0, y0, x1] = crop[c.tablet ? 1 : 0], src = c.tablet ? 2050 : 1320, pw = w ?? c.W * 0.87, k = pw / (x1 - x0);
  return `<div class="panel${h ? ' whole' : ''}" style="left:${(c.W - pw) / 2}px;top:${y}px;width:${pw}px;${h ? `height:${h}px` : 'bottom:-40px'}"><img src="${c.screen(name)}" style="width:${src * k}px;margin-left:${-x0 * k}px;margin-top:${-y0 * k}px"></div>`; };
const title = (c, s) => `<h1 style="top:${c.H * 0.042}px;font-size:${Math.min(c.W * 0.114, c.H * 0.062)}px">${s}</h1>`;
const page = (c, line, name, crop) => title(c, line) + screen(c, name, crop, c.H * 0.2);
// Remmy coming up from the bottom edge, `share` of the page tall, over the empty end of a screen.
const popUp = (c, name, share, dx = 0) => { const R = Math.min(c.W * 1.12, c.H * share / 0.72); return at((c.W - R) / 2 + dx * c.W, c.H * (1 - share), R, c.remmy(name), 5); };

export const SCENES = [
  { slug: '03-compare', tone: 'a', draw: (c) => { const [x, y, R] = seat(c); return page(c, 'See what your<br>family gets', 'compare', [[0, 395, 1320], [230, 330, 1820]]) + at(x - 2 * c.W, y, R, c.remmy('unimpressed'), 5); } },
  { slug: '04-hidden-costs', tone: 'b', draw: (c) => page(c, 'Spot the<br>hidden costs', 'quote', [[0, 200, 1320], [230, 150, 1820]]) },
  { slug: '05-ask-remmy', tone: 'c', draw: (c) => page(c, 'Ask Remmy<br>before you send', 'remmy', [[0, 0, 1320], [230, 0, 1820]]) + '<div class="fade" style="height:16%;background:linear-gradient(rgba(255,255,255,0),#fff 60%)"></div>' + popUp(c, 'proud', 0.31) },
  { slug: '06-receipt', tone: 'a', draw: (c) => page(c, 'Check an<br>old receipt', 'scan', [[0, 690, 1320], [230, 510, 1820]]) + (c.tablet && c.H / c.W > 1.5 ? popUp(c, 'peek', 0.27) : '') },
  { slug: '07-whatsapp', tone: 'b', draw: (c) => page(c, 'Or just text us<br>on WhatsApp', 'whatsapp', [[0, 592, 1320], [230, 492, 1820]]) },
  { slug: '08-games', tone: 'c', draw: (c) => page(c, 'Learn with<br>quick games', 'match', [[0, 0, 1320], [230, 0, 1820]]) + popUp(c, 'wink', 0.36) },
];

/** Google Play's banner, 1024x500. */
export const banner = ({ remmy }) => ghost(408, 268, 190, 12, '₹') + arch(-40, 400, 230, -14)
  + `<b style="left:56px;top:34px;font-size:128px">Get more</b><b style="left:56px;top:152px;font-size:128px">money</b><b style="left:56px;top:270px;font-size:128px">home</b><i style="left:62px;top:428px;font-size:30px">remmy did the math</i>` + at(478, 2, 590, remmy('unimpressed'));
