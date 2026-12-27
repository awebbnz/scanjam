import { act, createGame, MAX_PLAYERS, MIN_PLAYERS, removePlayer, skipTurn, visible } from './rules.js';
import { art, guide, modes, options, view } from './view.js';

export const hogwash = {
  id: 'hogwash',
  name: 'Hogwash',
  blurb: 'Score how two pigs land. Stop before they wipe you out.',
  tags: ['2–8 players', '4 ways to play'],
  colour: 'var(--green)',
  min: MIN_PLAYERS,
  max: MAX_PLAYERS,
  modes, // [{ id, name, blurb, tag }]: the host picks one, then everyone sees guide(id)
  create: createGame,
  act,
  skip: skipTurn,
  remove: removePlayer,
  visible, // what may be sent to phones
  art,
  view,
  guide,
  options, // optional: this game's own personal settings
};
