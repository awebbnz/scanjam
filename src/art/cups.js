// An upturned cup in a player's colour with their icon on it, for hiding coins under. When it lifts,
// the coins are in a row on the table. One drawing, finished differently for each style.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/paper.js';
import { GOLD, INK, outline, PAPER, pip, RED } from './court.js';
import { flatHider, flatMoney } from './flat.js';
import { iconShape } from './icons.js';

const BODY = '<path d="M31 22Q32 16 38 16H62Q68 16 69 22L77 76H23Z"/><rect x="18" y="74" width="64" height="12" rx="6"/>';
/** Shared by every cup, so hangPieces() puts one copy on the page. */
export const CUP_DEFS = `<clipPath id="cup-shape">${BODY}</clipPath>
  <linearGradient id="cup-light" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="80" y2="0"><stop offset="0" stop-color="#1a0600" stop-opacity=".35"/><stop offset=".28" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0600" stop-opacity=".6"/></linearGradient>
  <radialGradient id="cup-coin" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffdc73"/><stop offset="1" stop-color="#c98a1c"/></radialGradient>`;

const LETTERS = { '&': '&amp;', '<': '&lt;' }; // a name can start with anything
const STYLES = { // coin is its edge and its face. rim keeps it clear of whatever is behind
  pop: { ink: '#111', width: 4, paper: true, coin: ['#ff8a1f', '#ffe500'], rim: '#fff' },
  pub: { ink: '#24120a', width: 2.5, varnish: true, coin: ['url(#cup-coin)', 'none'], ring: '#8d5c14', rim: '#24120a' },
  plain: { flat: true },
  cards: { ink: INK, width: 2.4, court: true },
};

const courtCoin = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="${GOLD}" ${outline(2.2)}/><circle cx="${x}" cy="${y}" r="${r - 2}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-dasharray="2 2"/>${pip('diamond', x - r * 0.55, y - r * 0.55, r * 1.1, RED)}`;
function coin(s, x, y, r) {
  if (s.flat) return flatMoney(x, y, r);
  if (s.court) return courtCoin(x, y, r);
  const { ink, coin: [edge, face], ring = 'none', rim, varnish } = s;
  return `${varnish ? `<ellipse cx="${x + 2}" cy="${y + 4}" rx="${r + 2}" ry="${r + 1}" fill="#0c0300" opacity=".45"/>` : ''}
    <circle cx="${x}" cy="${y}" r="${r + 3.5}" fill="${rim}"/><circle cx="${x}" cy="${y}" r="${r + 1.2}" fill="${ink}"/><circle cx="${x}" cy="${y}" r="${r - 1}" fill="${edge}"/>
    <circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="${face}" stroke="${ring}" stroke-width="1.6"/>
    <path d="M${x - r * 0.5} ${y - r * 0.12}A${r * 0.52} ${r * 0.52} 0 0 1 ${x - r * 0.02} ${y - r * 0.52}" fill="none" stroke="#fff" stroke-width="${r * 0.17}" stroke-linecap="round"/>`;
}

function drawCup(s, { hex, icon, name }) {
  const edge = (colour, width, more = '') => `<g fill="${colour}" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${more}>${BODY}</g>`;
  const shape = iconShape(icon) ?? `<text x="12" y="20.5" text-anchor="middle" font-size="24" style="font-family:var(--display)">${LETTERS[name[0]] ?? name[0]}</text>`;
  if (s.flat) return flatHider(hex, shape);
  if (s.court) {
    return `${edge(s.ink, s.width * 2)}<g fill="${hex}">${BODY}</g><path d="M31 22Q32 16 38 16H44L34 76H23Z" fill="url(#court-fine)" opacity=".7"/><rect x="18" y="74" width="64" height="12" rx="6" fill="${GOLD}" stroke="${INK}" stroke-width="${s.width}"/>
      <circle cx="50" cy="46" r="18.500" fill="${PAPER}" stroke="${INK}" stroke-width="${s.width}"/><svg x="37" y="33" width="26" height="26" viewBox="0 0 24 24" fill="${s.ink}" color="${s.ink}">${shape}</svg>`;
  }
  return `${s.paper ? edge('#1e0019', 16, 'opacity=".22" transform="translate(2.5 4)"') + edge('#fff', 16) : ''}${edge(s.ink, s.width * 2)}<g fill="${hex}">${BODY}</g>${
    s.varnish ? '<rect width="100" height="100" fill="url(#cup-light)" clip-path="url(#cup-shape)"/>' : ''}
    <path d="M24 74H76" stroke="${s.ink}" stroke-width="${s.width * 0.85}"/><path d="M37 27L32 63" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${s.varnish ? 0.45 : 0.8}"/>
    <svg x="34" y="30" width="32" height="32" viewBox="0 0 24 24" fill="${s.ink}" color="${s.ink}">${shape}</svg>`;
}

const PLACES = [[], [50], [33, 67], [18, 50, 82]];
const NONE = '<ellipse cx="50" cy="82" rx="26" ry="9" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="7 6" opacity=".75"/>';
/** A player's cup. coins is null while it's down, then how many were under it. */
export function cup(player, coins = null) {
  const s = STYLES[look()] ?? STYLES.plain;
  const at = coins === null ? 'translate(-8 -10) scale(1.16)' : 'translate(4 -12) rotate(10 50 50) scale(.68)';
  return html`${unsafeHTML(`<svg class="hider" viewBox="-4 -6 108 110" aria-hidden="true"><g class="${coins === null ? '' : 'lid'}" transform="${at}">${drawCup(s, player)}</g>${
    coins === null ? '' : coins ? PLACES[coins].map((x) => coin(s, x, 78, 13)).join('') : NONE}</svg>`)}`;
}
/** Just the coins, for choosing how many to hide. */
export const fewCoins = (n) => html`${unsafeHTML(`<svg viewBox="0 0 64 56" aria-hidden="true">${
  n ? [[], [[32, 28]], [[17, 28], [47, 28]], [[17, 40], [47, 40], [32, 16]]][n].map(([x, y]) => coin(STYLES[look()] ?? STYLES.plain, x, y, 12)).join('')
    : '<circle cx="32" cy="28" r="13" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4.5" opacity=".6"/>'}</svg>`)}`;
