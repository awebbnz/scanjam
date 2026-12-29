// The name and its pig, in pop art: a jam-faced pig in a puddle of jam, on a page printed in QR squares.
// It comes as separate layers, all on one 390x480 sheet, so src/ui/sway.js can slide them past each other.
// The squares only look like a code. Nothing here can be scanned, so nobody mistakes it for a pub's.
import { burst, INK } from './comic.js';
import { comicPig } from './comic-pigs.js';

const JAM = '#8a2be2', DEEP = '#5a12a8'; // purple, because red jam on a face looks like a wound
const line = (d, wide, colour = INK) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, colour, more = '') => `<path d="${d}" fill="${colour}" ${more}/>`;
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---- the page ----
/** A code's corner square, five squares wide. */
const corner = (x, y) => `M${x} ${y}h5v5h-5zm1 1v3h3v-3zM${x + 1.75} ${y + 1.75}h1.5v1.5h-1.5z`;
/** Squares scattered over the page, thicker towards its edges, with a corner square in three corners. */
function squares() {
  const wide = 34, tall = 70, corners = [[3, 4], [26, 4], [3, 38]], random = seeded(77);
  let d = '';
  for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
    const chance = random(), often = Math.abs(y / tall - 0.29) * 1.25 + Math.abs(x / wide - 0.5) * 0.75 - 0.2;
    if (chance < often && !corners.some(([a, b]) => x >= a - 1 && x < a + 6 && y >= b - 1 && y < b + 6)) d += `M${x} ${y}h1.02v1.02h-1.02z`;
  }
  return `<svg viewBox="0 0 ${wide} ${tall}" aria-hidden="true">${fill(d + corners.map((at) => corner(...at)).join(''), '#ff8a00', 'fill-rule="evenodd"')}</svg>`;
}

// ---- the jam ----
const POOL = 'M40 262C36 246 62 244 82 246C100 232 140 236 170 234C210 228 250 234 286 236C300 226 330 234 332 246C358 246 366 262 346 270C352 284 330 292 312 286C304 300 270 300 262 292C248 296 244 304 242 316C238 332 220 330 220 314C220 302 212 296 196 298C176 300 160 294 150 294C138 304 112 306 102 294C82 298 60 292 66 278C52 276 42 272 40 262Z';
const drop = (x, y, rx, ry) => `<ellipse cx="${x + 3}" cy="${y + 4}" rx="${rx + 5}" ry="${ry + 5}" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="${rx + 4}" ry="${ry + 4}" fill="#fff"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${JAM}" stroke="${INK}" stroke-width="4"/>${line(`M${x - rx * 0.45} ${y - ry * 0.3}h${rx * 0.35}`, 3, '#fff')}`;
const pool = () => `<g stroke-linejoin="round">${fill(POOL, INK, `stroke="${INK}" stroke-width="14" transform="translate(7 9)"`)}${fill(POOL, '#fff', 'stroke="#fff" stroke-width="17"')}${fill(POOL, JAM, `stroke="${INK}" stroke-width="8"`)}${fill(POOL, JAM)}</g>`
  + line('M58 262Q66 254 86 255M98 253L104 252', 6, '#fff') + drop(30, 288, 12, 8) + drop(364, 288, 9, 6);

// ---- the pig ----
const CHIN = 'M20 96C26 103 36 102 42 96C46 90 52 86 58 90C64 94 62 102 56 104C54 108 52 108 51 114C50 121 43 121 43 113C42 109 39 109 38 113C37 128 28 127 28 116C27 110 20 110 17 104C15 99 17 95 20 96Z';
const NOSE = 'M20 84C18 78 24 75 28 78C33 75 38 79 35 84C32 88 23 88 20 84Z';
const pig = () => `<g transform="translate(194 190) scale(1.3) translate(-103 -95)"><g transform="translate(-14 -30)">${comicPig('feet', 'pink', 'width="228" height="200"')}</g>${
  fill(CHIN, JAM, `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`)}${line('M32 110V117M51 95Q55 93 57 97', 3, '#fff')}${fill(NOSE, JAM, `stroke="${INK}" stroke-width="2.5"`)}${line('M25 81h2', 2.5, '#fff')}</g>`;

// ---- the name ----
const SIZE = 74;
const DRIPS = 'M-200 -80H200V-42C188 -42 190 -30 182 -30C174 -30 176 -44 160 -44C142 -44 146 -22 137 -22C128 -22 131 -43 112 -43C94 -43 98 -33 90 -33C82 -33 84 -44 66 -44C46 -44 50 -20 41 -20C32 -20 35 -43 16 -43C-2 -43 2 -31 -6 -31C-14 -31 -10 -44 -30 -44C-48 -44 -44 -23 -53 -23C-62 -23 -58 -43 -78 -43C-96 -43 -92 -32 -100 -32C-108 -32 -104 -44 -122 -44C-140 -44 -136 -21 -145 -21C-154 -21 -150 -43 -200 -42Z';
/** Block letters like the other titles', with jam running down them. */
function title(name) {
  const text = (more) => `<text font-family="Bangers" font-size="${SIZE}" text-anchor="middle" letter-spacing="${SIZE * 0.035}" stroke-linejoin="round" ${more}>${name}</text>`;
  const back = (far, colour, wide) => text(`transform="translate(${(SIZE * 0.084 * far).toFixed(1)} ${(SIZE * 0.12 * far).toFixed(1)})" fill="${colour}" stroke="${colour}" stroke-width="${(SIZE * wide).toFixed(1)}"`);
  return `<clipPath id="jam-letters">${text('')}</clipPath><g transform="translate(192 408) rotate(-3)">${[0, 0.25, 0.5, 0.75, 1].map((far) => back(far, INK, 0.2)).join('')}${[0.25, 0.5, 0.75, 1].map((far) => back(far, DEEP, 0.1)).join('')}${back(0, INK, 0.1)}${text('fill="#fff"')}<g clip-path="url(#jam-letters)">${fill(DRIPS, JAM, `transform="scale(${(SIZE / 70).toFixed(3)})"`)}</g></g>`;
}

const sheet = (art) => `<svg viewBox="0 0 390 480" aria-hidden="true">${art}</svg>`;
let made = null;
/** Every layer, from back to front. */
export const comicLogo = (name) => (made ??= {
  squares: squares(),
  burst: sheet(burst(195, 180, 180, 158, 15, '#ffe500', '#ff8a00', { seed: 5, line: 7, inner: 0.78, drop: [8, 9] })),
  jam: sheet(pool()), pig: sheet(pig()), title: sheet(title(name)),
});
