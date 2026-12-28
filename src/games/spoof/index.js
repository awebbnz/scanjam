import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const spoof = {
  id: 'spoof',
  name: 'Spoof',
  blurb: 'Hide a few coins. Guess how many everyone’s hiding.',
  tags: [],
  colour: '#ffa65c',
  suit: 'diamond',
  themes: ['pop', 'pub', 'plain', 'cards', 'wall', 'neon'],
  min: 2,
  max: 8,
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
