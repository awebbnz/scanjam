// The pigs in a race: the pig every style already has, on its feet and facing the finish, with a racing cloth over its back.
// The cloths are only ever black and cream, because every colour already belongs to a player: a pattern and a number tell them apart.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/look.js';
import { pigSVG } from './pigs.js';

const COATS = ['pink', 'peach', 'pink', 'peach']; // a second clue: the coat changes from one lane to the next
export const DARK = '#17120f', PALE = '#fffaf0';
export const CLOTH = 'M4 6C24 0 48 0 68 6C74 30 74 56 69 82C48 88 24 88 3 82C-1 56-1 30 4 6Z'; // in a 72 by 88 box
/** Shared by every cloth, so hangPieces() puts one copy on the page. */
export const CLOTH_DEFS = `<clipPath id="cloth-shape"><path d="${CLOTH}"/></clipPath>`;
const STRIPES = `<path d="M-10 14H80M-10 34H80M-10 54H80M-10 74H80" stroke="${DARK}" stroke-width="9"/>`, HALVES = `<path d="M36 -4H80V94H36Z" fill="${DARK}"/>`;

/** A racing cloth. The first is cream, then striped, half and half, and black. */
export const cloth = (i, neon = look() === 'neon') => {
  const dark = i === 3, busy = i === 1 || i === 2; // a busy one has its number in a circle
  return `<path d="${CLOTH}" fill="${dark ? DARK : PALE}"/><g clip-path="url(#cloth-shape)">${i === 1 ? STRIPES : i === 2 ? HALVES : ''}</g>
    ${dark ? `<path d="${CLOTH}" fill="none" stroke="${DARK}" stroke-width="7"/>` : ''}<path d="${CLOTH}" fill="none" stroke="${neon ? '#fff' : dark ? PALE : DARK}" stroke-width="${neon ? 3 : 4}"/>
    ${busy ? `<circle cx="36" cy="44" r="27" fill="${PALE}" stroke="${DARK}" stroke-width="3"/>` : ''}
    <text x="36" y="${busy ? 61 : 66}" text-anchor="middle" font-size="${busy ? 48 : 62}" font-weight="900" fill="${dark ? PALE : DARK}" stroke="none" style="font-family:'Nunito Variable',sans-serif;letter-spacing:0;text-shadow:none">${i + 1}</text>`;
};
const CHEQUERS = Array.from({ length: 12 }, (_, i) => (((i % 4) + Math.floor(i / 4)) % 2 ? '' : `<path d="M${(i % 4) * 13} ${Math.floor(i / 4) * 13}h13v13h-13z"/>`)).join('');
/** The flag at the finish, for the cover. */
const flag = `<g transform="translate(214 -34) rotate(8)"><path d="M0 0V176" stroke="${DARK}" stroke-width="11" stroke-linecap="round"/><path d="M0 2V174" stroke="#d9a63f" stroke-width="5" stroke-linecap="round"/><g transform="translate(-54 0)"><path d="M0 0h52v39h-52z" fill="${PALE}" stroke="${DARK}" stroke-width="6" stroke-linejoin="round"/><g fill="${DARK}">${CHEQUERS}</g></g></g>`;
/** The pig is turned round but its cloth isn't, so the number reads. */
const running = (i, style = look()) => `<g transform="translate(200 0) scale(-1 1)">${pigSVG('feet', COATS[i], 'x="-10" y="-30" width="220" height="190"', style)}</g><g transform="translate(62 46) scale(.93 .95)">${cloth(i, style === 'neon')}</g>`;

/** One of the four, from 0. */
export const racer = (i, cls = '') => html`<span class="racer ${cls}">${unsafeHTML(`<svg viewBox="-10 -30 220 190" aria-hidden="true">${running(i)}</svg>`)}</span>`;
/** A cloth by itself, to say which pig is meant. */
export const clothOf = (i) => html`${unsafeHTML(`<svg class="cloth" viewBox="-4 -4 80 96" aria-hidden="true">${cloth(i)}</svg>`)}`;
/** The picture in the game list. */
export const raceCover = () => `<svg viewBox="-12 -48 240 210" aria-hidden="true">${flag}${running(0)}</svg>`;
