// A player's badge: their colour with an icon, or their initial. Colours are one each; icons can repeat.
import { html, svg } from 'lit-html';
import { unsafeSVG } from 'lit-html/directives/unsafe-svg.js';
import { pawn } from '../art/pieces.js';
import { ICONS } from '../profile.js';
import { look } from './paper.js';

// Drawn in the text colour inside a 24 by 24 box.
const ART = {
  Pint: '<path d="M6 4h11l-1.3 17H7.3z" /><path d="M6.5 9h10" stroke="#fff" stroke-width="1.8"/>',
  Crown: '<path d="M3 19 2 7l6 5 4-8 4 8 6-5-1 12z"/>',
  Star: '<path d="m12 2 3 6.7 7.2.800-5.4 4.9 1.5 7.2L12 18l-6.3 3.6 1.5-7.2L1.8 9.5 9 8.7z"/>',
  Heart: '<path d="M12 21C4 15 2 11.5 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3.5-2 7-10 13z"/>',
  Dartboard: '<g fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.4"/></g><circle cx="12" cy="12" r="2.4"/>',
  Clover: '<circle cx="12" cy="7" r="4.6"/><circle cx="7" cy="13" r="4.6"/><circle cx="17" cy="13" r="4.6"/><path d="M11 12h2l1.5 10h-5z"/>',
  Bolt: '<path d="M14 1 4 14h6l-2 9L20 9h-7z"/>',
};
export const iconArt = (icon) => ART[ICONS[icon]] && html`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${unsafeSVG(ART[ICONS[icon]])}</svg>`;


/** A player's piece: a coloured disc, or a wooden pawn in the pub board game style. */
const PIECES = {
  pub: ({ name, hex, icon }) => html`<i class="dot pawn">${pawn(hex, ART[ICONS[icon]] ? svg`<g transform="translate(19.5 9.5) scale(.88)" fill="currentColor">${unsafeSVG(ART[ICONS[icon]])}</g>`
    : svg`<text x="30" y="28" text-anchor="middle" font-size="21" fill="currentColor">${name[0]}</text>`)}</i>`,
};
const disc = ({ name, hex, icon }) => html`<i class="dot" style="background:${hex}">${iconArt(icon) || name[0]}</i>`;
export const badge = (player) => (PIECES[look()] ?? disc)(player);
