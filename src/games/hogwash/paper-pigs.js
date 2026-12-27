// The pop art pigs: each one is cut from separate pieces of paper, stacked back to front inside a
// white cut edge. Same box and same poses as the plain pigs in pigs.js.
import { shadows } from '../../ui/paper.js';

const INK = '#111';
const COLOURS = {
  pink: { base: '#ff7db8', dark: '#ee2a86', light: '#ff9fcb' },
  peach: { base: '#ffa22e', dark: '#ee6405', light: '#ffbd63' },
};
const dots = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#halftone)"/>`;
const hoof = (x) => `<path d="M${x} 138h21v4a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z" fill="${INK}"/>`;
const tail = (d, c) => `<path class="tail" d="${d}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;

// Each entry is one piece of paper: [shape, printed detail that casts no shadow].
const standing = ({ base, dark, light }) => [
  [tail('M168 66q22-4 16-18t-14-2 14 10', dark)],
  [`<rect x="82" y="96" width="20" height="46" rx="8" fill="${dark}"/><rect x="146" y="96" width="20" height="46" rx="8" fill="${dark}"/>`],
  [`<rect x="38" y="30" width="138" height="88" rx="44" fill="${base}"/>`, dots(66, 82, 104, 34)],
  [`<rect x="64" y="92" width="21" height="58" rx="8" fill="${base}"/><rect x="128" y="92" width="21" height="58" rx="8" fill="${base}"/>`, hoof(64) + hoof(128)],
  [`<circle cx="54" cy="66" r="36" fill="${base}"/>`],
  [`<path d="M58 40q2-26 26-28 6 24-8 38z" fill="${dark}"/>`],
  [`<rect x="6" y="60" width="28" height="32" rx="12" fill="${light}"/>`, `<g fill="${INK}"><ellipse cx="15" cy="76" rx="3" ry="5"/><ellipse cx="25" cy="76" rx="3" ry="5"/></g>`],
];
const lying = ({ base, dark, light }, spot) => [
  [tail('M174 104q20-2 16-16t-14-2 12 10', dark)],
  [`<rect x="44" y="68" width="136" height="82" rx="41" fill="${base}"/>`, dots(70, 72, 100, 30)],
  ...(spot ? [[`<path d="M122 76q17-1 16 15t-16 16-16-15 16-16z" fill="${INK}"/>`]] : []),
  ...[170, 150, 128, 106].map((x) => [`<rect x="${x - 10}" y="116" width="20" height="30" rx="10" fill="${dark}"/>`, `<circle cx="${x}" cy="138" r="8" fill="${INK}"/>`]),
  [`<path d="M62 80q4-24 24-24 6 20-8 36z" fill="${dark}"/>`],
  [`<circle cx="54" cy="112" r="38" fill="${base}"/>`],
  [`<path d="M28 90q-14-20-2-34 20 6 22 26z" fill="${dark}"/>`],
  [`<rect x="32" y="109" width="40" height="28" rx="13" fill="${light}"/>`, `<g fill="${INK}"><ellipse cx="45" cy="123" rx="4" ry="5"/><ellipse cx="59" cy="123" rx="4" ry="5"/></g>`],
];
const EYE = `<circle cx="46" cy="56" r="7" fill="#fff"/><circle cx="45" cy="57" r="5" fill="${INK}"/>`;
const line = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
const SQUINT = line('M38 60q8-10 16 0');
const ASLEEP = line('M29 102q6 6 12 0M63 102q6 6 12 0');

// How each pose turns the pig. The shadow is turned back by the same amount, so it always falls the same way.
const POSES = {
  sideSpot: { spot: true, face: ASLEEP },
  sidePlain: { face: ASLEEP },
  feet: { up: true, face: EYE },
  back: { up: true, face: SQUINT, flip: true, turn: 'matrix(1 0 0 -1 0 180)' },
  nose: { up: true, face: EYE, angle: -42, turn: 'translate(14 -2) rotate(-42 100 80) scale(.92)' },
  cheek: { up: true, face: SQUINT, angle: -128, turn: 'translate(14 0) rotate(-128 100 80) scale(.88)' },
};

export function paperPig(pose, colour, attrs) {
  const { up, spot, face, flip, angle = 0, turn = '' } = POSES[pose];
  const pieces = up ? standing(COLOURS[colour]) : lying(COLOURS[colour], spot);
  const back = (-angle * Math.PI) / 180;
  const fall = (x, y) => [x * Math.cos(back) - y * Math.sin(back), (x * Math.sin(back) + y * Math.cos(back)) * (flip ? -1 : 1)];
  const flat = (svg, c) => svg.replace(/(fill|stroke)="(?!none)[^"]*"/g, `$1="${c}"`);
  const whole = pieces.map(([shape]) => shape).join('');
  // The whole outline, swollen: first in white for the cut edge, then in ink.
  const swollen = (c, width, tailWidth, more = '') => `<g stroke="${c}" stroke-width="${width}" stroke-linejoin="round" ${more}>${flat(whole, c).replace('stroke-width="8"', `stroke-width="${tailWidth}"`)}</g>`;
  const stack = pieces.map(([shape, print = ''], i) => (i ? shadows(...fall(3, 5), (a) => `<g ${a}>${flat(shape, '#1e0019')}</g>`, 0.5) : '') + shape + print).join('');
  return `<svg viewBox="-14 -30 228 200" ${attrs} style="display:block;overflow:visible" aria-hidden="true"><g transform="${turn}">
    ${shadows(...fall(6, 11), (a) => swollen('#1e0019', 26, 30, a), 0.4)}${swollen('#fff', 26, 30)}${swollen(INK, 11, 18)}${stack}${face}</g></svg>`;
}
