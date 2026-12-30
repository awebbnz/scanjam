import { act, createGame, deadline, remove, settings, skip, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const pigsOnIce = {
  id: 'pigs-on-ice',
  name: 'Pigs on Ice',
  blurb: 'Fling your pig at the middle. Everyone goes at once.',
  tags: ['3D'],
  colour: '#a9d8ff',
  suit: 'diamond',
  themes: ['pop'], // it's only drawn in pop art
  min: 2,
  max: 8,
  modes, settings, tag,
  create: createGame, act, skip, remove, waitingOn, visible, deadline,
  art, view, guide,
};
