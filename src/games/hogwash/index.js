import { act, createGame, deadline, MAX_PLAYERS, MIN_PLAYERS, removePlayer, settings, skipTurn, visible, waitingOn } from './rules.js';
import { art, guide, modes, tag, view } from './view.js';

export const hogwash = {
  id: 'hogwash',
  name: 'Hogwash',
  blurb: 'Score how two pigs land. Stop before they wipe you out.',
  tags: ['4 ways to play'],
  shakes: true,
  themes: ['pop', 'pub', 'plain', 'cards', 'wall', 'neon'],
  colour: 'var(--green)',
  suit: 'heart',
  min: MIN_PLAYERS,
  max: MAX_PLAYERS,
  modes, // [{ id, name, blurb }]: the host picks one, then everyone sees its guide
  settings, // (mode, length, players): the target and so on. Goes to tag(settings) and guide(mode, settings)
  tag,
  create: createGame,
  act,
  skip: skipTurn,
  remove: removePlayer,
  waitingOn,
  visible, // (state, playerId): what that player's phone may see
  deadline, // { key, ms, then } when the host must act by itself after a while, else null
  art,
  view,
  guide,
};
