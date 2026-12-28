// A player's badge: their colour with an icon, or their initial. Colours are one each; icons can repeat.
import { html, svg } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { unsafeSVG } from 'lit-html/directives/unsafe-svg.js';
import { courtCard } from '../art/court-pieces.js';
import { iconShape } from '../art/icons.js';
import { pawn } from '../art/pieces.js';
import { look } from './paper.js';

export const iconArt = (icon) => iconShape(icon) && html`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${unsafeSVG(iconShape(icon))}</svg>`;


const LETTERS = { '&': '&amp;', '<': '&lt;' }; // a name can start with anything
/** A player's piece, in the styles that don't use a coloured disc: a wooden pawn, or a small card. */
const PIECES = {
  pub: ({ name, hex, icon }) => html`<i class="dot pawn">${pawn(hex, iconShape(icon) ? svg`<g transform="translate(19.5 9.5) scale(.88)" fill="currentColor">${unsafeSVG(iconShape(icon))}</g>`
    : svg`<text x="30" y="28" text-anchor="middle" font-size="21" fill="currentColor">${name[0]}</text>`)}</i>`,
  cards: ({ name, hex, icon }) => html`<i class="dot mini">${unsafeHTML(courtCard(hex, iconShape(icon) ?? `<text x="12" y="20.500" text-anchor="middle" font-size="24" style="font-family:var(--display)">${LETTERS[name[0]] ?? name[0]}</text>`))}</i>`,
};
const disc = ({ name, hex, icon }) => html`<i class="dot" style="background:${hex}">${iconArt(icon) || name[0]}</i>`;
export const badge = (player) => (PIECES[look()] ?? disc)(player);
