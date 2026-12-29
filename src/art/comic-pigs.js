// The pop art pigs: flat colour, dots for shade and a line that swells. Same box and poses as the plain pigs in flat.js.
import { field, INK, inked } from './comic.js';

const COLOURS = {
  pink: { base: '#ff86c0', dark: '#f0247f', shade: '#d4127a', snout: '#ffb3d7' },
  peach: { base: '#ffa733', dark: '#f0640a', shade: '#d94a00', snout: '#ffd08a' },
};
const BODY = 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z';
const EAR = 'M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z';
const line = (d, wide = 3.5, colour = INK) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, colour, more = '') => `<path d="${d}" fill="${colour}" ${more}/>`;
const EYE = `${line('M44 53Q48 48 53 52')}<ellipse cx="46" cy="62" rx="6" ry="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="44" cy="63" r="3.200" fill="${INK}"/>`;
const MARKS = line('M23 68V74M29 67V73M27 81C34 83 39 81 42 77M83 108C80 100 80 94 82 88M139 108C143 100 144 94 143 88'); // nostrils, mouth and the tops of the legs
const SQUINT = line('M38 58L47 63 38 68', 4);

/** The standing pig's parts, for art that goes on top of it (comic-logo.js). It stands 23 lower than these are drawn. */
export const STANDING = { body: BODY, ear: `<path d="${EAR}"/>`, marks: MARKS, eye: EYE, earColour: COLOURS.pink.dark };

const standing = (c, face, shine) => [
  [line('M174 60C187 58 192 45 183 42C174 41 176 55 190 54', 5, c.dark), '', null],
  [fill(BODY, c.base), `${shine ? fill('M72 38C96 30 132 32 152 42C134 38 98 38 76 46Z', '#fff') : ''}${MARKS}${fill('M62 118H80V127H64ZM141 118H159L158 127H142Z', INK)}`],
  [fill(EAR, c.dark), face, null],
];
const lying = (c, spot) => [
  [line('M178 106C192 104 197 90 188 87C179 86 181 101 195 99', 5, c.dark), '', null],
  [fill('M62 74C78 64 116 62 146 68C172 74 184 92 182 112C180 134 164 150 138 150H58Z', c.base), `${fill('M96 71C118 68 142 71 158 82C140 76 118 75 98 78Z', '#fff')}${spot ? fill('M126 82q17-1 16 13t-16 14-16-13 16-14z', INK) : ''}`],
  ...[160, 141, 122, 104].map((x) => [`<rect x="${x - 7}" y="118" width="14" height="30" rx="7" fill="${c.dark}"/>`, fill(`M${x - 7} 139h14v2a7 7 0 0 1-14 0z`, INK), null]),
  [fill('M66 82C66 66 76 58 87 58C92 70 88 84 78 94ZM30 90C18 82 14 70 21 58C34 61 44 70 46 80Z', c.dark), '', null],
  [`<circle cx="54" cy="112" r="37" fill="${c.base}"/>`, `${fill('M27 100A30 30 0 0 1 48 82A40 40 0 0 0 32 102Z', '#fff')}${line('M30 101q6 6 12 0M67 101q6 6 12 0', 4)}`],
  [`<rect x="33" y="108" width="42" height="28" rx="14" fill="${c.snout}"/>`, line('M47 118V126M61 118V126', 4.5), null],
];

// Each pose, how it's turned to rest on the table at 150, and how to turn its dots back, so the shade is always at the bottom.
const POSES = {
  sideSpot: [(c) => lying(c, true)], sidePlain: [(c) => lying(c, false)],
  feet: [(c) => standing(c, EYE, true), 'translate(0 23)', 'translate(0 -23)'],
  back: [(c) => standing(c, SQUINT), 'matrix(1 0 0 -1 0 167)', 'matrix(1 0 0 -1 0 167)'],
  nose: [(c) => standing(c, EYE, true), 'translate(10 20) rotate(-42 100 80) scale(.92)', 'scale(1.087) rotate(42 100 80) translate(-10 -20)'],
  cheek: [(c) => standing(c, SQUINT), 'translate(12 -3) rotate(-128 100 80) scale(.88)', 'scale(1.136) rotate(128 100 80) translate(-12 3)'],
};
/** The dots, shared by every pig, so hangPieces() puts one copy on the page. */
export const PIG_DEFS = Object.entries(COLOURS).map(([name, { shade }]) => field(`comic-${name}`, [-20, -10, 240, 170], 6.2, shade, (u, v) => (v - 0.6) * 1.9 + (u - 0.5) * 0.7)
  + Object.entries(POSES).map(([pose, [, , back = '']]) => `<pattern id="comic-${name}-${pose}" href="#comic-${name}" patternTransform="${back}"/>`).join('')).join('');

export const comicPig = (pose, colour, attrs) => {
  const [pieces, turn] = POSES[pose];
  return `<svg viewBox="-14 -30 228 200" ${attrs} style="display:block;overflow:visible" aria-hidden="true">${inked(pieces(COLOURS[colour]), { edge: 21, line: 4, drop: [6, 7], turn, shade: `comic-${colour}-${pose}` })}</svg>`;
};
