// A player's badge: their colour with an icon, or their initial. Colours are one each; icons can repeat.
import { html, svg } from 'lit-html';
import { unsafeSVG } from 'lit-html/directives/unsafe-svg.js';
import { iconShape } from '../art/icons.js';
import { pawn } from '../art/pieces.js';
import { look } from './paper.js';

export const iconArt = (icon) => iconShape(icon) && html`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${unsafeSVG(iconShape(icon))}</svg>`;


/** A player's piece: a coloured disc, or a wooden pawn in the pub board game style. */
const PIECES = {
  pub: ({ name, hex, icon }) => html`<i class="dot pawn">${pawn(hex, iconShape(icon) ? svg`<g transform="translate(19.5 9.5) scale(.88)" fill="currentColor">${unsafeSVG(iconShape(icon))}</g>`
    : svg`<text x="30" y="28" text-anchor="middle" font-size="21" fill="currentColor">${name[0]}</text>`)}</i>`,
};
const disc = ({ name, hex, icon }) => html`<i class="dot" style="background:${hex}">${iconArt(icon) || name[0]}</i>`;
export const badge = (player) => (PIECES[look()] ?? disc)(player);
