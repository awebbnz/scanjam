// The pub board game style's own artwork: a fine old games table. The walnut, leather, brass, medals and
// cast pigs are images, painted by scripts/paint-pub.js. The small ornaments and the pawns are drawn here.
import { html, svg } from 'lit-html';
import pigSheet from './textures/pigs.webp';
import championHogwash from './textures/champion-hogwash.webp';
import championRound from './textures/champion-one-more-round.webp';
import championRacing from './textures/champion-hot-to-trot.webp';
import championSpoof from './textures/champion-spoof.webp';
import championArrows from './textures/champion-higher-lower.webp';
import championDice from './textures/champion-liars-dice.webp';
import medalBlank from './textures/medal-blank.webp';
import medalHogwash from './textures/medal-hogwash.webp';
import medalRound from './textures/medal-one-more-round.webp';
import medalRacing from './textures/medal-hot-to-trot.webp';
import medalSpoof from './textures/medal-spoof.webp';
import medalArrows from './textures/medal-higher-lower.webp';
import medalDice from './textures/medal-liars-dice.webp';

const box = (w, h, art) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${art}</svg>`)}")`;
/** A border with a flourish in each corner: gold leaf pressed into leather, or lines cut into brass. */
function tooling(kind) {
  const [line, edge, dx] = { gold: ['#e8c573', '#04100c', -0.7], cut: ['#3b2407', '#fff0b8', 0.8], ink: ['#7a1f1c', 'none', 0] }[kind];
  const corner = `<path d="M44 4H20A16 16 0 0 1 4 20V44M44 8.500H23.500A19 19 0 0 1 8.500 23.500V44"/><path d="M14 14C22 13 30 15 33 21C35 26 29 29 26.500 25.500C25 23 28 21.500 29 23M14 14C13 22 15 30 21 33C26 35 29 29 25.500 26.500C23 25 21.500 28 23 29"/><path d="M14 14C19 17 21 19 24 24C19 21 17 19 14 14Z" class="f"/><path d="M36 19C39 15 42 15 44 17M19 36C15 39 15 42 17 44" /><circle cx="8" cy="8" r="2.300" class="f"/><circle cx="37" cy="13.500" r="1.200" class="f"/><circle cx="13.500" cy="37" r="1.200" class="f"/>`;
  const all = [[1, 1, 0, 0], [-1, 1, 120, 0], [1, -1, 0, 120], [-1, -1, 120, 120]].map(([a, b, x, y]) => `<g transform="translate(${x} ${y}) scale(${a} ${b})">${corner}</g>`).join('') + '<path d="M44 4H76M44 8.500H76M44 116H76M44 111.500H76M4 44V76M8.500 44V76M116 44V76M111.500 44V76"/>';
  const draw = (colour, t = '') => `<g fill="none" stroke="${colour}" stroke-width="1.250" stroke-linecap="round" style="color:${colour}" ${t}>${all.replaceAll('class="f"', `fill="${colour}" stroke="none"`)}</g>`;
  return box(120, 120, `${edge === 'none' ? '' : draw(edge, `transform="translate(${dx} ${dx})" opacity=".8"`)}${draw(line)}`);
}
/** Engine turning: the fine waves cut under good enamel. It tiles. */
function engineTurned(colour = '#fff') { const lines = Array.from({ length: 21 }, (_, i) => { const k = i - 3; let d = ''; for (let x = -4; x <= 64; x += 4) d += `${d ? 'L' : 'M'}${x} ${(k * 4 + 2 + 2.6 * Math.sin((2 * Math.PI * x) / 60 + (k * 4 * Math.PI) / 15)).toFixed(2)}`; return `<path d="${d}"/>`; }).join(''); return box(60, 60, `<g fill="none" stroke="${colour}" stroke-width=".9">${lines}</g>`); }
/** Marquetry banding for the edge of the table: brass lines either side of light and dark wood, set in a little from the edge. */
const banding = () => { const strip = Array.from({ length: 10 }, (_, i) => `<path d="M${20 + i * 8} 3h4l4 5h-4z" fill="${i % 2 ? '#d8b27a' : '#b98549'}"/>`).join(''), side = `<rect x="0" y="1" width="120" height="9" fill="#1d0a05"/>${strip}<path d="M0 1.700H120M0 9.400H120" stroke="#d9b05e" stroke-width="1.300"/>`; return box(132, 132, `<g transform="translate(6 6)">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 60 60)">${side}</g>`).join('')}${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 60 60)"><rect x=".600" y=".600" width="14" height="14" fill="#1d0a05" stroke="#d9b05e" stroke-width="1.200"/>${Array.from({ length: 6 }, (_, i) => `<path d="M1 1L${(1 + 14 * Math.cos((i * Math.PI) / 12)).toFixed(1)} ${(1 + 14 * Math.sin((i * Math.PI) / 12)).toFixed(1)}L${(1 + 14 * Math.cos(((i + 1) * Math.PI) / 12)).toFixed(1)} ${(1 + 14 * Math.sin(((i + 1) * Math.PI) / 12)).toFixed(1)}Z" fill="${i % 2 ? '#7a4520' : '#dcb981'}"/>`).join('')}</g>`).join('')}</g>`); };
/** Two brass corners that hold a card down. */
const photoCorner = (turn) => box(34, 34, `<g transform="rotate(${turn} 17 17)"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".3" stop-color="#cf9f48"/><stop offset=".55" stop-color="#8a5e1f"/></linearGradient></defs><path d="M0 0H31Q27 6 21 7Q15 9 14 14Q9 15 7 21Q6 27 0 31Z" fill="#3b2407" opacity=".4" transform="translate(1.200 1.800)"/><path d="M0 0H31Q27 6 21 7Q15 9 14 14Q9 15 7 21Q6 27 0 31Z" fill="url(#a)" stroke="#3b2407" stroke-width=".8"/><path d="M4 4H22Q12 7 11 11Q7 12 4 22Z" fill="none" stroke="#3b2407" stroke-width=".8" opacity=".75"/><circle cx="7.500" cy="7.500" r="1.600" fill="#3b2407"/></g>`);

/** Hands the ornaments to pub.css as custom properties. Called once, at the start. */
export function hangTable() {
  const put = (name, value) => document.documentElement.style.setProperty(`--${name}`, value);
  put('tooled', tooling('gold')); put('cut', tooling('cut')); put('banding', banding()); put('turned', engineTurned('#ffffff3d'));
  [0, 90, 180, 270].forEach((turn, i) => put(`corner${i + 1}`, photoCorner(turn)));
}

// ---- medals ----
/** Fetches the pop-up's medal early, so the first one isn't blank on a slow connection. */
let blank = null;
export const readyMedal = () => { if (!blank) { blank = new Image(); blank.src = medalBlank; } };
const MEDALS = { hogwash: [medalHogwash, championHogwash], 'one-more-round': [medalRound, championRound], spoof: [medalSpoof, championSpoof], 'hot-to-trot': [medalRacing, championRacing], 'liars-dice': [medalDice, championDice], 'higher-lower': [medalArrows, championArrows] };
const struck = (src, cls) => (src ? `<img class="medal ${cls}" src="${src}" alt="" loading="lazy">` : null);
/** A game's medal for the list, and the bigger one with words round the rim for its winner. A game without one shows its own picture. */
export const medal = (game) => struck(MEDALS[game]?.[0], '');
export const championMedal = (game) => struck(MEDALS[game]?.[1], 'champion');

// ---- cast pigs ----
// All of them are in one image, so every pose is ready once the first has shown: a column for each pose, and a row for each metal.
const COLUMNS = ['feet', 'back', 'nose', 'cheek', 'sideSpot', 'sidePlain'];
export const castPig = (pose, colour, attrs) => `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true">
  <ellipse cx="108" cy="151" rx="88" ry="10" fill="#000" opacity=".5"/><svg x="-10" y="-30" width="220" height="210" viewBox="${COLUMNS.indexOf(pose) * 220} ${colour === 'peach' ? 210 : 0} 220 210"><image href="${pigSheet}" width="1320" height="420"/></svg></svg>`;

// ---- turned pieces ----
const stops = (list) => list.map(([at, colour, opacity = 1]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join('');
/** Shared by every pawn and cup, so hangPieces() puts one copy on the page. */
export const TURNED_DEFS = `<linearGradient id="turned-brass">${stops([[0, '#3d2407'], [0.16, '#c4943f'], [0.32, '#fff3c8'], [0.46, '#d9ac52'], [0.72, '#8a5e1f'], [0.9, '#4d300c'], [1, '#a87a30']])}</linearGradient>
  <linearGradient id="turned-shade">${stops([[0, '#1c0703', 0.62], [0.2, '#fff', 0.12], [0.33, '#fff', 0.72], [0.44, '#fff', 0.05], [0.7, '#1c0703', 0.2], [0.92, '#1c0703', 0.7], [1, '#fff', 0.15]])}</linearGradient>
  <radialGradient id="turned-head" cx=".36" cy=".24" r=".82">${stops([[0, '#fff', 0.95], [0.13, '#fff', 0.5], [0.3, '#fff', 0.06], [0.68, '#1c0703', 0.1], [0.93, '#1c0703', 0.62], [1, '#fff', 0.12]])}</radialGradient>`;

const turn = (d, hex) => svg`<path d=${d} fill=${hex}/><path d=${d} fill="url(#turned-shade)"/>`;
/** A pawn turned on a lathe, lacquered, with a brass collar and foot. face is what's on its head, drawn in a 60 by 82 box. */
export const pawn = (hex, face) => html`<svg class="piece" viewBox="0 0 60 82" aria-hidden="true">
  <ellipse cx="35" cy="76" rx="26" ry="6" fill="#000" opacity=".55"/>${turn('M22 42C23 54 19 60 11 66H49C41 60 37 54 38 42Z', hex)}
  <g fill="url(#turned-brass)" stroke="#2a1703" stroke-width=".7"><path d="M8 66H52Q55 66 55 69V74Q30 82 5 74V69Q5 66 8 66Z"/><path d="M17 39H43Q46 39 46 41.500T43 44H17Q14 44 14 41.500T17 39Z"/></g>
  <path d="M6 70.500Q30 77 54 70.500" fill="none" stroke="#2a1703" stroke-width=".9" opacity=".7"/>${turn('M21 44H39L38 47H22Z', hex)}
  <circle cx="30" cy="21" r="19.500" fill=${hex}/><circle cx="30" cy="21" r="19.500" fill="url(#turned-head)"/>${face}</svg>`;

const CUP = 'M31 22Q32 16 38 16H62Q68 16 69 22L77 74H23Z';
/** An upturned cup from the same lathe, with a brass foot and rim, in the 100 by 100 box cups.js uses. */
export const turnedCup = (hex, shape) => `<path d="${CUP}" fill="${hex}"/><path d="${CUP}" fill="url(#turned-shade)"/><path d="${CUP}" fill="none" stroke="#1d0c06" stroke-width="1.400"/>
  <g fill="url(#turned-brass)" stroke="#2a1703" stroke-width="1"><path d="M36 12H64Q68 12 68 16T64 20H36Q32 20 32 16T36 12Z"/><path d="M21 73H79Q84 73 84 79.500T79 86H21Q16 86 16 79.500T21 73Z"/></g>
  <path d="M17 79.500H83" stroke="#2a1703" stroke-width="1" opacity=".6"/><svg x="34" y="31" width="32" height="32" viewBox="0 0 24 24" fill="#1d0c06" color="#1d0c06">${shape}</svg>`;
