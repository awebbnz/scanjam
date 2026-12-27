// Add a game here and it appears on the "Pick a game" screen.
// A game is: id, name, blurb, min, max, tags, create, act, skip, remove (pure rules) and
// art, colour, view, guide (screens). See games/hogwash for a full example.
import { hogwash } from './hogwash/index.js';

export const games = { [hogwash.id]: hogwash };
