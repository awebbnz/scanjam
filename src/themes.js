// The visual styles. The host picks one for the pub, and every phone follows.
// To add one, see docs/THEMES.md. Styling hangs off <html data-look="id">.
import { hangPaper } from './ui/paper.js';

export const THEMES = [
  { id: 'pop', name: 'Pop art', note: 'Bright cut-paper posters' },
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

export const startThemes = () => hangPaper();
export const showTheme = (id) => { document.documentElement.dataset.look = id; };
