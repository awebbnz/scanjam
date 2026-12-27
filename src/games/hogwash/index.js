import { act, createGame, deadline, MAX_PLAYERS, MIN_PLAYERS, removePlayer, skipTurn, visible } from './rules.js';
import { art, guide, modes, view } from './view.js';

export const hogwash = {
  id: 'hogwash',
  name: 'Hogwash',
  blurb: 'Score how two pigs land. Stop before they wipe you out.',
  tags: ['2–8 players', '5 ways to play'],
  colour: 'var(--green)',
  min: MIN_PLAYERS,
  max: MAX_PLAYERS,
  modes, // [{ id, name, blurb, tag }]: the host picks one, then everyone sees guide(id)
  create: createGame,
  act,
  skip: skipTurn,
  remove: removePlayer,
  visible, // (state, playerId): what that player's phone may see
  deadline, // { key, ms, then } when the host must act by itself after a while, else null
  art,
  view,
  guide,
};
