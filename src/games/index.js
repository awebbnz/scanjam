// The games on the launcher, in the order they appear. Add one here and it works everywhere.
//
// WHAT A GAME IS. test/games.test.js checks every game against this.
//   id, name, blurb     blurb is one short sentence
//   tags                extra labels for its card; the number of players is added for you
//   min, max            players
//   shakes              true if shaking the phone does something, to offer the choice under ?
//   themes              the styles it has artwork for, best first. See src/themes.js
//   colour              the background of its card, such as 'var(--green)'
//   suit                heart, diamond, club or spade, for the corners of its cards in the deck of cards style
//   modes               [{ id, name, blurb }], at least one: the game types. With only one, the launcher skips that step
//   settings(mode, length, players)     -> whatever length means here, such as { target }
//   tag(settings)                       -> a few words on that, such as 'Race to 100'
// Rules. Pure functions: they return a new state, or the same one if nothing happened.
// A state is plain JSON with at least { mode, phase, order } and phase is 'over' at the end.
//   create(ids, { mode, length, first, random }) -> state. `first` counts games played, to move the start round
//   act(state, playerId, action, at, random) -> state. Check everything: it comes from other phones
//   skip(state, random)                  -> state, moving on without whoever is holding things up
//   remove(state, playerId, random)      -> state. The last one left wins
//   waitingOn(state)                     -> ids it can't go on without. Leave out anyone a deadline covers
//   visible(state, playerId)             -> what that phone may see. Take secrets out here
//   deadline(state)                      -> { key, ms, then(state, random) } when the host acts by itself, or null
// Screens. These may only use src/kit, src/art and the game's own folder.
//   art()                                the picture on its card
//   view({ state, me, pub, players, isHost, act, command, redraw, openGuide, shaking, tossPicker })
//   guide(mode, settings)                the rules, on every phone before the start and under ?
import { higherLower } from './higher-lower/index.js';
import { hogwash } from './hogwash/index.js';
import { liarsDice } from './liars-dice/index.js';
import { pigsOnIce } from './pigs-on-ice/index.js';
import { oneMoreRound } from './one-more-round/index.js';
import { hotToTrot } from './hot-to-trot/index.js';
import { sample } from './sample/index.js';
import { spoof } from './spoof/index.js';

// The sample is a template and a test of the launcher. Add ?sample to the address in `npm run dev`.
const withSample = import.meta.env?.DEV && globalThis.location?.search === '?sample';

export const games = Object.fromEntries([hogwash, oneMoreRound, spoof, hotToTrot, liarsDice, higherLower, pigsOnIce, ...(withSample ? [sample] : [])].map((game) => [game.id, game]));
