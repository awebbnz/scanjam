// The deck of cards pictures for the pub cards, as woodcuts in the four inks. Same names and the same
// 100 by 80 box as the printed ones in pub-cards.js.
import { BLUE, crown, FINE, GOLD, INK, outline, PAPER, pip, RED } from './court.js';

const o = outline(2.6), thin = outline(1.6);
const path = (d, fill) => `<path d="${d}" fill="${fill}" ${o}/>`;
const shade = (d, opacity = 0.75) => `<path d="${d}" fill="${FINE}" opacity="${opacity}"/>`;
const line = (d, more = thin) => `<path d="${d}" fill="none" ${more}/>`;
const at = (how, art) => `<g transform="${how}">${art}</g>`;
const words = (x, y, size, text) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${INK}" style="font-family:var(--display)">${text}</text>`;

const bench = path('M3 63h94v11H3z', GOLD) + shade('M3 69h94v5H3z') + line('M12 67h22M46 66h30');
const boot = path('M27 62V27l-5-11h22l-3 27 21 9c6 2 7 10 6 10z', RED) + shade('M27 62V27l-5-11h8l5 46z') + path('M26 57h43v6H26z', INK) + path('M21 12h24v8H21z', GOLD) + line('M41 32l-8 1M40 39l-7 1', `stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round"`);
const dart = (flight) => line('M0-44v22', o) + path('M-3.500-26h7v18h-7z', GOLD) + line('M-3-21h6M-3-16h6') + path('M0-8-8 3v14l8-5 8 5V3z', flight) + line('M0-8V12');

const PICTURES = {
  sing: path('M12 72 41 42l8 8-29 29c-4 3-11-3-8-7z', BLUE) + shade('M16 78 45 46l4 4-29 29z') + path('M37 40l14 14 6-6-14-14z', GOLD) + `<circle cx="58" cy="29" r="17" fill="${PAPER}" ${o}/><circle cx="58" cy="29" r="17" fill="${FINE}"/>`
    + line('M46 17l24 24M70 17 46 41M58 12v34M41 29h34') + path('M82 52V30l13-4v21', 'none') + `<ellipse cx="78.500" cy="53" rx="5" ry="4" fill="${RED}" ${o}/><ellipse cx="91.500" cy="48" rx="5" ry="4" fill="${RED}" ${o}/>`,
  spill: path('M30 62c16-8 56-6 62 3s-20 11-44 10-34-5-18-13z', GOLD) + shade('M44 71c16 3 40 1 46-5 3 8-20 10-42 9z') + at('translate(44 60) rotate(-76)', path('M0-14h40l5 30H-4z', '#fffdf5') + path('M2-2h39l4 18H-3z', GOLD) + shade('M22-2h19l4 18H22z') + path('M40-16c9-3 13 5 10 10 6 4 5 13-1 14 1 8-6 11-10 8z', PAPER))
    + `<circle cx="72" cy="42" r="3.600" fill="${GOLD}" ${thin}/><circle cx="83" cy="50" r="3" fill="${GOLD}" ${thin}/>`,
  feet: at('translate(26 -3)', boot) + at('translate(-6 1)', boot) + bench,
  dog: path('M33 63c-2-16 5-25 15-28l18-1c6 8 8 18 8 29z', PAPER) + shade('M56 63c4-10 6-18 4-29h6c6 8 8 18 8 29z') + line('M74 58c9 0 13-7 11-16', outline(4.5)) + path('M29 33c-7 0-11-3-11-7s5-5 10-7c3-8 9-12 17-12 11 0 17 7 17 16s-8 17-19 17c-6 0-10-2-14-7z', PAPER) + path('M49 9c9-3 17 2 17 11s-4 14-8 13-5-9-9-12z', INK)
    + `<circle cx="38" cy="20" r="2.400" fill="${INK}"/><ellipse cx="19.500" cy="24" rx="4" ry="3.200" fill="${INK}"/>` + path('M36 38c7 4 16 3 23-3l2 6c-7 6-17 7-25 4z', RED) + `<circle cx="47" cy="46" r="3.200" fill="${GOLD}" ${thin}/>` + line('M27 31q5 2 9 0') + bench,
  dart: at('translate(0 -58)', bench) + at('translate(25 57) rotate(8)', dart(RED)) + at('translate(51 63) rotate(-4)', dart(BLUE)) + at('translate(77 55) rotate(-11)', dart(PAPER)),
  quiz: path('M35 47 25 77l11-4 7 7 8-26M65 47l10 30-11-4-7 7-8-26', BLUE) + shade('M57 80l7-7 11 4-10-30-10 12z') + `<circle cx="50" cy="31" r="27" fill="${GOLD}" ${o}/><circle cx="50" cy="31" r="23" fill="none" stroke="${INK}" stroke-width="1.500" stroke-dasharray="2.500 2.500"/><circle cx="50" cy="31" r="18" fill="${PAPER}" ${o}/>` + words(50, 41, 28, '?'),
  raffle: line('M66 25l14-14', outline(11)) + `<path d="M66 25l14-14" stroke="${PAPER}" stroke-width="5.500" stroke-linecap="round"/><circle cx="82" cy="8" r="5" fill="${PAPER}" ${o}/><circle cx="87" cy="14" r="5" fill="${PAPER}" ${o}/>` + path('M69 21c10 12 5 35-12 45S16 74 13 59s8-29 24-37 25-9 32-1z', RED) + shade('M69 21c10 12 5 35-12 45-14 8-28 10-37 6 26-4 46-22 49-51z', 0.9)
    + `<ellipse cx="35" cy="54" rx="18" ry="13" transform="rotate(-28 35 54)" fill="${PAPER}" ${o}/><circle cx="35" cy="54" r="5" fill="${GOLD}" ${o}/>` + line('M46 28q7-4 14-4'),
  tenner: at('rotate(8 50 42)', path('M12 20h76v42H12z', GOLD)) + at('rotate(-8 50 40)', path('M8 20c14-6 28 6 42 0s28-6 42 0v40c-14-6-28-6-42 0s-28 6-42 0z', PAPER) + shade('M70 18c8-2 15-2 22 2v40c-7-3-14-4-22-3z', 0.6) + `<circle cx="50" cy="40" r="15" fill="${GOLD}" ${o}/>` + words(50, 47, 19, '10') + pip('diamond', 14, 32, 15, RED) + pip('diamond', 72, 32, 15, RED)),
  crisps: path('M27 5h46l4 7-3 5c5 14 5 33 0 47l3 6-4 7H27l-4-7 3-6c-5-14-5-33 0-47l-3-5z', BLUE) + shade('M63 5h10l4 7-3 5c5 14 5 33 0 47l3 6-4 7H63c6-20 6-50 0-72z', 0.9) + line('M25 17h50M25 64h50') + `<ellipse cx="50" cy="41" rx="19" ry="15" fill="${GOLD}" ${o}/>` + line('M40 36c5 6 14 7 21 3M41 45c5 4 12 5 17 2') + pip('heart', 44, 6, 11, PAPER),
  board: `<circle cx="46" cy="42" r="35" fill="${INK}"/><circle cx="46" cy="42" r="27" fill="${PAPER}" ${o}/>${Array.from({ length: 5 }, (_, i) => `<path d="M46 42V15A27 27 0 0 1 61.900 20.200Z" transform="rotate(${i * 72} 46 42)" fill="${i % 2 ? BLUE : RED}" ${thin}/>`).join('')}<circle cx="46" cy="42" r="17" fill="none" ${thin}/><circle cx="46" cy="42" r="7.500" fill="${GOLD}" ${o}/><circle cx="46" cy="42" r="2.500" fill="${RED}"/>`
    + `<path d="M47 41 71 19" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M47 41 71 19" stroke="${GOLD}" stroke-width="2.800" stroke-linecap="round"/>` + path('m70 20 5-15 7 7 10-1-6 10-14 3z', RED),
};
export const courtPicture = (name) => `<svg viewBox="0 0 100 80" aria-hidden="true">${PICTURES[name]}</svg>`;

// ---- pictures for the pop-up ----
export const jester = `<svg viewBox="0 0 120 92" aria-hidden="true">${path('M60 14C52 34 36 34 26 26C14 18 4 32 8 50C16 42 24 44 30 60L36 76H84L90 60C96 44 104 42 112 50C116 32 106 18 94 26C84 34 68 34 60 14Z', PAPER)}
  <path d="M60 14C52 34 36 34 26 26C14 18 4 32 8 50C16 42 24 44 30 60L36 76H60Z" fill="${INK}"/><path d="M60 14C68 34 84 34 94 26C106 18 116 32 112 50C104 42 96 44 90 60L84 76H60Z" fill="${FINE}"/>
  <path d="M34 74H86V86H34Z" fill="${PAPER}" ${o}/>${[40, 52, 64, 76].map((x) => `<path d="M${x} 75l5 5-5 5-5-5z" fill="${INK}"/>`).join('')}${[[60, 11], [8, 54], [112, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${PAPER}" ${o}/><path d="M${x - 3} ${y}h6" ${thin}/>`).join('')}</svg>`;
export const bigCrown = `<svg viewBox="-8 -14 50 48" aria-hidden="true">${crown(1, 2, 1)}<path d="M16-2 23 12 35 2 32 22H18Z" transform="translate(1 2)" fill="${FINE}" opacity=".6"/></svg>`;

// ---- the picture for each game, in the list and on the winner's card ----
const PINT = 'M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z';
export const pint = () => `<svg viewBox="46 6 108 128" aria-hidden="true"><path d="M58 30H142L131 130H69Z" fill="#fff" ${o}/><path d="M61 48H139L130 126H70Z" fill="${GOLD}" ${o}/><path d="M61 48H84L88 126H70Z" fill="${FINE}" opacity=".6"/><path d="M68 78H132L130 104H70Z" fill="${RED}" ${o}/>${pip('club', 88, 79, 24, '#fff')}<path d="${PINT}" fill="#fff" ${o}/><path d="M66 36C72 30 78 34 78 38M98 30C104 24 112 28 112 34M124 38C130 32 138 36 136 40" fill="none" ${thin}/></svg>`;
export const cupAndCoins = () => `<svg viewBox="38 16 140 116" aria-hidden="true"><g transform="translate(-12 22)"><path d="M75 10Q76 2 84 2H116Q124 2 125 10L135 84H65Z" fill="${RED}" ${o}/><path d="M75 10 65 84H86L89 2H84Q76 2 75 10Z" fill="${FINE}" opacity=".6"/><circle cx="101" cy="42" r="19" fill="${PAPER}" ${o}/>${pip('diamond', 88, 29, 26, RED)}<path d="M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z" fill="${GOLD}" ${o}/></g>
  ${[[139, 94], [158, 112], [130, 117]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${GOLD}" ${o}/><circle cx="${x}" cy="${y}" r="10.500" fill="none" stroke="${INK}" stroke-width="1.400" stroke-dasharray="2 2"/>${pip('diamond', x - 6, y - 6, 12, RED)}`).join('')}</svg>`;
