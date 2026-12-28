// Pig Racing's drawings, for the mock-ups. When the game is built, this moves to src/art/racers.js.
// A racer is the pig every style already has, on its feet, with a racing cloth over its back. The cloths are only ever
// black and cream, because every colour already belongs to a player: a pattern and a number tell them apart.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { pigSVG } from '/src/art/pigs.js';
import { look } from '/src/ui/look.js';

export const PIGS = ['Pickle', 'Gravy', 'Biscuit', 'Crumpet'];
const BODIES = ['pink', 'peach', 'pink', 'peach']; // a second clue: the coat changes from one lane to the next
const DARK = '#17120f', PALE = '#fffaf0';
const PATTERNS = [
  () => '',
  () => `<path d="M-10 14H80M-10 34H80M-10 54H80M-10 74H80" stroke="${DARK}" stroke-width="9"/>`,
  () => `<path d="M36 -4H80V94H36Z" fill="${DARK}"/>`,
  () => '',
];
const SHAPE = 'M4 6C24 0 48 0 68 6C74 30 74 56 69 82C48 88 24 88 3 82C-1 56-1 30 4 6Z';
/** The cloth in a 72 by 88 box. The first is cream, the last is black. */
export const cloth = (i) => {
  const ground = i === 3 ? DARK : PALE, neon = look() === 'neon';
  return `<clipPath id="cloth-shape"><path d="${SHAPE}"/></clipPath><path d="${SHAPE}" fill="${ground}"/><g clip-path="url(#cloth-shape)">${PATTERNS[i]()}</g>
    <path d="${SHAPE}" fill="none" stroke="${neon ? '#fff' : i === 3 ? PALE : DARK}" stroke-width="${neon ? 3 : 4}"/>${i === 3 ? `<path d="${SHAPE}" fill="none" stroke="${DARK}" stroke-width="1.5" transform="translate(-1.500 -1.500) scale(1.042)"/>` : ''}
    ${i === 1 || i === 2 ? `<circle cx="36" cy="44" r="27" fill="${PALE}" stroke="${DARK}" stroke-width="3"/>` : ''}
    <text x="36" y="${i % 3 ? 61 : 66}" text-anchor="middle" font-size="${i % 3 ? 48 : 62}" font-weight="900" fill="${i === 3 ? PALE : DARK}" stroke="none" style="font-family:'Nunito Variable',sans-serif;letter-spacing:0">${i + 1}</text>`;
};
/** A pig facing the finish, on the right. The pig is turned round but its cloth isn't, so the number reads. */
export const racer = (i, cls = '') => html`<span class="racer ${cls}">${unsafeHTML(`<svg viewBox="-10 -30 220 190" aria-hidden="true" style="display:block;overflow:visible"><g transform="translate(200 0) scale(-1 1)"><svg x="-10" y="-30" width="220" height="190" viewBox="-10 -30 220 190" style="overflow:visible">${pigSVG('feet', BODIES[i], 'x="-10" y="-30" width="220" height="190"')}</svg></g>
  <g transform="translate(62 46) scale(.93 .95)">${cloth(i)}</g></svg>`)}</span>`;
/** The cloth by itself, for a lane or a button. */
export const tag = (i) => html`${unsafeHTML(`<svg class="tag-cloth" viewBox="-4 -4 80 96" aria-hidden="true">${cloth(i)}</svg>`)}`;
export { DARK, PALE };
