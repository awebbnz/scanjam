// The pop art coins, tip jar, cups, players and game covers. Same boxes as the varnished ones in pieces.js.
import { arrows } from './arrows.js';
import { INK, inked, RED, YELLOW } from './comic.js';
import { comicPig } from './comic-pigs.js';
import { twoDice } from './dice.js';
import { iceCover } from './ice.js';
import { raceCover } from './racers.js';

const EDGE = '#ff9a00';
const small = { edge: 9, line: 2, drop: [2.5, 3.5] };
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, colour, wide) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const words = (x, y, size, text) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${size}" fill="${INK}">${text}</text>`;

// ---- coins ----
/** A coin with a glint and a warm edge. */
const money = (x, y, r) => `<circle cx="${x + r * 0.15}" cy="${y + r * 0.22}" r="${r * 1.17}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${YELLOW}" stroke="${INK}" stroke-width="${r * 0.3}"/>
  <path d="M${x - r * 0.48} ${y - r * 0.25}A${r * 0.58} ${r * 0.58} 0 0 1 ${x + r * 0.1} ${y - r * 0.6}" fill="none" stroke="#fff" stroke-width="${r * 0.22}" stroke-linecap="round"/><path d="M${x - r * 0.2} ${y + r * 0.56}A${r * 0.6} ${r * 0.6} 0 0 0 ${x + r * 0.56} ${y - r * 0.12}" fill="none" stroke="${EDGE}" stroke-width="${r * 0.26}" stroke-linecap="round"/>`;
export const comicMoney = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 4.5}" fill="#fff"/>${money(x, y, r)}`;
/** The lines behind a coin that has just shot out from under a cup. */
export const coinLines = (x, y, r) => line(`M${x - 6} ${y - r - 9}V${y - r - 15}M${x + 1} ${y - r - 9}V${y - r - 18}M${x + 8} ${y - r - 9}V${y - r - 14}`, INK, 2.6);
export const comicCoin = (text) => inked([[oval(31, 31, 25, 25, EDGE), '', null], [oval(31, 31, 20.5, 20.5, YELLOW), `${line('M17 27A15 15 0 0 1 27 16.500', '#fff', 3.5)}${words(31, 39, String(text).length > 3 ? 18 : 23, text)}`, null]], small);
const stacked = (x, y) => [`${path(`M${x} ${y - 7}v7a17 6 0 0 0 34 0v-7z`, EDGE)}${oval(x + 17, y - 7, 17, 6, YELLOW)}`, line(`M${x} ${y - 7}a17 6 0 0 0 34 0`, INK, 1.6), null];
export const comicPile = () => inked([[6, 58, 3], [50, 58, 4], [28, 64, 6]].flatMap(([x, y, count]) => Array.from({ length: count }, (_, i) => stacked(x + (i % 2) * 2, y - i * 7))), { ...small, line: 1.6 });

export const comicJar = (tips) => inked([
  [path('M14 15h42v7c6 4 8 8 8 13v28c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z', '#bfeeff'),
    `${tips.map(([x, y], i) => oval(x, y, 9, 5.5, i % 2 ? YELLOW : EDGE, `stroke="${INK}" stroke-width="1.600" transform="rotate(${((i * 47) % 50) - 25} ${x} ${y})"`)).join('')}${line('M12 42v18', '#fff', 4)}`, null],
  [path('M10 25l50-2 1 16-50 2z', '#ff4fa3'), words(35, 38, 16, 'TIPS'), null],
  [`<rect x="9" y="7" width="52" height="10" rx="3" fill="${RED}"/>`],
], small);

export const comicTrophy = () => inked([
  [line('M28 24C6 20 8 56 38 58M92 24c22-4 20 32-10 34', EDGE, 9), '', null],
  [path('M54 70h12v22H54z', EDGE), '', null], [path('M34 96h52v18H34z', RED)], [path('M42 86h36l5 12H37z', YELLOW), '', null],
  [path('M25 10h70c0 38-9 62-29 66H54C34 72 25 48 25 10z', YELLOW), line('M36 22c0 16 3 28 9 36', '#fff', 5), 'comic-amber'],
  [oval(60, 10, 36, 6, EDGE), '', null],
  [path('M3 19 2 7l6 5 4-8 4 8 6-5-1 12z', RED, 'transform="translate(46 26) scale(1.200)"'), '', null],
], { edge: 17, line: 3, drop: [5, 6] });

// ---- players ----
/** An upturned cup in a player's colour. face is drawn in a 24 by 24 box. */
export const comicHider = (hex, face) => inked([
  [path('M31 22Q32 16 38 16H62Q68 16 69 22L77 76H23Z', hex), `${line('M38 27L33.500 58', '#fff', 5)}<svg x="35" y="30" width="32" height="32" viewBox="0 0 24 24" fill="${INK}" color="${INK}">${face}</svg>`],
  ['<rect x="18" y="74" width="64" height="12" rx="6" fill="#ffe500"/>', line('M27 78.500H40', '#fff', 2.5), null],
], { edge: 15, line: 3, drop: [4, 5] });
/** A player's disc, like a badge. face is what's on it, drawn in a 60 by 60 box. */
export const comicPiece = (hex, face) => `<svg class="piece" viewBox="0 0 60 60" aria-hidden="true"><circle cx="33" cy="34" r="24" fill="${INK}"/><circle cx="30" cy="30" r="25" fill="#fff"/><circle cx="30" cy="30" r="21" fill="${hex}"/><circle cx="30" cy="30" r="21" fill="url(#comic-disc)"/>
  ${line('M14.500 27A16.500 16.500 0 0 1 28 14', '#fff', 3.5)}<circle cx="30" cy="30" r="21" fill="none" stroke="${INK}" stroke-width="3.500"/>${face}</svg>`;

// ---- covers for the game list ----
const wide = { edge: 21, line: 4, drop: [6, 7] };
const cover = (art) => `<svg viewBox="0 0 200 140" aria-hidden="true">${art}</svg>`;
const bubbles = `<g fill="#fff" stroke="${INK}" stroke-width="3.500"><path d="M34 22C28 12 40 6 44 14C48 24 40 28 34 22Z"/><path d="M162 12C158 2 172-2 174 8C174 17 166 18 162 12Z"/><circle cx="24" cy="44" r="5"/><circle cx="180" cy="32" r="5"/></g>`;
const flying = [[178, 52], [30, 40]].map(([x, y]) => { const s = x > 100 ? -1 : 1; return line(`M${x + 26 * s} ${y + 26}L${x + 10 * s} ${y + 11}M${x + 14 * s} ${y + 32}L${x + 3 * s} ${y + 17}`, INK, 3) + money(x, y, 13); }).join('');
const COVERS = {
  hogwash: () => comicPig('feet', 'pink', ''),
  'hot-to-trot': () => raceCover(),
  'liars-dice': twoDice,
  'higher-lower': arrows,
  'pigs-on-ice': () => iceCover('pop'),
  'one-more-round': () => cover(inked([
    [path('M58 30H142L131 130H69Z', '#bfeeff'), '', null],
    [path('M61 48H139L130 126H70Z', '#ffb400'), path('M72 62L77 114H85L81 62Z', '#fff'), 'comic-amber'],
    [path('M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z', '#fff'), line('M66 36C72 30 78 34 78 38M98 30C104 24 112 28 112 34M124 38C130 32 138 36 136 40', INK, 3.5), null],
  ], wide) + bubbles),
  spoof: () => cover(inked([
    [path('M75 10Q76 2 84 2H116Q124 2 125 10L135 84H65Z', RED), path('M82 12L76 66H85L90 12Z', '#fff'), 'comic-red'],
    [path('M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z', YELLOW), '', 'comic-amber'],
  ], { ...wide, turn: 'translate(-12 14)' }) + flying + [[139, 92], [162, 108], [132, 118]].map(([x, y]) => money(x, y, 13)).join('')),
};
/** The picture bursting out of its panel. A game without one shows its own art. */
export const comicCover = (game) => `<i class="scene" style="background-image:var(--panel-${game})"></i>${COVERS[game]()}`;
