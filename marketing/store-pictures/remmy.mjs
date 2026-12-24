/**
 * Remmy as a flat drawing that can pose, for the store pictures. The body, tail, brow, eyes
 * and smile use the same 64-unit shapes as the app (mobile/src/components/remmy.tsx), plus
 * two floating mittens so Remmy can point, hold and wave.
 */
export const G = { body: '#14705a', shade: '#0d5443', light: '#2f9477', hand: '#ffffff', handShade: '#9cc6b7', pale: '#cde5dc', ink: '#10332a' };

const mouths = {
  smile: '<path d="M25 39 Q32 44.5 39 39" stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"/>',
  open: '<path d="M23.5 37.5 H40.5 Q40 47.5 32 47.5 Q24 47.5 23.5 37.5Z" fill="#0a2f26" stroke="#0a2f26" stroke-width="1.4" stroke-linejoin="round"/><path d="M27 44.6 Q32 41.2 37 44.6 Q35 47.4 32 47.4 Q29 47.4 27 44.6Z" fill="#ff8f7a"/><path d="M25 38 H39 L38.4 40.3 H25.6Z" fill="#fff"/>',
  oh: '<ellipse cx="32" cy="42" rx="3.6" ry="4.4" fill="#0a2f26"/><ellipse cx="32" cy="44.4" rx="2.2" ry="1.5" fill="#ff8f7a"/>',
  flat: '<path d="M26.5 42 Q32 39.5 37.5 42.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"/>',
  smirk: '<path d="M26 41 Q33 45 39.5 38.4" stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"/>',
};

const eye = (cx, mode, lx, ly, big) => {
  if (mode === 'closed') return `<path d="M${cx - 4} 31.5 Q${cx} 26 ${cx + 4} 31.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
  const s = big ? 1.22 : 1;
  return `<ellipse cx="${cx}" cy="30" rx="${4.3 * s}" ry="${5.3 * s}" fill="#fff"/><circle cx="${cx + lx * 1.7}" cy="${30.4 + ly * 2}" r="${big ? 1.9 : 2.35}" fill="${G.ink}"/><circle cx="${cx + lx * 1.7 + 0.8}" cy="${29.5 + ly * 2}" r=".75" fill="#fff"/>`;
};

const mitten = ([x, y, r = 0, s = 1, kind = 'open']) => {
  const shape = {
    open: '<ellipse rx="5.2" ry="5.8"/><ellipse cx="-4.6" cy="1.2" rx="2.1" ry="3.4" transform="rotate(-34 -4.6 1.2)"/>',
    point: '<ellipse rx="4.8" ry="4.6"/><rect x="-1.7" y="-11.5" width="3.8" height="11" rx="1.9"/><ellipse cx="-4.2" cy=".6" rx="1.9" ry="3" transform="rotate(-30 -4.2 .6)"/>',
    grip: '<rect x="-6" y="-4.4" width="12" height="8.8" rx="4.4"/>',
    thumb: '<ellipse rx="5.2" ry="4.7"/><rect x="-3.6" y="-10.4" width="4.2" height="9" rx="2.1"/>',
  }[kind];
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g fill="${G.handShade}" transform="translate(0 1.1)">${shape}</g><g fill="${G.hand}">${shape}</g></g>`;
};

// An arm from the body's edge to the hand, so a raised hand reads as Remmy's.
const arm = ([x, y]) => {
  const dx = x - 32, dy = y - 30, d = Math.hypot(dx, dy);
  if (d < 27) return '';
  const sx = 32 + (dx / d) * 21, sy = 30 + (dy / d) * 21, side = dx > 0 ? 1 : -1;
  return `<path d="M${sx} ${sy + 6} Q${(sx + x) / 2 + side * 3} ${(sy + y) / 2 + 9} ${x} ${y + 2}" stroke="${G.shade}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
};

/** look: [x, y] from -1 to 1. eyes: open, big, closed, wink. hands: [x, y, turn, size, kind]. */
export function remmy({ mood = 'smile', eyes = 'open', look = [0, 0], brow = 0, tilt = 0, hands = [], behind = '', front = '', blush = true, size = 600, style = '' } = {}) {
  const [lx, ly] = look;
  const left = eyes === 'closed' ? 'closed' : 'open', right = eyes === 'closed' || eyes === 'wink' ? 'closed' : 'open';
  return `<svg class="remmy" viewBox="-16 -14 96 88" width="${size}" style="${style}" overflow="visible">
  <defs><clipPath id="b"><circle cx="32" cy="30" r="24"/></clipPath></defs>${behind}${hands.map(arm).join('')}
  <g transform="rotate(${tilt} 32 34)">
    <path d="M16 45 Q15 54 8.5 59.6 Q19 60.4 28 52.5Z" fill="${G.shade}" stroke="${G.shade}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="32" cy="30" r="24" fill="${G.shade}"/>
    <g clip-path="url(#b)"><circle cx="32" cy="27.4" r="24" fill="${G.body}"/><ellipse cx="21.5" cy="13.4" rx="10" ry="4.6" transform="rotate(-28 21.5 13.4)" fill="${G.light}" opacity=".55"/></g>
    <path d="M17 ${23 - brow} Q32 ${10 - brow * 1.3} 47 ${23 - brow}" stroke="${G.pale}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    ${blush ? '<ellipse cx="17.6" cy="37.6" rx="3.3" ry="2.1" fill="#ff9d86" opacity=".85"/><ellipse cx="46.4" cy="37.6" rx="3.3" ry="2.1" fill="#ff9d86" opacity=".85"/>' : ''}
    ${eye(24.5, left, lx, ly, eyes === 'big')}${eye(39.5, right, lx, ly, eyes === 'big')}${mouths[mood]}
  </g>${front}${hands.map(mitten).join('')}</svg>`;
}
