// The name and its pig, in pop art: a pig on a page printed in QR squares.
// It comes as separate layers, all on one 390x480 sheet, so src/ui/sway.js can slide them past each other.
// Tap the pig and jam runs down over it into a puddle. The parts that move have class names, and src/pop.css pours them.
// The squares only look like a code. Nothing here can be scanned, so nobody mistakes it for a pub's.
import { burst, INK } from './comic.js';
import { comicPig, STANDING } from './comic-pigs.js';

const JAM = '#8a2be2', DEEP = '#5a12a8'; // purple, because red jam on a pig looks like a wound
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
const drop = (x, y, rx, ry) => `<g class="jam-drop" style="transform-origin:${x}px ${y}px"><ellipse cx="${x + 3}" cy="${y + 4}" rx="${rx + 5}" ry="${ry + 5}" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="${rx + 4}" ry="${ry + 4}" fill="#fff"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${JAM}" stroke="${INK}" stroke-width="4"/>${line(`M${x - rx * 0.45} ${y - ry * 0.3}h${rx * 0.35}`, 3, '#fff')}</g>`;
const puddle = () => `<g class="jam-puddle"><g transform="translate(195 262) scale(1.07 1.2) translate(-200 -264)" stroke-linejoin="round">${fill(POOL, INK, `stroke="${INK}" stroke-width="14" transform="translate(7 9)"`)}${fill(POOL, '#fff', 'stroke="#fff" stroke-width="17"')}${fill(POOL, JAM, `stroke="${INK}" stroke-width="8"`)}${fill(POOL, JAM)}${line('M58 262Q66 254 86 255M98 253L104 252', 6, '#fff')}</g></g>`
  + drop(24, 300, 13, 9) + drop(372, 298, 10, 7) + drop(74, 326, 9, 6) + drop(322, 326, 12, 7);

// ---- the pig ----
/** A sheet of jam whose lower edge hangs in drips: [where, how far down, how wide]. */
const pour = (edge, drips) => `M-30 -170V${edge}${drips.map(([x, down, wide]) => `H${x - wide}C${x - wide * 0.5} ${edge} ${x - wide * 0.6} ${edge + down} ${x} ${edge + down}C${x + wide * 0.6} ${edge + down} ${x + wide * 0.5} ${edge} ${x + wide} ${edge}`).join('')}H230V-170Z`;
// Two sheets run down at different speeds, so the edge keeps changing. They stop short of the hooves, so some pink still shows.
const RUNS = [['slow', pour(99, [[30, 16, 9], [68, 13, 6], [100, 26, 10], [128, 30, 11], [152, 17, 6]])], ['quick', pour(97, [[48, 22, 9], [78, 24, 5], [114, 24, 9], [144, 10, 4], [168, 14, 6]])]];
const THICK = pour(50, [[62, 16, 6], [84, 34, 8], [104, 14, 6], [124, 26, 8], [146, 40, 8], [164, 18, 6]]); // where it lies thickest
const DOLLOP = 'M70 36C62 26 74 17 84 21C86 9 104 5 112 13C122 5 138 10 137 21C150 18 160 30 150 37C140 44 82 44 70 36Z';
const BELLY = [[91, 107, 24, 6], [108, 110, 15, 5], [127, 109, 30, 6.5]]; // drips off the belly: where, from, how long, how wide
const pig = () => {
  const { body, ear, marks, eye, earColour } = STANDING;
  const runs = (paint) => RUNS.map(([name, d]) => `<path class="jam-run ${name}" d="${d}" ${paint}/>`).join('');
  const coat = (clip) => `<g clip-path="url(#${clip})">${runs(`fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"`)}${runs(`fill="${JAM}"`)}`;
  const hang = ([x, y, long, wide]) => `M${x - wide * 1.7} ${y}C${x - wide} ${y + 3} ${x - wide} ${y + long * 0.5} ${x - wide} ${y + long - wide}A${wide} ${wide} 0 0 0 ${x + wide} ${y + long - wide}C${x + wide} ${y + long * 0.5} ${x + wide} ${y + 3} ${x + wide * 1.7} ${y}Z`;
  return `<clipPath id="jam-body"><path d="${body}"/></clipPath><clipPath id="jam-ear">${ear}</clipPath>
    <g transform="translate(194 190) scale(1.3) translate(-103 -95)"><g transform="translate(-14 -30)">${comicPig('feet', 'pink', 'width="228" height="200"')}</g><g transform="translate(0 23)">
    ${BELLY.map((at) => `<g class="jam-hang" style="transform-origin:0 ${at[1]}px">${fill(hang(at), JAM, `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`)}${line(`M${at[0] - at[3] * 0.3} ${at[1] + at[2] * 0.55}v${(at[2] * 0.18).toFixed(1)}`, 2.2, '#fff')}</g>`).join('')}
    <g class="jam-dollop">${fill(DOLLOP, INK, `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`)}</g>
    ${coat('jam-body')}<path class="jam-run thick" d="${THICK}" fill="none" stroke="${DEEP}" stroke-width="7" stroke-linejoin="round"/><path class="jam-run thick" d="${THICK}" fill="${JAM}"/></g><g class="jam-dollop">${fill(DOLLOP, JAM)}${line('M82 29Q86 26 91 27M100 21L105 19', 4, '#fff')}</g><g clip-path="url(#jam-body)"><g class="jam-shine">${line('M84 66v9M146 72v9M100 104v8', 3.5, '#fff')}</g></g>${marks}
    <g stroke="${INK}" stroke-width="5.6" stroke-linejoin="round" fill="${INK}">${ear}</g><g fill="${earColour}">${ear}</g>${coat('jam-ear')}<g class="jam-shine">${line('M60 30Q61 25 64 24', 3, '#fff')}</g></g>${eye}</g></g>`;
};

// ---- the name ----
const SIZE = 74;
const DRIPS = 'M-200 -160H200V-42C188 -42 190 -30 182 -30C174 -30 176 -44 160 -44C142 -44 146 -22 137 -22C128 -22 131 -43 112 -43C94 -43 98 -33 90 -33C82 -33 84 -44 66 -44C46 -44 50 -20 41 -20C32 -20 35 -43 16 -43C-2 -43 2 -31 -6 -31C-14 -31 -10 -44 -30 -44C-48 -44 -44 -23 -53 -23C-62 -23 -58 -43 -78 -43C-96 -43 -92 -32 -100 -32C-108 -32 -104 -44 -122 -44C-140 -44 -136 -21 -145 -21C-154 -21 -150 -43 -200 -42Z';
/** Taps on the pig before the name is full to the bottom. */
export const FULL_JAM = 6;
/** Block letters like the other titles', with jam running down them. It runs further down with each tap. */
function title(name) {
  const text = (more) => `<text font-family="Bangers" font-size="${SIZE}" text-anchor="middle" letter-spacing="${SIZE * 0.035}" stroke-linejoin="round" ${more}>${name}</text>`;
  const back = (far, colour, wide) => text(`transform="translate(${(SIZE * 0.084 * far).toFixed(1)} ${(SIZE * 0.12 * far).toFixed(1)})" fill="${colour}" stroke="${colour}" stroke-width="${(SIZE * wide).toFixed(1)}"`);
  return `<clipPath id="jam-letters">${text('')}</clipPath><g transform="translate(192 408) rotate(-3)">${[0, 0.25, 0.5, 0.75, 1].map((far) => back(far, INK, 0.2)).join('')}${[0.25, 0.5, 0.75, 1].map((far) => back(far, DEEP, 0.1)).join('')}${back(0, INK, 0.1)}${text('fill="#fff"')}<g clip-path="url(#jam-letters)"><g class="jam-fill">${fill(DRIPS, DEEP, `transform="scale(${(SIZE / 70).toFixed(3)}) translate(0 3)"`)}${fill(DRIPS, JAM, `transform="scale(${(SIZE / 70).toFixed(3)})"`)}</g></g>${text('class="jam-rim" fill="none" stroke="#fff" stroke-width="3"')}</g>`;
}

const sheet = (art) => `<svg viewBox="0 0 390 480" aria-hidden="true">${art}</svg>`;
let made = null;
/** Every layer, from back to front. */
export const comicLogo = (name) => (made ??= {
  squares: squares(),
  burst: sheet(burst(195, 180, 180, 158, 15, '#ffe500', '#ff8a00', { seed: 5, line: 7, inner: 0.78, drop: [8, 9] })),
  jam: sheet(puddle()), pig: sheet(pig()), title: sheet(title(name)),
});
