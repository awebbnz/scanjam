// Dice, with a pig where the 1 would be. One drawing, finished differently for each style.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/look.js';
import { FINE, INK as COURT_INK, PAPER, RED as COURT_RED } from './court.js';
import { PIPS } from './dice-shape.js';
import { tube } from './tubes.js';

const stops = (list) => list.map(([at, colour, opacity = 1]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join('');
/** Shared by every die, so hangPieces() puts one copy on the page. */
export const DICE_DEFS = `<linearGradient id="die-ivory" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fffdf0'], [0.45, '#f3e2b9'], [1, '#c79f62']])}</linearGradient>
  <linearGradient id="die-top" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fffaea'], [1, '#ead3a2']])}</linearGradient>
  <linearGradient id="die-gilt" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#f3da94'], [0.5, '#b08d45'], [1, '#6e5122']])}</linearGradient>
  <linearGradient id="die-cream" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#fffaea'], [1, '#ecd9ae']])}</linearGradient>
  <linearGradient id="die-shade" x1=".3" y1=".3" x2="1" y2="1">${stops([[0.55, '#2b1c18', 0], [1, '#2b1c18', 0.24]])}</linearGradient>`;

const box = (fill, more = '', rx = 16) => `<rect x="4" y="4" width="92" height="92" rx="${rx}" fill="${fill}" ${more}/>`;
/** A pig's face. ink is its eyes, nostrils and outline. */
const pig = (skin, ink, muzzle, line = 4) => {
  const o = line ? `stroke="${ink}" stroke-width="${line}" stroke-linejoin="round"` : '';
  return `<path d="M23 40 20 16 43 26Z M77 40 80 16 57 26Z" fill="${skin}" ${o}/><circle cx="50" cy="53" r="31" fill="${skin}" ${o}/><ellipse cx="50" cy="63" rx="16" ry="11" fill="${muzzle}" ${o}/>
    <g fill="${ink}"><circle cx="37.500" cy="45" r="4.500"/><circle cx="62.500" cy="45" r="4.500"/><circle cx="44" cy="63" r="3.200"/><circle cx="56" cy="63" r="3.200"/></g>`;
};
const dots = (n, r, how) => PIPS[n].map(([x, y]) => how(x, y, r)).join('');
const dot = (fill, more = '') => (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const CYAN = '#25c8ff', PINK = '#ff4f9a';
const ring = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;

const STYLES = {
  pop: (n) => `<rect x="11" y="12" width="90" height="90" rx="12" fill="#111"/><g transform="translate(-2 -2) scale(.95)">${box('#fff', 'stroke="#111" stroke-width="7"', 13)}${n === 1 ? pig('#ff8fc0', '#111', '#ffd0e4', 5) : dots(n, 10.5, dot('#111'))}</g>`,
  // Turned ivory, with drilled dots
  pub: (n) => `<rect x="6" y="9" width="92" height="92" rx="20" fill="#0c0300" opacity=".5"/>${box('url(#die-ivory)', 'stroke="#3b2407" stroke-width="2.500"', 20)}<rect x="10" y="10" width="80" height="80" rx="18" fill="url(#die-top)"/>${
    n === 1 ? `<g transform="translate(0 1.500)" opacity=".7">${pig('#fff8e0', '#fff8e0', '#fff8e0', 3)}</g>${pig('#b5563f', '#2b0f05', '#d98a6c', 3)}` : dots(n, 9.5, (x, y, r) => dot('#fffbe8')(x + 0.8, y + 1.8, r) + dot('#2b0f05')(x, y, r) + dot('#7a4a28')(x + 2, y + 3, r * 0.5))}`,
  cards: (n) => `${box(PAPER, `stroke="${COURT_INK}" stroke-width="4"`, 9)}<path d="M94 34V88Q94 94 88 94H34Z" fill="${FINE}" opacity=".45"/>${n === 1 ? pig('#f2b5a7', COURT_INK, PAPER, 3.4) : dots(n, 9.5, dot(COURT_RED, `stroke="${COURT_INK}" stroke-width="2"`))}`,
  wall: (n) => `<rect x="7" y="9" width="90" height="90" rx="15" fill="#1c120a" opacity=".3"/>${box('url(#die-cream)', 'stroke="url(#die-gilt)" stroke-width="6"', 15)}${box('url(#die-shade)', '', 15)}${
    n === 1 ? pig('#d98f86', '#4a2422', '#f2c4b4', 2.6) : dots(n, 9.5, (x, y, r) => dot('#2f4a3a')(x, y, r) + `<path d="M${x - 5} ${y - 1}Q${x - 4} ${y - 6} ${x + 2} ${y - 6}" fill="none" stroke="#8fb39b" stroke-width="2.200" stroke-linecap="round"/>`)}`,
  neon: (n) => `${box('#080b0e', 'opacity=".85"')}${tube('M20 7H80Q93 7 93 20V80Q93 93 80 93H20Q7 93 7 80V20Q7 7 20 7Z', CYAN, 4.5)}${n === 1
    ? tube('M27 36 24 21 41 27M73 36 76 21 59 27', PINK, 4) + tube(ring(50, 53, 29), PINK, 4) + tube(ring(50, 62, 14, 9), PINK, 3.4) + [[39, 45], [61, 45]].map(([x, y]) => dot('#fff')(x, y, 4)).join('') : dots(n, 8.5, (x, y, r) => dot(CYAN, 'opacity=".28"')(x, y, r + 4) + dot('#eafcff')(x, y, r))}`,
  plain: (n) => `<rect x="4" y="9" width="92" height="90" rx="22" fill="#cfc3d4"/><rect x="4" y="3" width="92" height="90" rx="22" fill="#fff"/><rect x="4" y="3" width="92" height="90" rx="22" fill="none" stroke="#e4dbe8" stroke-width="2.500"/><g transform="translate(0 -2)">${n === 1 ? pig('#ff9dbd', '#2a1230', '#ffc9dc', 0) : dots(n, 9.5, dot('#2a1230'))}</g>`,
};
const face = (n) => (STYLES[look()] ?? STYLES.plain)(n);

/** One die. cls 'miss' is for one that doesn't count. */
export const die = (n, cls = '') => html`${unsafeHTML(`<svg class="die ${cls}" viewBox="0 0 102 102" role="img" aria-label="${n === 1 ? 'Pig' : n}">${face(n)}</svg>`)}`;
/** A pig and a 5, for the cover and the winner. */
export const twoDice = () => `<svg class="twodice" viewBox="6 8 188 128" aria-hidden="true"><g transform="translate(68 64) rotate(-11) scale(.86) translate(-50 -50)">${face(1)}</g><g transform="translate(142 88) rotate(13) scale(.66) translate(-50 -50)">${face(5)}</g></svg>`;
