import { look } from '../ui/paper.js';
import { courtPig } from './court-pigs.js';
import { paperPig } from './paper-pigs.js';
import { woodPig } from './wood-pigs.js';

// Pig artwork. One pig, drawn once, then posed. Every pose sits on y=150 in a 200x160 box.
const INK = '#2a1230';

const profile = (c, eye) => `
  <path d="M168 66q22-4 16-18t-14-2 14 10" fill="none" stroke="${c.dark}" stroke-width="7" stroke-linecap="round"/>
  <g fill="${c.dark}"><rect x="82" y="96" width="20" height="46" rx="8"/><rect x="146" y="96" width="20" height="46" rx="8"/></g>
  <rect x="38" y="30" width="138" height="88" rx="44" fill="${c.base}"/>
  <g fill="${c.base}"><rect x="64" y="96" width="21" height="54" rx="8"/><rect x="128" y="96" width="21" height="54" rx="8"/></g>
  <g fill="${INK}"><path d="M64 138h21v4a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z"/><path d="M128 138h21v4a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z"/></g>
  <circle cx="54" cy="66" r="36" fill="${c.base}"/>
  <path d="M58 40q2-26 26-28 6 24-8 38z" fill="${c.dark}"/>
  <rect x="6" y="60" width="26" height="32" rx="12" fill="${c.dark}"/>
  <g fill="${INK}"><ellipse cx="14" cy="76" rx="3" ry="5"/><ellipse cx="24" cy="76" rx="3" ry="5"/></g>${eye}`;

const open = `<circle cx="46" cy="56" r="6" fill="${INK}"/><circle cx="44" cy="54" r="2" fill="#fff"/>`;
const squint = `<path d="M38 60q8-10 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;

const flank = (c, spot) => `
  <path d="M174 104q20-2 16-16t-14-2 12 10" fill="none" stroke="${c.dark}" stroke-width="7" stroke-linecap="round"/>
  <rect x="44" y="68" width="136" height="82" rx="41" fill="${c.base}"/>
  ${spot ? `<circle cx="122" cy="92" r="15" fill="${INK}"/>` : ''}
  ${[106, 128, 150, 170].map((x) => `<rect x="${x - 10}" y="118" width="20" height="28" rx="10" fill="${c.dark}"/><circle cx="${x}" cy="138" r="8" fill="${INK}"/>`).join('')}
  <circle cx="54" cy="112" r="38" fill="${c.base}"/>
  <path d="M28 88q-14-18-2-32 20 6 22 24z" fill="${c.dark}"/><path d="M62 78q4-22 24-22 6 20-8 34z" fill="${c.dark}"/>
  <rect x="32" y="110" width="40" height="27" rx="13" fill="${c.dark}"/>
  <g fill="${INK}"><ellipse cx="45" cy="123" rx="4" ry="5"/><ellipse cx="59" cy="123" rx="4" ry="5"/></g>
  <path d="M29 102q6 6 12 0M63 102q6 6 12 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;

export const PIG_COLOURS = {
  pink: { base: '#ff9ebd', dark: '#f0668f' },
  peach: { base: '#ffc19a', dark: '#f28a4e' },
};

const STYLED = { pop: paperPig, pub: woodPig, cards: courtPig }; // every other style uses the plain pig below

export function pigSVG(pose, colour = 'pink', attrs = 'width="100%"', style = look()) {
  if (STYLED[style]) return STYLED[style](pose, colour, attrs);
  const c = PIG_COLOURS[colour];
  const art = {
    sideSpot: () => flank(c, true),
    sidePlain: () => flank(c, false),
    back: () => `<g transform="matrix(1 0 0 -1 0 180)">${profile(c, squint)}</g>`,
    feet: () => profile(c, open),
    nose: () => `<g transform="translate(14 -2) rotate(-42 100 80) scale(.92)">${profile(c, open)}</g>`,
    cheek: () => `<g transform="translate(14 0) rotate(-128 100 80) scale(.88)">${profile(c, squint)}</g>`,
  }[pose]();
  return `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true"><ellipse cx="102" cy="150" rx="82" ry="9" fill="#000" opacity=".16"/>${art}</svg>`;
}
