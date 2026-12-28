// The visual styles. The host picks one for the pub, and every phone follows.
// To add one, see docs/THEMES.md. Styling hangs off <html data-look="id">.
import { hangComic } from './art/comic.js';
import { hangCards } from './art/court.js';
import { readyPortrait } from './art/gilt.js';
import { hangPieces } from './art/pieces.js';
import { hangTable, readyMedal } from './art/table.js';

export const THEMES = [
  { id: 'pop', name: 'Pop art', note: 'A loud, bright comic' },
  { id: 'pub', name: 'Pub board game', note: 'Walnut, leather and brass' },
  { id: 'cards', name: 'Deck of cards', note: 'Red backs and court cards' },
  { id: 'wall', name: 'Wallpaper', note: 'Painted leaves and gilt frames' },
  { id: 'neon', name: 'Neon', note: 'Wet steel. For newer phones', hd: true }, // hd: heavy, so it's tagged where you pick one. Older phones get a still version
  { id: 'plain', name: 'Plain', note: 'Flat colour, no pop-ups' },
];
export const DEFAULT_THEME = 'pop';
export const isTheme = (id) => THEMES.some((t) => t.id === id);
export const themeName = (id) => THEMES.find((t) => t.id === id)?.name;

/** The style to show: the pub's choice, unless this game has no artwork for it. */
export const themeFor = (chosen, game) => {
  const wanted = isTheme(chosen) ? chosen : DEFAULT_THEME;
  return !game || game.themes.includes(wanted) ? wanted : game.themes[0];
};

export const startThemes = () => { hangPieces(); hangCards(); hangTable(); };
/** Also says which game is on, for a style that marks its panels with the game's letter and suit, strikes it a medal, or papers the wall for it. */
export const showTheme = (id, { id: game = '', name = 'A', suit = 'heart' } = {}) => {
  const { dataset, style } = document.documentElement;
  dataset.look = id;
  if (id === 'pop') hangComic();
  if (id === 'pub') readyMedal();
  if (id === 'wall') readyPortrait(game);
  dataset.suit = suit;
  dataset.game = game;
  style.setProperty('--letter', `'${name[0]}'`);
};
