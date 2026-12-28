// Plain's drawings: two flat tones of each colour, and no outlines. The darker tone is always at the
// bottom or on the right. Same boxes and poses as the other styles. A style without its own drawing gets these.
const INK = '#2a1230', GOLD = '#ffc21f', PALE_GOLD = '#ffd968', DEEP_GOLD = '#f59a13', RED = '#ff6b4a', DEEP_RED = '#e9502f', PALE_RED = '#ff8d72';
const BLUE = '#4fb4ea', DEEP_BLUE = '#2f94cf', GREEN = '#35c284', WOOD = '#c98a5a', DEEP_WOOD = '#a86a3f', GREY = '#d5cbdb', DEEP_GREY = '#aa9db3', CREAM = '#fff6e2';
const p = (fill, d, more = '') => `<path fill="${fill}" d="${d}" ${more}/>`;
const line = (colour, width, d) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const at = (how, art) => `<g transform="${how}">${art}</g>`;

// ---- pigs ----
const PIGS = {
  pink: { base: '#ff9ebd', shade: '#f583a8', dark: '#f0729c', snout: '#ffc2d5' },
  peach: { base: '#ffc19a', shade: '#f9a572', dark: '#f28a4e', snout: '#ffdcc6' },
};
const BODY = 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z';
const standing = (c, face) => line(c.dark, 7, 'M174 60C187 58 192 45 183 42C174 41 176 55 190 54')
  + p(c.dark, 'M94 100 97 121H111L112 100ZM119 100 122 121H135L138 100Z') + p(c.base, BODY)
  + p(c.shade, 'M39 78C60 100 130 106 175 72C176 86 170 95 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 46 92 43 85Z')
  + p(c.dark, 'M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z')
  + p(c.snout, 'M18 61C24 56 31 57 35 62C38 70 36 79 31 83C25 84 20 82 18 79C16 73 16 66 18 61Z') + line(INK, 3.5, 'M23 68V74M29 68V74') + face;
const EYE = dot(47, 61, 4, INK), SQUINT = line(INK, 4, 'M40 63q7-8 14 0');

const lying = (c, spot) => line(c.dark, 7, 'M178 106C192 104 197 90 188 87C179 86 181 101 195 99')
  + p(c.base, 'M62 74C78 64 116 62 146 68C172 74 184 92 182 112C180 134 164 150 138 150H58Z') + p(c.shade, 'M66 126C110 134 150 130 181 104C184 132 164 150 138 150H58Z')
  + (spot ? p(INK, 'M124 75q19-1 18 15t-18 16-18-15 18-16z') : '')
  + [104, 122, 140, 158].map((x) => `<rect x="${x - 7.5}" y="118" width="15" height="30" rx="7.500" fill="${c.dark}"/>`).join('')
  + p(c.dark, 'M66 82C66 66 76 58 87 58C92 70 88 84 78 94ZM30 90C18 82 14 70 21 58C34 61 44 70 46 80Z') + dot(54, 112, 37, c.base) + p(c.shade, 'M20 126A37 37 0 0 0 88 126C70 140 38 140 20 126Z')
  + `<rect x="33" y="108" width="42" height="28" rx="14" fill="${c.snout}"/>` + line(INK, 4, 'M47 119V125M61 119V125M28 101q6 6 12 0M67 101q6 6 12 0');

// Turned so that whatever touches the table touches it at 150.
const POSES = {
  sideSpot: (c) => lying(c, true), sidePlain: (c) => lying(c, false),
  feet: (c) => at('translate(0 23)', standing(c, EYE)),
  back: (c) => at('matrix(1 0 0 -1 0 167)', standing(c, SQUINT)),
  nose: (c) => at('translate(10 20) rotate(-42 100 80) scale(.92)', standing(c, EYE)),
  cheek: (c) => at('translate(12 -3) rotate(-128 100 80) scale(.88)', standing(c, SQUINT)),
};
export const flatPig = (pose, colour, attrs) => `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true">
  <ellipse class="ground" cx="104" cy="150" rx="82" ry="6" fill="${INK}" opacity=".12"/>${POSES[pose](PIGS[colour])}</svg>`;

// ---- cups, coins, the jar and the winner's cup ----
/** face is drawn in a 24 by 24 box. The thin line keeps a white cup clear of a white card. */
export const flatHider = (hex, face) => `<path d="M31 22Q32 16 38 16H62Q68 16 69 22L76 78H24Z" fill="${hex}" stroke="${INK}" stroke-opacity=".2" stroke-width="2"/>${p(INK, 'M56 16H62Q68 16 69 22L76 78H62Z', 'opacity=".13"')}
  <rect x="18" y="74" width="64" height="13" rx="6.500" fill="${hex}" stroke="${INK}" stroke-opacity=".2" stroke-width="2"/><rect x="18" y="74" width="64" height="13" rx="6.500" fill="#fff" opacity=".4"/>
  <svg x="34" y="30" width="32" height="32" viewBox="0 0 24 24" fill="${INK}" color="${INK}">${face}</svg>`;
export const flatMoney = (x, y, r) => dot(x, y, r + 1.5, GOLD) + dot(x, y, r * 0.66, PALE_GOLD);
export const flatCoin = (text) => `${dot(31, 31, 29, GOLD)}${dot(31, 31, 22.5, PALE_GOLD)}<text x="31" y="38.500" text-anchor="middle" font-size="${String(text).length > 3 ? 15 : String(text).length > 2 ? 18 : 22}" fill="${INK}" style="font-family:var(--display)">${text}</text>`;
export const flatPile = () => [[4, 60, 3], [50, 60, 4], [27, 67, 6]].map(([x, y, count]) => Array.from({ length: count }, (_, i) => {
  const [a, b] = [x + (i % 2) * 2, y - i * 7];
  return `${p(DEEP_GOLD, `M${a} ${b - 7}v6a17 6 0 0 0 34 0v-6z`)}<ellipse cx="${a + 17}" cy="${b - 7}" rx="17" ry="6" fill="${i === count - 1 ? PALE_GOLD : GOLD}"/>`;
}).join('')).join('');
const JAR = 'M14 16h42v6c6 4 8 8 8 13v28c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z';
export const flatJar = (tips) => p('#cfeaf5', JAR) + at('translate(3.500 4) scale(.9)', tips.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.500" transform="rotate(${((i * 47) % 50) - 25} ${x} ${y})" fill="${i % 2 ? GOLD : DEEP_GOLD}"/>`).join(''))
  + p('#7fbfd9', 'M50 16h6v6c6 4 8 8 8 13v28c0 6-4 9-9 9h-7c4-3 6-6 6-11V37c0-6-1-10-4-15z', 'opacity=".5"') + `<rect x="10" y="7" width="50" height="11" rx="4" fill="${RED}"/>${p(DEEP_RED, 'M44 7h12q4 0 4 4v3q0 4-4 4H44z')}`;
export const flatTrophy = () => line(DEEP_GOLD, 9, 'M28 22C4 18 6 58 38 60M92 22c24-4 22 36-10 38') + p(GOLD, 'M26 8h68c0 38-8 62-28 66v16h-12V74C34 70 26 46 26 8z') + p(DEEP_GOLD, 'M74 8h20c0 38-8 62-28 66v16h-6V74c10-10 14-30 14-66z')
  + p(DEEP_GOLD, 'M42 88h36l4 10H38z') + `<rect x="30" y="97" width="60" height="18" rx="4" fill="${INK}"/>` + p('#fff', 'M46 50 44 30l7 6 5-9 5 9 7-6-2 20z');

// ---- the ten card pictures, in a 100 by 80 box ----
const table = p(WOOD, 'M4 62h92v7H4z') + p(DEEP_WOOD, 'M4 68h92v6H4z');
const boot = p(DEEP_BLUE, 'M27 62V27l-5-11h22l-3 27 21 9c6 2 7 10 6 10z') + p(BLUE, 'M27 56V27l-5-11h12l-2 40z') + p(INK, 'M26 57h43v6H26z');
const dart = (light, dark) => line(DEEP_GREY, 2.6, 'M0-44v24') + p(GOLD, 'M-4-26h8v18h-8z') + p(light, 'M0-8-9 3v15l9-5z') + p(dark, 'M0-8 9 3v15l-9-5z');
const PICTURES = {
  sing: line(INK, 9, 'M16 72 44 43') + dot(57, 29, 18, DEEP_GREY) + p(GREY, 'M57 11A18 18 0 0 0 44 42Q60 30 57 11z') + line(GOLD, 6, 'M42 36 50 45') + line(INK, 3.5, 'M81 53V31l13-4v21') + dot(77, 54, 5.5, INK) + dot(90, 49, 5.5, INK),
  spill: p(PALE_GOLD, 'M30 62c16-8 56-6 62 3s-20 11-44 10-34-5-18-13z') + at('translate(44 60) rotate(-76)', p('#e3f3fa', 'M0-14h40l5 30H-4z') + p(GOLD, 'M2-2h39l4 18H-3z') + p(DEEP_GOLD, 'M24-2h17l4 18H25z') + p('#fff', 'M40-16c9-3 13 5 10 10 6 4 5 13-1 14 1 8-6 11-10 8z')) + dot(74, 40, 4, GOLD) + dot(85, 49, 3.2, GOLD),
  feet: at('translate(26 -1)', boot) + at('translate(-6 -1)', boot) + table,
  dog: p(WOOD, 'M33 64c-2-16 5-26 15-29l18-1c6 8 8 18 8 30z') + p(DEEP_WOOD, 'M58 64c4-11 5-20 2-30h6c6 8 8 18 8 30z') + line(DEEP_WOOD, 5.5, 'M74 59c9 0 13-7 11-16') + p(WOOD, 'M29 33c-7 0-11-3-11-7s5-5 10-7c3-8 9-12 17-12 11 0 17 7 17 16s-8 17-19 17c-6 0-10-2-14-7z')
    + p(DEEP_WOOD, 'M49 8c10-3 18 2 18 12s-4 15-9 14-5-10-9-13z') + dot(38, 20, 2.6, INK) + dot(20, 24.5, 4, INK) + line(RED, 6, 'M39 41c6 3 14 2 20-3') + table,
  dart: at('translate(0 -58)', p(WOOD, 'M4 60h92v9H4z') + p(DEEP_WOOD, 'M4 68h92v6H4z')) + at('translate(25 58) rotate(8)', dart(PALE_RED, DEEP_RED)) + at('translate(51 63) rotate(-4)', dart(BLUE, DEEP_BLUE)) + at('translate(77 56) rotate(-11)', dart('#58d09a', '#1d9c64')),
  quiz: p(BLUE, 'M34 46 24 78l12-4 7 6 9-28z') + p(DEEP_BLUE, 'M66 46 76 78l-12-4-7 6-9-28z') + dot(50, 31, 27, GOLD) + dot(50, 31, 19, CREAM) + `<text x="50" y="41" text-anchor="middle" font-size="28" fill="${INK}" style="font-family:var(--display)">?</text>`,
  raffle: line(CREAM, 8, 'M64 27l17-16') + dot(81, 8, 6, CREAM) + dot(87, 14, 6, CREAM) + line('#eadbc0', 3, 'M68 29l15-14') + p(RED, 'M69 21c10 12 5 35-12 45S16 74 13 59s8-29 24-37 25-9 32-1z') + p(DEEP_RED, 'M69 21c10 12 5 35-12 45-12 7-24 9-33 7 24-6 43-24 45-52z') + '<ellipse cx="35" cy="53" rx="17" ry="12" transform="rotate(-28 35 53)" fill="#ffc2b3"/>' + dot(35, 53, 5, CREAM),
  tenner: at('rotate(8 50 42)', p('#1d9c64', 'M12 20h76v42H12z')) + at('rotate(-8 50 40)', p(GREEN, 'M8 20h84v40H8z') + dot(50, 40, 15, '#d9f5e7') + dot(20, 40, 4, '#8fe0ba') + dot(80, 40, 4, '#8fe0ba') + `<text x="50" y="47" text-anchor="middle" font-size="20" fill="${INK}" style="font-family:var(--display)">10</text>`),
  crisps: p(BLUE, 'M27 5h46l4 7-3 5c5 14 5 33 0 47l3 6-4 7H27l-4-7 3-6c-5-14-5-33 0-47l-3-5z') + p(DEEP_BLUE, 'M61 5h12l4 7-3 5c5 14 5 33 0 47l3 6-4 7H61c6-20 6-50 0-72z') + p('#8bd0f3', 'M23 12h54l-3 5H26zM26 64h48l3 6H23z') + `<ellipse cx="50" cy="41" rx="19" ry="15" fill="${GOLD}"/>` + p(DEEP_GOLD, 'M31 41a19 15 0 0 0 38 0c-9 8-29 8-38 0z'),
  board: dot(46, 42, 35, INK) + dot(46, 42, 28, CREAM) + Array.from({ length: 5 }, (_, i) => `<path d="M46 42V14A28 28 0 0 1 62.500 19.300Z" transform="rotate(${i * 72} 46 42)" fill="${i % 2 ? GREEN : RED}"/>`).join('') + dot(46, 42, 15, CREAM) + dot(46, 42, 7, RED) + line(GOLD, 5.5, 'M48 40 71 19') + p(BLUE, 'M69 21 74 5l8 6z') + p(DEEP_BLUE, 'M69 21 82 11l10-1-6 10z'),
};
export const flatPicture = (name) => `<svg viewBox="0 0 100 80" aria-hidden="true">${PICTURES[name]}</svg>`;

// ---- covers for the game list ----
export const flatPint = () => `<svg viewBox="0 0 200 140" aria-hidden="true">${p('#fff', 'M58 30H142L131 130H69Z')}${p('#ffb52e', 'M63 56H137L130 126H70Z')}${p(DEEP_GOLD, 'M104 56H137L130 126H108Z')}${p('#fff', 'M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z')}
  ${p('#e6e0ea', 'M54 44C70 52 128 54 147 42C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z')}</svg>`;
export const flatCupAndCoins = () => `<svg viewBox="0 0 200 140" aria-hidden="true">${at('translate(-12 18)', p(RED, 'M75 10Q76 2 84 2H116Q124 2 125 10L135 84H65Z') + p(DEEP_RED, 'M104 2H116Q124 2 125 10L135 84H110Z') + p(PALE_RED, 'M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z'))}${[[139, 94], [158, 112], [130, 121]].map(([x, y]) => dot(x, y, 14, GOLD) + dot(x, y, 8.5, PALE_GOLD)).join('')}</svg>`;
