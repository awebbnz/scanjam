// The neon style's own drawings: everything is bent glass tube. The glow is wide, faint strokes and not a blur, so it costs a phone
// nothing to keep. The wall behind is src/art/neon/scene.js, or its saved pictures.
import { DOWN, UP } from './arrow-shape.js';
import { PAIR } from './dice-shape.js';

const PINK = '#ff4f9a', ORANGE = '#ff9a3d', AMBER = '#ffc23d', CYAN = '#35d6ff', GREEN = '#3dffb0', RED = '#ff4242', CREAM = '#ffe3c4', VIOLET = '#a98bff', LIME = '#c8f53a';
const HALO = [[5.4, 0.045], [4.1, 0.06], [3, 0.09], [2.1, 0.16], [1.5, 0.3]]; // how much wider than the tube, and how faint

const stroke = (d, wide, colour, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${+wide.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** One tube: a shadow on the wall, a soft glow, the coloured gas and a white-hot middle. `turn` is an SVG transform for the tube, but not for its shadow. */
export function tube(d, colour, width = 5, turn = '') {
  const turned = (art) => (turn ? `<g transform="${turn}">${art}</g>` : art);
  return `<g transform="translate(${width * 0.5} ${width * 1.1})">${turned(stroke(d, width, '#000', 'opacity=".55"'))}</g>${turned(HALO.map(([k, o]) => stroke(d, width * k, colour, `opacity="${o}"`)).join('') + stroke(d, width, colour) + stroke(d, width * 0.38, '#fff', 'opacity=".92"'))}`;
}
const ring = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
const all = (list, width, turn) => list.map(([d, colour, w = width]) => tube(d, colour, w, turn)).join('');

// ---- pigs, in the same box and poses as the plain ones ----
const BODY = 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z';
const EAR = 'M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z', TAIL = 'M174 60C187 58 192 45 183 42C174 41 176 55 190 54', SNOUT = 'M24 67v6M30 66v6';
const COATS = { pink: [PINK, ORANGE], peach: [ORANGE, PINK] };
const standing = (eye) => (coat, ear) => [[BODY + TAIL, coat], [EAR, ear, 4], [eye + SNOUT, '#ffd76a', 4]];
// On its side: the body starts and ends at the head, so no tube crosses another.
const lying = (coat, ear) => [
  ['M64 71C80 64 116 62 146 68C172 74 184 92 182 112C180 134 164 150 138 150H66M178 104C192 102 197 90 188 87C179 86 181 101 195 99', coat],
  [ring(54, 112, 37), coat], ['M70 72C68 62 78 56 88 58C92 70 90 80 84 86M31 80C19 78 14 68 21 58C32 60 41 66 44 74', ear, 4],
  ['M160 122V140M141 122V140M122 122V140M104 122V140', ear, 5], [`${ring(54, 122, 19, 13)}M48 119v6M60 119v6M32 101q5 5 10 0M66 101q5 5 10 0`, '#ffd76a', 3.6],
];
const OPEN = 'M45 59v4', SQUINT = 'M39 57l8 5-8 5';
const POSES = {
  sideSpot: [lying], sidePlain: [lying], feet: [standing(OPEN), 'translate(0 21)'], back: [standing(SQUINT), 'matrix(1 0 0 -1 0 169)'],
  nose: [standing(OPEN), 'translate(10 20) rotate(-42 100 80) scale(.92)'], cheek: [standing(SQUINT), 'translate(12 -3) rotate(-128 100 80) scale(.88)'],
};
/** A dark spot can't show on a dark wall, so the spot is a disc of red light. */
const SPOT = `${HALO.map(([k, o]) => `<circle cx="146" cy="92" r="${10 + k * 3}" fill="${RED}" opacity="${o}"/>`).join('')}<circle cx="146" cy="92" r="12" fill="${RED}"/><circle cx="146" cy="92" r="8.500" fill="#ffc9b8"/>`;
export const tubePig = (pose, colour, attrs) => {
  const [parts, turn] = POSES[pose];
  return `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true">${all(parts(...COATS[colour]), 5, turn)}${pose === 'sideSpot' ? SPOT : ''}</svg>`;
};

// ---- each game's sign, for the list and its winner ----
const RIM = 'M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z';
const SIGNS = {
  hogwash: () => all(standing('M45 60v3')(PINK, ORANGE)),
  'one-more-round': () => all([['M58 48L69 130H131L142 48', CYAN], ['M80 66L83 112M100 66V112M120 66L117 112', '#ffa52e'], ['M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z', '#fff1d0']]),
  spoof: () => all([['M75 10Q76 2 84 2H116Q124 2 125 10L135 78M75 10L65 78', GREEN], [RIM, GREEN]], 5, 'translate(-14 20)') + [[139, 94], [160, 110], [132, 121]].map(([x, y]) => tube(ring(x, y, 11), AMBER, 4)).join(''),
  // The pig from Hogwash's sign, facing the other way with a racing cloth and a number
  'hot-to-trot': () => all(standing('M45 60v3')(ORANGE, PINK), 5, 'translate(200 0) scale(-1 1)') + all([['M70 32C90 27 108 27 124 31C129 50 129 70 126 88C108 92 88 92 71 88C67 70 67 50 70 32Z', AMBER, 4], ['M89 51L99 43V76M89 76H109', '#fff1d0', 4]]),
  'liars-dice': () => { const [a, b] = PAIR; return all([[a.body, VIOLET], [a.ears, PINK, 4], [a.head, PINK, 4], [a.muzzle, PINK, 3.4], ...a.eyes.map((d) => [d, '#fff1d0', 2.6]), [b.body, CYAN], ...b.pips.map((d) => [d, '#fff1d0', 2.6])]); },
  'higher-lower': () => all([[UP.body, LIME], [UP.ears, PINK, 4], [UP.head, PINK, 4], [UP.muzzle, PINK, 3.2], ...UP.eyes.map((d) => [d, '#fff1d0', 2.6]), [DOWN.body, RED]]),
};
export const sign = (game) => (SIGNS[game] ? `<svg viewBox="0 0 200 140" style="overflow:visible" aria-hidden="true">${SIGNS[game]()}</svg>` : null);

// ---- pieces ----
/** A player: a ring of tube in their colour round their icon. face is drawn in a 24 by 24 box. */
export const lamp = (hex, face) => `<svg class="piece" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="27.500" r="25" fill="#000" opacity=".5"/><circle cx="26" cy="26" r="24.500" fill="#2d353b" stroke="#000"/><circle cx="26" cy="26" r="21" fill="#080b0e"/>${
  [[11, 0.1], [8, 0.16], [5.6, 0.32]].map(([w, o]) => `<circle cx="26" cy="26" r="18" fill="none" stroke="${hex}" stroke-width="${w}" opacity="${o}"/>`).join('')}<circle cx="26" cy="26" r="18" fill="none" stroke="${hex}" stroke-width="3.600"/><circle cx="26" cy="26" r="18" fill="none" stroke="#fff" stroke-width="1.300"/>
  <svg x="15" y="15" width="22" height="22" viewBox="0 0 24 24" fill="${hex}" color="${hex}">${face.replace('#fff', '#080b0e')}</svg></svg>`;
/** An upturned cup in the 100 by 100 box cups.js uses. */
export const tubeCup = (hex, face) => `<path d="M31 22Q32 16 38 16H62Q68 16 69 22L77 74H23Z" fill="#080b0e" opacity=".8"/>${all([['M24 72L31 22Q32 16 38 16H62Q68 16 69 22L76 72', hex], ['M24 74H76Q82 74 82 80T76 86H24Q18 86 18 80T24 74Z', hex]], 3.4)}<svg x="36" y="32" width="28" height="28" viewBox="0 0 24 24" fill="${hex}" color="${hex}">${face.replace('#fff', '#080b0e')}</svg>`;
export const tubeMoney = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${AMBER}" opacity=".2"/>${tube(ring(x, y, r - 1.5), AMBER, 3.2)}`;
export const tubeCoin = (text) => `<circle cx="31" cy="31" r="27" fill="#120c02"/><circle cx="31" cy="31" r="24" fill="${AMBER}" opacity=".14"/>${tube(ring(31, 31, 25), AMBER, 3)}<text x="31" y="38" text-anchor="middle" font-size="${String(text).length > 3 ? 16 : String(text).length > 2 ? 19 : 23}" fill="#ffe9b0" style="font-family:var(--display)">${text}</text>`;
export const tubePile = () => [[20, 62, 3], [66, 62, 2], [44, 64, 5]].map(([x, y, n]) => `<path d="M${x - 17} ${y}v${-8 * (n - 1)}h34v${8 * (n - 1)}z" fill="#080b0e"/>${Array.from({ length: n }, (_, i) => tube(ring(x, y - i * 8, 16, 5), AMBER, 2.3)).join('')}`).join('');
export const tubeJar = (tips) => tips.map(([x, y], i) => tube(ring(x * 0.86 + 5, y - 2, 6.5, 4), i % 2 ? AMBER : ORANGE, 1.7)).join('') + all([['M16 18v5C10 27 8 30 8 35v26c0 6 3 9 8 9h38c5 0 8-3 8-9V35c0-5-2-8-8-12v-5', '#a9ecff'], ['M13 13H57', '#a9ecff']], 2.8);
export const tubeTrophy = () => all([['M28 12H92C92 46 84 68 66 74V92H54V74C36 68 28 46 28 12Z', AMBER], ['M27 24C6 22 8 52 34 56M93 24C114 22 112 52 86 56', AMBER], ['M36 104H84', AMBER, 6], ['M48 48L45 30L54 38L60 27L66 38L75 30L72 48Z', PINK, 3]], 4);

// ---- card pictures, in a 100 by 80 box: red tube for warnings, green for good news, and a second colour ----
const PICTURES = {
  sing: [RED, 'M42 40 18 63 25 70 48 47' + ring(55, 31, 15), 'M50 25l13 13M58 20l8 9M78 53V28l12-4v22' + ring(74, 53, 4) + ring(86, 47, 4)],
  spill: [RED, 'M16 27 56 20 63 50 21 52Z', 'M62 24q12 6 9 20M78 40v3' + ring(66, 68, 26, 6)],
  feet: [RED, 'M12 57V20H27V42L45 50V57ZM52 57V20H67V42L85 50V57Z', 'M4 65H96M15 65V78M85 65V78'],
  dog: [RED, 'M46 11C54 10 60 18 60 27S52 44 42 44C36 44 32 41 28 36C22 36 18 33 18 29S23 25 27 23C30 15 35 11 42 11M36 46C31 53 32 60 32 66H76C76 54 73 46 63 41M76 62c8 0 12-6 11-14', 'M48 11c8-4 17 1 17 9s-4 13-8 11-6-12-9-20M38 22v1M4 73H96'],
  dart: [RED, 'M24 34V46M24 46l-7 8v12l7-5 7 5V54zM51 42V52M51 52l-7 8v12l7-5 7 5V60zM78 32V44M78 44l-7 8v12l7-5 7 5V52z', 'M5 12H95M20 4l5 8M46 4l5 8M72 4l5 8M24 16V28M51 16V36M78 16V26'],
  quiz: [GREEN, `${ring(50, 30, 24)}M35 52 27 75 38 71 45 78M65 52 73 75 62 71 55 78`, 'M42 25a8 8 0 1 1 11 7c-3 1.500-3 3-3 5M50 44v.5'],
  raffle: [GREEN, 'M69 21c10 12 5 34-12 44S16 73 13 58s8-28 24-36 25-9 32-1z', 'M71 19 79 12a4.500 4.500 0 1 1 5-5a4.500 4.500 0 1 1 1 9L76 24' + ring(36, 52, 12, 9)],
  tenner: [GREEN, 'M8 20c14-6 28 6 42 0s28-6 42 0v40c-14-6-28 6-42 0s-28-6-42 0z', `M43 32v16M56 32a5.500 8 0 1 0 .1 0M20 34v12M80 34v12`],
  crisps: [GREEN, 'M28 7H72L69 19c5 14 5 32 0 44l3 11H28l3-11c-5-12-5-30 0-44z', `${ring(50, 41, 15, 11)}M43 39c4 4 10 4 14 1`],
  board: [GREEN, ring(46, 42, 32) + ring(46, 42, 7), `M46 14V29M46 55V70M18 42H33M59 42H72M50 38 70 20M70 20l4-12 5 6 10-1-6 9z`],
};
export const tubePicture = (name) => { const [main, d, more] = PICTURES[name]; return `<svg viewBox="0 0 100 80" style="overflow:visible" aria-hidden="true">${tube(d, main, 3.2)}${tube(more, main === RED ? CREAM : AMBER, 2.8)}</svg>`; };
