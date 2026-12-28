// A player's badge: their colour with an icon, or their initial. Colours are one each; icons can repeat.
import { html, svg } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { unsafeSVG } from 'lit-html/directives/unsafe-svg.js';
import { comicPiece } from '../art/comic-pieces.js';
import { courtCard } from '../art/court-pieces.js';
import { miniature } from '../art/gilt.js';
import { iconShape } from '../art/icons.js';
import { pawn } from '../art/table.js';
import { lamp } from '../art/tubes.js';
import { look } from './look.js';

export const iconArt = (icon) => iconShape(icon) && html`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${unsafeSVG(iconShape(icon))}</svg>`;


const LETTERS = { '&': '&amp;', '<': '&lt;' }; // a name can start with anything
/** A player's piece, in the styles that don't use a plain disc: a comic badge, a turned pawn, a small card, a painted miniature, or a ring of neon. */
const PIECES = {
  pop: ({ name, hex, icon }) => html`<i class="dot comic">${unsafeHTML(comicPiece(hex, iconShape(icon) ? `<svg x="18.500" y="18.500" width="23" height="23" viewBox="0 0 24 24" fill="#111" color="#111">${iconShape(icon)}</svg>`
    : `<text x="30" y="39.500" text-anchor="middle" font-size="26" fill="#111" style="font-family:var(--display)">${LETTERS[name[0]] ?? name[0]}</text>`))}</i>`,
  pub: ({ name, hex, icon }) => html`<i class="dot pawn">${pawn(hex, iconShape(icon) ? svg`<g transform="translate(18 9.5)" fill="currentColor">${unsafeSVG(iconShape(icon))}</g>`
    : svg`<text x="30" y="29" text-anchor="middle" font-size="23" fill="currentColor">${name[0]}</text>`)}</i>`,
  cards: ({ name, hex, icon }) => html`<i class="dot mini">${unsafeHTML(courtCard(hex, iconShape(icon) ?? `<text x="12" y="20.500" text-anchor="middle" font-size="24" style="font-family:var(--display)">${LETTERS[name[0]] ?? name[0]}</text>`))}</i>`,
  neon: ({ name, hex, icon }) => html`<i class="dot lamp" style="--who:${hex}">${unsafeHTML(lamp(hex, iconShape(icon) ?? `<text x="12" y="21" text-anchor="middle" font-size="25" style="font-family:var(--display)">${LETTERS[name[0]] ?? name[0]}</text>`))}</i>`,
  wall: ({ name, hex, icon }) => html`<i class="dot oval">${unsafeHTML(miniature(hex, iconShape(icon) ?? `<text x="12" y="21" text-anchor="middle" font-size="27" style="font-family:var(--display)">${LETTERS[name[0]] ?? name[0]}</text>`))}</i>`,
};
const disc = ({ name, hex, icon }) => html`<i class="dot" style="background:${hex}">${iconArt(icon) || name[0]}</i>`;
export const badge = (player) => (PIECES[look()] ?? disc)(player);
