// The deck of cards pigs: woodcuts in a court coat, with a crown. Same box and same poses as the plain
// pigs in pigs.js. The pink pig wears red and gold, and the peach pig blue and gold. The coat is the
// same in every pose, and the black spot always sits clear of it, because the spot decides the score.
import { BLUE, crown, GILT, GOLD, INK, outline, RED, SHADE } from './court.js';

const COLOURS = { pink: { skin: '#fbd9cf', coat: RED, trim: BLUE }, peach: { skin: '#fbdcae', coat: BLUE, trim: RED } };
const o = outline(3.2), thin = outline(2.6);
const BODY = 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z';
const COAT = 'M92 28C88 60 90 90 94 110C112 112 126 110 139 108C146 84 146 50 138 28C122 25 106 26 92 28Z';

const standing = ({ skin, coat }, face, off) => `<path d="M174 60C187 58 192 45 183 42C174 41 176 55 190 54" fill="none" ${o}/>
  <path d="M93 104 96 124H110L111 108ZM121 108 122 124H134L137 104Z" fill="${skin}" ${o}/><path d="M93 104 96 124H110L111 108ZM121 108 122 124H134L137 104Z" fill="${SHADE}"/>
  <path d="${BODY}" fill="${skin}" ${o}/><path d="${COAT}" fill="${coat}" ${o}/><path d="${COAT}" fill="${GILT}"/>
  <path d="M89 27V110M97 26V111M134 27C142 52 142 82 134 109" fill="none" stroke="${GOLD}" stroke-width="3.4"/>
  <path d="M61 101 64 127H80L83 108C75 106 67 104 61 101ZM150 105 158 127 160 101Z" fill="${SHADE}"/><path d="M63 119 64 128H80L81 119ZM141 119 142 128H158L159 119Z" fill="${INK}" ${o}/>
  ${off ? '' : crown(57, -1, 0.74)}<path d="M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z" fill="${GOLD}" ${o}/>
  <path d="M23 68V74M29 67V73M27 81C34 83 39 81 42 77" fill="none" ${thin}/>${face}`;
const EYE = `<circle cx="45" cy="60" r="6" fill="#fff" ${outline(2)}/><circle cx="43.500" cy="60.500" r="3.200" fill="${INK}"/>`;
const SQUINT = `<path d="M38 63q7-9 14 0" fill="none" ${o}/>`;

const FLANK = 'M62 74C78 64 116 62 146 68C172 74 184 92 182 112C180 134 164 150 138 150H58Z';
const lying = ({ skin, coat }, spot) => `<path d="M180 104C193 102 198 89 189 86C180 85 182 99 196 98" fill="none" ${o}/>
  <path d="${FLANK}" fill="${skin}" ${o}/><path d="M150 69.500C174 77 184 94 182 112C181 124 176 134 168 141C160 118 157 92 150 69.500Z" fill="${coat}" ${o}/><path d="M150 69.500C174 77 184 94 182 112C181 124 176 134 168 141C160 118 157 92 150 69.500Z" fill="${GILT}"/><path d="M154.500 71C161 93 164 116 171.500 138" fill="none" stroke="${GOLD}" stroke-width="3.400"/>
  ${spot ? `<path d="M120 76q18-1 17 15t-17 16-17-15 17-16z" fill="${INK}"/>` : ''}
  ${[104, 122, 140, 158].map((x) => `<path d="M${x - 8} 122V140A8 8 0 0 0 ${x + 8} 140V122Z" fill="${skin}" ${o}/><path d="M${x - 8} 122V140H${x + 8}V122Z" fill="${SHADE}" opacity=".55"/><circle cx="${x}" cy="141" r="8" fill="${INK}"/>`).join('')}
  ${crown(37, 45, 0.92)}<path d="M66 82C66 66 76 58 87 58C92 70 88 84 78 94Z" fill="${GOLD}" ${o}/>
  <circle cx="54" cy="111" r="37" fill="${skin}" ${o}/><path d="M25 134A37 37 0 0 0 83 134C70 142 40 142 25 134Z" fill="${SHADE}" opacity=".5"/>
  <path d="M30 90C18 82 14 70 21 58C34 61 44 70 46 80Z" fill="${GOLD}" ${o}/><rect x="33" y="109" width="40" height="27" rx="13" fill="${skin}" ${o}/>
  <ellipse cx="46" cy="122.500" rx="3.400" ry="5" fill="${INK}"/><ellipse cx="60" cy="122.500" rx="3.400" ry="5" fill="${INK}"/><path d="M29 101q6 6 12 0M63 101q6 6 12 0" fill="none" ${o}/>`;

// off: the crown has fallen off, and stands on the table.
// The turned ones are placed so that whatever touches the table touches it at 150, like the rest.
const POSES = {
  sideSpot: { down: true, spot: true }, sidePlain: { down: true },
  feet: { face: EYE, turn: 'translate(0 22)' },
  back: { face: SQUINT, off: true, turn: 'matrix(1 0 0 -1 0 150)' },
  nose: { face: EYE, turn: 'translate(10 24) rotate(-42 100 80) scale(.92)' },
  cheek: { face: SQUINT, off: true, turn: 'translate(12 14) rotate(-128 100 80) scale(.88)' },
};

export function courtPig(pose, colour, attrs) {
  const { down, spot, face, off, turn = '' } = POSES[pose], c = COLOURS[colour];
  return `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true"><ellipse cx="104" cy="150" rx="84" ry="7" fill="${SHADE}" opacity=".7"/><g transform="${turn}">${down ? lying(c, spot) : standing(c, face, off)}</g>${off ? crown(4, 129, 0.74) : ''}</svg>`;
}
