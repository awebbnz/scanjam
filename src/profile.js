// Who's who: the choices behind a player's name tag. One place, used by every game.
export const MAX_PLAYERS = 8;
export const COLOURS = [
  ['White', '#ffffff'], ['Pink', '#ff9ebd'], ['Blue', '#7fd4ff'], ['Orange', '#ffa65c'],
  ['Lilac', '#cdb8ff'], ['Mint', '#7be0b0'], ['Coral', '#ff8b73'], ['Grey', '#d9d2dc'],
];
export const ICONS = ['Initial', 'Pint', 'Crown', 'Star', 'Heart', 'Dartboard', 'Clover', 'Bolt']; // 0 is the first letter of their name

const tidy = (text, max) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
export const cleanName = (name) => tidy(name, 12);
export const cleanPub = (pub) => tidy(pub, 24);
export const cleanIcon = (icon) => (Number.isInteger(icon) && ICONS[icon] ? icon : 0);
