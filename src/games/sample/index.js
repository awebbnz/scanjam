import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const sample = {
  id: 'sample',
  name: 'Lone Wolf',
  blurb: 'Pick a number that nobody else will.',
  tags: ['A minute a game'],
  colour: 'var(--lilac)',
  themes: ['plain'], // one style only, to test what happens when the pub has picked another
  min: 3,
  max: 8,
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
