import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const liarsDice = {
  id: 'liars-dice',
  name: 'Liar’s Dice',
  blurb: 'Say how many dice there are. Bluff, or call out a liar.',
  tags: [],
  colour: '#7ee0d6',
  suit: 'club',
  themes: ['pop', 'pub', 'plain', 'cards', 'wall', 'neon'],
  min: 3,
  max: 5, // with 6, whoever is out most waits too long
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
