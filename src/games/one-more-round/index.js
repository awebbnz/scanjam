import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const oneMoreRound = {
  id: 'one-more-round',
  name: 'One More Round',
  blurb: 'Collect coins at the pub. Go home before you’re barred.',
  tags: ['3 ways to play'],
  colour: 'var(--lilac)',
  suit: 'club',
  themes: ['pub', 'pop', 'plain', 'cards', 'wall', 'neon'],
  min: 2,
  max: 8,
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
