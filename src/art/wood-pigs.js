// The pub board game pigs: carved from wood, painted, and varnished like the pawns. Same box and same
// poses as the plain pigs in pigs.js. The varnish is one gradient for each way up, turned back so the
// light always comes from above. hangPieces() puts those on the page with the other pieces.
const INK = '#2b1a12';
const WOOD = '#7a451f';
const COLOURS = {
  pink: { base: '#e98aa6', dark: '#c25a7b', light: '#f6b3c5', edge: '#7a2c45' },
  peach: { base: '#e9a05a', dark: '#c0702b', light: '#f6c48c', edge: '#7a4213' },
};
const EYE = `<circle cx="46" cy="56" r="6.5" fill="${INK}"/><circle cx="44" cy="54" r="2.2" fill="#fff"/>`;
const line = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;
const SQUINT = line('M38 60q8-10 16 0');
const ASLEEP = line('M29 102q6 6 12 0M63 102q6 6 12 0');

const POSES = {
  sideSpot: { lying: true, spot: true, face: ASLEEP },
  sidePlain: { lying: true, face: ASLEEP },
  feet: { face: EYE },
  back: { face: SQUINT, light: 180, turn: 'matrix(1 0 0 -1 0 180)' },
  nose: { face: EYE, light: 42, turn: 'translate(14 -2) rotate(-42 100 80) scale(.92)' },
  cheek: { face: SQUINT, light: 128, turn: 'translate(14 0) rotate(-128 100 80) scale(.88)' },
};
const LIGHTS = Object.values(POSES).map(({ light = 0 }) => light);
const STOPS = '<stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".2" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#200800" stop-opacity="0"/><stop offset="1" stop-color="#200800" stop-opacity=".5"/>';
export const VARNISH = [...new Set(LIGHTS)].map((turn) => `<linearGradient id="varnish-${turn}" x1=".4" y1="0" x2=".6" y2="1" gradientTransform="rotate(${turn} .5 .5)">${STOPS}</linearGradient>`).join('');

/** One carved part: painted, then varnished. */
const part = (light) => (shape, fill, edge) => `<g stroke="${edge}" stroke-width="2.5" fill="${fill}">${shape}</g><g fill="url(#varnish-${light})">${shape}</g>`;
const grain = (d) => `<path d="${d}" fill="none" stroke="#3a1606" stroke-width="1.6" stroke-linecap="round" opacity=".2"/>`;
const tail = (d, { dark, edge }) => `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${edge}" stroke-width="9.5"/><path d="${d}" stroke="${dark}" stroke-width="5.5"/></g>`;
const nostrils = (x, y) => `<g fill="${INK}"><ellipse cx="${x}" cy="${y}" rx="3" ry="4.5"/><ellipse cx="${x + 11}" cy="${y}" rx="3" ry="4.5"/></g>`;

function standing(c, light) {
  const cut = part(light);
  const leg = (x, fill, y = 92) => cut(`<rect x="${x}" y="${y}" width="21" height="${150 - y}" rx="7"/>`, fill, c.edge) + cut(`<path d="M${x} 137h21v5a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z"/>`, WOOD, INK);
  return tail('M168 66q22-4 16-18t-14-2 14 10', c) + leg(82, c.dark) + leg(146, c.dark)
    + cut('<rect x="38" y="30" width="138" height="88" rx="44"/>', c.base, c.edge)
    + grain('M100 48q34-7 58 6M96 64q38-7 74 3M98 80q34-5 68 2M104 96q26-3 48 0')
    + leg(64, c.base, 100) + leg(128, c.base, 100)
    + cut('<circle cx="54" cy="66" r="36"/>', c.base, c.edge) + cut('<path d="M58 40q2-26 26-28 6 24-8 38z"/>', c.dark, c.edge)
    + cut('<rect x="6" y="60" width="28" height="32" rx="12"/>', c.light, c.edge) + nostrils(15, 76);
}
function lying(c, spot) {
  const cut = part(0);
  return tail('M174 104q20-2 16-16t-14-2 12 10', c) + cut('<rect x="44" y="68" width="136" height="82" rx="41"/>', c.base, c.edge)
    + grain('M96 82q12-3 20-2M146 82q10 2 18 8M98 98q6-1 8 0M142 100q18-1 30 4')
    + (spot ? `<ellipse cx="124" cy="92" rx="16" ry="14" fill="${INK}"/><path d="M114 87q5-6 13-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".4"/>` : '')
    + [170, 150, 128, 106].map((x) => cut(`<rect x="${x - 10}" y="116" width="20" height="30" rx="10"/>`, c.dark, c.edge) + cut(`<circle cx="${x}" cy="138" r="8"/>`, WOOD, INK)).join('')
    + cut('<path d="M62 80q4-24 24-24 6 20-8 36z"/>', c.dark, c.edge) + cut('<circle cx="54" cy="112" r="38"/>', c.base, c.edge)
    + cut('<path d="M28 90q-14-20-2-34 20 6 22 26z"/>', c.dark, c.edge) + cut('<rect x="32" y="109" width="40" height="28" rx="13"/>', c.light, c.edge) + nostrils(46.5, 123);
}

export function woodPig(pose, colour, attrs) {
  const { lying: down, spot, face, light = 0, turn = '' } = POSES[pose];
  const c = COLOURS[colour];
  return `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true">
    <ellipse cx="108" cy="150" rx="88" ry="10" fill="#0c0300" opacity=".45"/><g transform="${turn}">${down ? lying(c, spot) : standing(c, light)}${face}</g></svg>`;
}
