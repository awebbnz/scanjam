// Pig artwork. One pig, drawn once, then posed. Every pose sits on y=150 in a 200x160 box.
// The pop art look (pop.css) draws the same shapes twice: once swollen in ink, then in colour on top.
const INK = '#2a1230';

const profile = (c, eye) => `
  <path class="tail" d="M168 66q22-4 16-18t-14-2 14 10" fill="none" style="stroke:${c.dark}" stroke-width="7" stroke-linecap="round"/>
  <g style="fill:${c.dark}"><rect x="82" y="96" width="20" height="46" rx="8"/><rect x="146" y="96" width="20" height="46" rx="8"/></g>
  <rect x="38" y="30" width="138" height="88" rx="44" style="fill:${c.base}"/>
  <g style="fill:${c.base}"><rect x="64" y="96" width="21" height="54" rx="8"/><rect x="128" y="96" width="21" height="54" rx="8"/></g>
  <g fill="${INK}"><path d="M64 138h21v4a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z"/><path d="M128 138h21v4a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z"/></g>
  <rect class="dotty" x="60" y="80" width="108" height="36" rx="18" fill="url(#halftone)"/>
  <circle cx="54" cy="66" r="36" style="fill:${c.base}"/>
  <path class="line" d="M58 40q2-26 26-28 6 24-8 38z" style="fill:${c.dark}"/>
  <rect class="line" x="6" y="60" width="26" height="32" rx="12" style="fill:${c.dark}"/>
  <g fill="${INK}"><ellipse cx="14" cy="76" rx="3" ry="5"/><ellipse cx="24" cy="76" rx="3" ry="5"/></g>${eye}`;

const open = `<circle cx="46" cy="56" r="6" fill="${INK}"/><circle cx="44" cy="54" r="2" fill="#fff"/>`;
const squint = `<path d="M38 60q8-10 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;

const flank = (c, spot) => `
  <path class="tail" d="M174 104q20-2 16-16t-14-2 12 10" fill="none" style="stroke:${c.dark}" stroke-width="7" stroke-linecap="round"/>
  <rect x="44" y="68" width="136" height="82" rx="41" style="fill:${c.base}"/>
  ${spot ? `<circle cx="122" cy="92" r="15" fill="${INK}"/>` : ''}
  ${[106, 128, 150, 170].map((x) => `<rect x="${x - 10}" y="118" width="20" height="28" rx="10" style="fill:${c.dark}"/><circle cx="${x}" cy="138" r="8" fill="${INK}"/>`).join('')}
  <rect class="dotty" x="70" y="72" width="100" height="30" rx="15" fill="url(#halftone)"/>
  <circle cx="54" cy="112" r="38" style="fill:${c.base}"/>
  <path class="line" d="M28 88q-14-18-2-32 20 6 22 24z" style="fill:${c.dark}"/><path class="line" d="M62 78q4-22 24-22 6 20-8 34z" style="fill:${c.dark}"/>
  <rect class="line" x="32" y="110" width="40" height="27" rx="13" style="fill:${c.dark}"/>
  <g fill="${INK}"><ellipse cx="45" cy="123" rx="4" ry="5"/><ellipse cx="59" cy="123" rx="4" ry="5"/></g>
  <path d="M29 102q6 6 12 0M63 102q6 6 12 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;

// Set in CSS, so each look can have its own.
const colours = (name) => ({ base: `var(--${name}-base)`, dark: `var(--${name}-dark)` });

// Little marks around the pig, used by the pop art look.
const TICKS = '<g class="ticks"><path d="M4 8q4-14 16-20M-10-2q4-14 14-22M186 6q-3-14-14-20M202-2q-4-15-15-23"/></g>';

export function pigSVG(pose, colour = 'pink', attrs = 'width="100%"') {
  const c = colours(colour);
  const art = {
    sideSpot: () => flank(c, true),
    sidePlain: () => flank(c, false),
    back: () => `<g transform="matrix(1 0 0 -1 0 180)">${profile(c, squint)}</g>`,
    feet: () => profile(c, open),
    nose: () => `<g transform="translate(14 -2) rotate(-42 100 80) scale(.92)">${profile(c, open)}</g>`,
    cheek: () => `<g transform="translate(14 0) rotate(-128 100 80) scale(.88)">${profile(c, squint)}</g>`,
  }[pose]();
  return `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true"><ellipse class="shadow" cx="102" cy="150" rx="82" ry="9" fill="#000" opacity=".16"/>${TICKS}<g class="ink">${art}</g>${art}</svg>`;
}
