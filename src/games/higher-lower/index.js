import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const higherLower = {
  id: 'higher-lower',
  name: 'Higher / Lower',
  blurb: 'Grab tiles to guess a number. Then vote higher or lower.',
  tags: [],
  colour: '#ffa9c6',
  suit: 'diamond',
  themes: ['pop', 'pub', 'plain', 'cards', 'wall', 'neon'],
  min: 3, // with 2, a run only ends when both are wrong, so half of them never do
  max: 8, // everyone plays at once, so more people doesn't make it slower
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
