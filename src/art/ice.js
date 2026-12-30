// A pig skidding over rings painted on ice: the cover of Pigs on Ice. The pig is the one each style already has.
import { look } from '../ui/look.js';
import { pigSVG } from './pigs.js';

const INK = '#111';
const oval = (rx, colour, edge = INK) => `<ellipse cx="104" cy="126" rx="${rx}" ry="${rx * 0.3}" fill="${colour}" stroke="${edge}" stroke-width="4"/>`;
/** Ice seen from the side, with its rings. */
const ice = `<path d="M-14 126v12c0 20 53 36 118 36s118-16 118-36v-12z" fill="#33bdf7" stroke="${INK}" stroke-width="4"/>${oval(118, '#e9fbff')}${oval(84, '#ffe500')}${oval(54, '#ff8a00')}${oval(26, '#f0242e')}`;
const speed = `<path d="M206 40H236M214 62H246M204 84H232" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
export const iceCover = (style = look()) => `<svg viewBox="-20 -40 270 220" aria-hidden="true">${ice}${speed}<g transform="rotate(7 100 130)">${pigSVG('feet', 'pink', 'x="6" y="-36" width="190" height="166"', style)}</g></svg>`;
