// Pieces for a pub table: a wooden pawn, coins, a tip jar and a cup. They're lit from the top left.
// A style can have its own instead: see OWN.
// Their gradients are shared, so hangPieces() puts one copy on the page for all of them.
import { html, svg } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/paper.js';
import { COURT_DEFS } from './court.js';
import { courtCoin, courtCup, courtJar, courtPile } from './court-pieces.js';
import { CUP_DEFS } from './cups.js';
import { flatCoin, flatJar, flatPile, flatTrophy } from './flat.js';
import { paperCoin, paperCup, paperJar, paperPile } from './paper-pieces.js';
import { VARNISH } from './wood-pigs.js';

const stops = (list) => list.map(([at, colour, opacity = 1]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join('');
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="pawn-head" cx=".34" cy=".26" r=".85">${stops([[0, '#fff', 0.85], [0.25, '#fff', 0.18], [0.62, '#000', 0.05], [1, '#160400', 0.62]])}</radialGradient>
  <linearGradient id="pawn-body">${stops([[0, '#160400', 0.28], [0.25, '#fff', 0.5], [0.48, '#fff', 0], [1, '#160400', 0.62]])}</linearGradient>
  <radialGradient id="coin-face" cx=".35" cy=".28" r=".9">${stops([[0, '#fff3bd'], [0.4, '#dfb14f'], [1, '#7d5313']])}</radialGradient>
  <linearGradient id="coin-edge">${stops([[0, '#8d6019'], [0.3, '#ffe9a0'], [0.6, '#d3a03d'], [1, '#6b440c']])}</linearGradient>
  <linearGradient id="jar-glass">${stops([[0, '#eafff6', 0.55], [0.2, '#fff', 0.12], [0.8, '#fff', 0.08], [1, '#dffcf0', 0.5]])}</linearGradient>
  <linearGradient id="cup-gold">${stops([[0, '#7d5313'], [0.22, '#fff3bd'], [0.45, '#dfb14f'], [0.78, '#a87824'], [1, '#5e3c09']])}</linearGradient>
  ${VARNISH}${CUP_DEFS}${COURT_DEFS}</defs></svg>`;
export const hangPieces = () => document.body.insertAdjacentHTML('afterbegin', DEFS);

const BODY = 'M22 36c2 14-2 21-13 28-3 2-4 5-4 8 0 5 11 8 25 8s25-3 25-8c0-3-1-6-4-8-11-7-15-14-13-28z';
/** face is what's painted on its head, drawn in a 60 by 82 box. */
export const pawn = (hex, face) => html`<svg class="piece" viewBox="0 0 64 82" aria-hidden="true">
  <ellipse cx="35" cy="75" rx="29" ry="7" fill="#0c0300" opacity=".5"/>
  ${[hex, 'url(#pawn-body)'].map((fill) => svg`<path d=${BODY} fill=${fill}/><ellipse cx="30" cy="38" rx="15" ry="4.5" fill=${fill}/>`)}
  ${[hex, 'url(#pawn-head)'].map((fill) => svg`<circle cx="30" cy="20" r="18" fill=${fill}/>`)}${face}</svg>`;

const drawn = (cls, box, art) => html`${unsafeHTML(`<svg class="${cls}" viewBox="${box}" aria-hidden="true">${art}</svg>`)}`;

/** Styles with their own drawings. Every other style uses the varnished ones below. */
const OWN = {
  pop: { coin: (text) => drawn('coin', '-4 -4 72 74', paperCoin(text)), pile: paperPile, jar: paperJar, cup: paperCup },
  plain: { coin: (text) => drawn('coin', '0 0 62 62', flatCoin(text)), pile: flatPile, jar: flatJar, cup: flatTrophy },
  cards: { coin: (text) => drawn('coin', '0 0 62 62', courtCoin(text)), pile: courtPile, jar: courtJar, cup: courtCup },
};
const own = () => OWN[look()];

/** A gold coin with a few characters stamped on it, such as "+18". */
export const coin = (text) => (own() ? own().coin(text) : html`<svg class="coin" viewBox="0 0 62 64" aria-hidden="true">
  <circle cx="32" cy="34" r="28" fill="#0c0300" opacity=".35"/><circle cx="30" cy="30" r="28" fill="url(#coin-face)"/>
  <g fill="none" stroke="#6b470e"><circle cx="30" cy="30" r="26.5" stroke-width="3" stroke-dasharray="1.7 1.7" opacity=".6"/><circle cx="30" cy="30" r="21" stroke-width="1.5" opacity=".7"/></g>
  <text x="30" y="37" text-anchor="middle" font-size=${String(text).length > 3 ? 14 : String(text).length > 2 ? 17 : 21} fill="#4a2e06">${text}</text></svg>`);

export const coinPile = () => drawn('pile', '0 0 90 72', own() ? own().pile() : `<ellipse cx="48" cy="64" rx="42" ry="7" fill="#0c0300" opacity=".35"/>${
  [[8, 60, 3], [50, 60, 4], [28, 64, 6]].map(([x, y, count]) => Array.from({ length: count }, (_, i) => `<g transform="translate(${x + (i % 2) * 2} ${y - i * 7})" stroke="#5e3c09" stroke-width=".8">
    <path d="M0-6v6a17 6 0 0 0 34 0v-6z" fill="url(#coin-edge)"/><ellipse cx="17" cy="-6" rx="17" ry="6" fill="#efc967"/><ellipse cx="17" cy="-6" rx="11" ry="3.5" fill="none" stroke="#9a6f20"/></g>`).join('')).join('')}`);

const TIPS = [[14, 66], [30, 68], [46, 67], [58, 65], [20, 57], [37, 58], [53, 57], [29, 49], [46, 50]];
/** The jar fills up a coin at a time, to nine. Then it just looks full. */
const inJar = (coins) => TIPS.slice(0, Math.min(TIPS.length, Math.ceil(coins / 2)));
export const tipJar = (coins) => drawn('jar', '0 0 70 77', own() ? own().jar(inJar(coins)) : `<ellipse cx="38" cy="71" rx="31" ry="6" fill="#0c0300" opacity=".35"/>
  <g stroke="#6b440c">${inJar(coins).map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.5" transform="rotate(${((i * 47) % 50) - 25} ${x} ${y})" fill="${i % 2 ? '#e4b554' : '#c99534'}"/>`).join('')}</g>
  <path d="M14 16h42v6c6 4 8 8 8 13v27c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z" fill="url(#jar-glass)" stroke="var(--glass, #e9fff8)" stroke-opacity=".7" stroke-width="2"/>
  <rect x="11" y="9" width="48" height="9" rx="4" fill="#dff5ec" fill-opacity=".4" stroke="var(--glass, #f3fffb)" stroke-opacity=".8"/><path d="M13 34v26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`);

export const cup = () => drawn('cup', '0 0 120 124', own() ? own().cup() : `<ellipse cx="64" cy="117" rx="44" ry="7" fill="#0c0300" opacity=".35"/>
  <g stroke="#5e3c09" stroke-width="1.5"><path d="M28 22C4 18 6 58 38 60M92 22c24-4 22 36-10 38" fill="none" stroke="#a87824" stroke-width="8"/>
  <path d="M26 10h68c0 36-8 60-28 64v14h-12V74C34 70 26 46 26 10z" fill="url(#cup-gold)"/><ellipse cx="60" cy="10" rx="34" ry="6" fill="#8d6019"/>
  <path d="M42 88h36l4 10H38z" fill="url(#cup-gold)"/><path d="M32 98h56v16H32z" fill="#4a2412"/></g>
  <path d="M36 20c0 22 4 38 11 46" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  <path transform="translate(47 26) scale(1.1)" fill="#4a2e06" d="M3 19 2 7l6 5 4-8 4 8 6-5-1 12z"/>`);
