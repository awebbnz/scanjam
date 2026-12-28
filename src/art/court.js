// Deck of cards: what every drawing in this style shares. Four flat inks, black outlines and hatched
// shadows, like the court cards in a pack. The pigs, pieces and pictures are in the court-*.js files.
export const INK = '#17120f', RED = '#c4162c', GOLD = '#f2b829', BLUE = '#1f4f96', PAPER = '#fff6e2';
export const outline = (width = 2.6) => `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

const PIPS = {
  heart: 'M12 21C4 15 2 11.5 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3.5-2 7-10 13z',
  diamond: 'M12 1.5 20 12 12 22.5 4 12z',
  club: 'M12 2.5a4.6 4.6 0 0 1 3.8 7.2A4.6 4.6 0 1 1 13.2 16l1.6 5.5H9.2L10.8 16a4.6 4.6 0 1 1-2.6-6.3A4.6 4.6 0 0 1 12 2.5z',
  spade: 'M12 1.5C15 6 21 9.5 21 14a4.5 4.5 0 0 1-7.8 3l1.6 5H9.2l1.6-5A4.5 4.5 0 0 1 3 14C3 9.5 9 6 12 1.5z',
};
export const pip = (suit, x = 0, y = 0, size = 24, fill = 'currentColor') => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}"><path d="${PIPS[suit]}"/></svg>`;

const hatch = (id, colour, gap, turn) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><path d="M0 0H${gap}" stroke="${colour}" stroke-width="1.1"/></pattern>`;
/** Shared by every drawing, so hangPieces() puts one copy on the page. */
export const COURT_DEFS = hatch('court-shade', INK, 3.2, 45) + hatch('court-gilt', GOLD, 5, -45) + hatch('court-fine', INK, 2.4, 45);
export const SHADE = 'url(#court-shade)', GILT = 'url(#court-gilt)', FINE = 'url(#court-fine)';

export const crown = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0 22-3 2 9 12 16-4 23 12 35 2 32 22Z" fill="${GOLD}" ${outline()}/><path d="M0 22H32V28H0Z" fill="${RED}" ${outline()}/><circle cx="16" cy="-5" r="3" fill="${RED}" ${outline()}/></g>`;

const image = (box, art, more = '') => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${more}>${art}</svg>`)}")`;
const BACKS = { red: ['#b3142b', '#f7e9d2'], green: ['#0f5a45', '#f1ead2'], blue: ['#1d3f78', '#eef0e6'], gold: ['#b5811c', '#fff3d0'], black: ['#26211f', '#e9dcc0'] };
/** The back of a pack: engraved lattice, rosettes and suits on one flat colour. It tiles. */
function back([ground, line]) {
  const petals = Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-8.5" rx="2.6" ry="6" transform="rotate(${i * 30})"/>`).join('');
  const rosette = ([x, y]) => `<g transform="translate(${x} ${y})"><circle r="17" fill="${ground}"/><circle r="16"/><circle r="13.8" stroke-dasharray="1.5 1.8"/>${petals}<circle r="2.5" fill="${line}"/></g>`;
  const suits = [['heart', 35, -7], ['heart', 35, 77], ['spade', -7, 35], ['spade', 77, 35]].map(([suit, x, y]) => pip(suit, x, y, 14, line)).join('');
  return image('0 0 84 84', `<rect width="84" height="84" fill="${ground}"/><g fill="none" stroke="${line}" stroke-width=".9">
    ${[-4, 0, 4].map((d) => `<path d="M${d} 0L${84 + d} 84M${84 + d} 0L${d} 84" ${d ? 'opacity=".6"' : ''}/>`).join('')}
    <circle cx="42" cy="0" r="12"/><circle cx="42" cy="84" r="12"/><circle cx="0" cy="42" r="12"/><circle cx="84" cy="42" r="12"/>${[[42, 42], [0, 0], [84, 0], [0, 84], [84, 84]].map(rosette).join('')}</g>${suits}`, 'width="84" height="84"');
}
const CURL = `<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset=".05" stop-color="#d8cbb0"/><stop offset=".2" stop-color="#fffdf6"/><stop offset=".34" stop-color="#f3ead6"/><stop offset=".45" stop-color="#b7a888"/><stop offset=".5" stop-color="#8d7e60"/></linearGradient>
  <path d="M0 40C6 28 5.5 13 1 1C13 5.5 28 6 40 0Z" fill="#3a2508" opacity=".22"/><path d="M0 40C8 30 8 15 4 4C15 8 30 8 40 0Z" fill="url(#c)" stroke="#a3936f" stroke-width=".6"/>`;

/** Hands the artwork to cards.css as custom properties. Called once, at the start. */
export function hangCards() {
  const put = (name, value) => document.documentElement.style.setProperty(`--${name}`, value);
  for (const [name, inks] of Object.entries(BACKS)) put(`back-${name}`, back(inks));
  for (const suit of Object.keys(PIPS)) put(`pip-${suit}`, image('0 0 24 24', pip(suit, 0, 0, 24, suit === 'heart' || suit === 'diamond' ? '#bd1a30' : INK)));
  put('linen', image('0 0 5 5', '<path d="M0 .5H5M.5 0V5" stroke="#6b4a1e" stroke-opacity=".075"/><path d="M0 3H5M3 0V5" stroke="#fff" stroke-opacity=".5"/>', 'width="5" height="5"'));
  put('curl', image('0 0 40 40', CURL));
}
