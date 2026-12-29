import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const hotToTrot = {
  id: 'hot-to-trot',
  name: 'Hot to Trot',
  blurb: 'Back a pig, then hold your nerve at halfway.',
  tags: [],
  colour: '#9be15d',
  suit: 'spade',
  themes: ['pop', 'pub', 'plain', 'cards', 'wall', 'neon'],
  min: 2,
  max: 8,
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
