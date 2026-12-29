// The two arrows on Higher / Lower's cover. One outline, finished differently for each style.
import { look } from '../ui/look.js';
import { DOWN, UP } from './arrow-shape.js';
import { GOLD, INK as COURT_INK, PAPER, RED as COURT_RED } from './court.js';

const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (ink, width) => (width ? `stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"` : '');
const pig = (skin, muzzle, ink, width) => path(`${UP.ears}Z`, skin, line(ink, width)) + path(UP.head, skin, line(ink, width)) + path(UP.muzzle, muzzle, line(ink, width)) + [...UP.eyes, ...UP.nostrils].map((d) => path(d, ink)).join('');
const under = (dx, dy, colour, width = 0) => `<g transform="translate(${dx} ${dy})">${path(DOWN.body, colour, line(colour, width))}${path(UP.body, colour, line(colour, width))}</g>`;

const STYLES = {
  pop: () => under(6, 6, '#111', 7) + path(DOWN.body, '#f0242e', line('#111', 6)) + path(UP.body, '#ffe500', line('#111', 6)) + pig('#ff8fc0', '#ffd0e4', '#111', 4),
  cards: () => path(DOWN.body, COURT_INK, line(COURT_INK, 3)) + path(UP.body, COURT_RED, line(COURT_INK, 3)) + `<g transform="translate(72 68) scale(.87) translate(-72 -68)">${path(UP.body, 'none', line(GOLD, 1.8))}</g>` + pig('#f2b5a7', PAPER, COURT_INK, 2.6),
  plain: () => under(0, 5, '#cfc3d4') + path(DOWN.body, '#fff') + path(UP.body, '#5b3fc4') + pig('#ff9dbd', '#ffc9dc', '#2a1230', 0),
};
export const arrows = () => `<svg class="hilo-arrows" viewBox="4 2 196 134" aria-hidden="true">${(STYLES[look()] ?? STYLES.plain)()}</svg>`;
