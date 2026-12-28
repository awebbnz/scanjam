// The pop art coins, tip jar and cup, cut from paper. Same boxes as the varnished ones in pieces.js.
import { cutPaper } from '../ui/paper.js';

const INK = '#111', GOLD = '#ffe500', EDGE = '#ff8a1f';
const small = { edge: 8, ink: 4, lift: [3, 5], layer: [1.5, 2.5] };
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const words = (x, y, size, text) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${size}" fill="${INK}">${text}</text>`;

export const paperCoin = (text) => cutPaper([[oval(31, 31, 26, 26, EDGE)], [oval(31, 31, 20.5, 20.5, GOLD), words(31, 39, String(text).length > 3 ? 18 : 23, text)]], small);

// One coin of a stack: its side, then its top.
const stacked = (x, y) => [`<path d="M${x} ${y - 7}v7a17 6 0 0 0 34 0v-7z" fill="${EDGE}"/>${oval(x + 17, y - 7, 17, 6, GOLD)}`,
  `<path d="M${x} ${y - 7}v7a17 6 0 0 0 34 0v-7a17 6 0 0 1-34 0z" fill="none" stroke="${INK}" stroke-width="1.6"/>`];
export const paperPile = () => cutPaper([[6, 58, 3], [50, 58, 4], [28, 64, 6]].flatMap(([x, y, count]) => Array.from({ length: count }, (_, i) => stacked(x + (i % 2) * 2, y - i * 7))), small);

export const paperJar = (tips) => cutPaper([
  [`<path d="M14 15h42v7c6 4 8 8 8 13v28c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z" fill="#d3f1ff"/>`,
    `${tips.map(([x, y], i) => oval(x, y, 9, 5.5, i % 2 ? GOLD : EDGE, `stroke="${INK}" stroke-width="1.6" transform="rotate(${((i * 47) % 50) - 25} ${x} ${y})"`)).join('')}<path d="M12 40v20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
  ['<path d="M10 25l50-2 1 16-50 2z" fill="#ff5fae"/>', words(35, 38, 16, 'TIPS')],
  ['<rect x="9" y="7" width="52" height="10" rx="3" fill="#f0242e"/>'],
], small);

export const paperCup = () => cutPaper([
  [`<path d="M28 24C6 20 8 56 38 58M92 24c22-4 20 32-10 34" fill="none" stroke="${EDGE}" stroke-width="9"/>`],
  [`<path d="M54 70h12v22H54z" fill="${EDGE}"/>`], ['<path d="M34 96h52v18H34z" fill="#f0242e"/>'], [`<path d="M42 86h36l5 12H37z" fill="${GOLD}"/>`],
  [`<path d="M25 10h70c0 38-9 62-29 66H54C34 72 25 48 25 10z" fill="${GOLD}"/>`, '<path d="M36 20c0 18 3 32 9 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'],
  ['<ellipse cx="60" cy="10" rx="36" ry="6" fill="#ff8a1f"/>'],
  ['<path transform="translate(46 26) scale(1.2)" fill="#f0242e" d="M3 19 2 7l6 5 4-8 4 8 6-5-1 12z"/>'],
], { edge: 14, ink: 6, lift: [5, 8], layer: [2, 4] });
