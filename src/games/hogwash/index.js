import { act, createGame, MAX_PLAYERS, MIN_PLAYERS, removePlayer, skipTurn } from './rules.js';
import { art, guide, view } from './view.js';

export const hogwash = {
  id: 'hogwash',
  name: 'Hogwash',
  blurb: 'Score how two pigs land. Stop before they wipe you out.',
  tags: ['2–8 players', 'First to 100'],
  colour: 'var(--green)',
  min: MIN_PLAYERS,
  max: MAX_PLAYERS,
  create: createGame,
  act,
  skip: skipTurn,
  remove: removePlayer,
  art,
  view,
  guide,
};
