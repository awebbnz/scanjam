// Deck of cards: the player's card, the coins, the jar and the winner's cup. Same boxes as in pieces.js.
import { FINE, GOLD, INK, outline, PAPER, pip, RED, SHADE } from './court.js';

const o = outline(2.2);
const round = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" ${o}/><circle cx="${x}" cy="${y}" r="${r * 0.76}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-dasharray="2 2"/>`;

/** A small card in the player's colour. face is drawn in a 24 by 24 box. */
export const courtCard = (hex, face) => `<svg class="piece" viewBox="0 0 46 60" aria-hidden="true"><rect x="2" y="4" width="43" height="56" rx="5" fill="#0006"/><rect x="1" y="1" width="43" height="56" rx="5" fill="#fffaf0" stroke="#5d4d33" stroke-width=".8"/>
  <rect x="5.500" y="5.500" width="34" height="47" rx="2" fill="${hex}" stroke="${INK}" stroke-width="1.200"/><path d="M5.500 14 14 5.500M39.500 44 31 52.500" stroke="${INK}" stroke-width=".8"/>
  <svg x="9" y="15.500" width="27" height="27" viewBox="0 0 24 24" fill="${INK}" color="${INK}">${face}</svg></svg>`;

export const courtCoin = (text) => `${round(31, 31, 28)}<text x="31" y="38.500" text-anchor="middle" font-size="${String(text).length > 3 ? 15 : String(text).length > 2 ? 18 : 22}" fill="${INK}" style="font-family:var(--display)">${text}</text>`;

export const courtPile = () => [[4, 60, 3], [50, 60, 4], [27, 67, 6]].map(([x, y, count]) => Array.from({ length: count }, (_, i) => {
  const [a, b] = [x + (i % 2) * 2, y - i * 7];
  return `<path d="M${a} ${b - 7}v7a17 6 0 0 0 34 0v-7z" fill="${GOLD}" ${o}/><path d="M${a + 20} ${b - 1}v7a17 6 0 0 0 14-6v-7z" fill="${SHADE}"/><ellipse cx="${a + 17}" cy="${b - 7}" rx="17" ry="6" fill="${GOLD}" ${o}/>`;
}).join('') + `<g transform="translate(${x + ((count - 1) % 2) * 2 + 17} ${y - (count - 1) * 7 - 7}) scale(1 .42)">${pip('diamond', -8, -8, 16, RED)}</g>`).join('');

export const courtJar = (tips) => `<path d="M14 16h42v6c6 4 8 8 8 13v28c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z" fill="#fffdf5"/>
  ${tips.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.500" transform="rotate(${((i * 47) % 50) - 25} ${x} ${y})" fill="${GOLD}" ${outline(1.8)}/>`).join('')}
  <path d="M52 24c7 4 9 8 9 13v26c0 5-3 7-7 7z" fill="${FINE}" opacity=".6"/><path d="M14 16h42v6c6 4 8 8 8 13v28c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z" fill="none" ${outline(2.6)}/>
  <rect x="11" y="7" width="48" height="10" rx="3" fill="${RED}" ${outline(2.6)}/><path d="M12.500 36v14" stroke="${INK}" stroke-width="1.600" stroke-linecap="round"/>`;

export const courtCup = () => {
  const big = outline(3);
  return `<path d="M28 22C4 18 6 58 38 60M92 22c24-4 22 36-10 38" fill="none" stroke="${INK}" stroke-width="10"/><path d="M28 22C4 18 6 58 38 60M92 22c24-4 22 36-10 38" fill="none" stroke="${GOLD}" stroke-width="4.500"/>
    <path d="M26 10h68c0 36-8 60-28 64v14h-12V74C34 70 26 46 26 10z" fill="${GOLD}" ${big}/><path d="M94 10c0 36-8 60-28 64v14h-6c4-20 18-30 20-78z" fill="${SHADE}" opacity=".75"/><ellipse cx="60" cy="10" rx="34" ry="6" fill="${PAPER}" ${big}/>
    <path d="M42 88h36l4 10H38z" fill="${GOLD}" ${big}/><path d="M32 98h56v16H32z" fill="${RED}" ${big}/><path d="M36 106h48" stroke="${GOLD}" stroke-width="2.500" stroke-dasharray="5 3"/>
    <circle cx="57" cy="41" r="17" fill="${PAPER}" ${outline(2.4)}/><path transform="translate(45.500 29) scale(.96)" fill="${RED}" d="M3 19 2 7l6 5 4-8 4 8 6-5-1 12z"/>`;
};
