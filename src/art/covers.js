// The picture on each game's card in the list. A style can draw its own here. Without one, the game's
// own art() shows, so a new game needs nothing from this file.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/paper.js';
import { cupAndCoins, pint } from './court-cards.js';
import { courtPig } from './court-pigs.js';
import { flatCupAndCoins, flatPig, flatPint } from './flat.js';

const COVERS = {
  cards: { hogwash: () => courtPig('feet', 'pink', 'width="100%"'), 'one-more-round': pint, spoof: cupAndCoins },
  plain: { hogwash: () => flatPig('feet', 'pink', 'width="100%"'), 'one-more-round': flatPint, spoof: flatCupAndCoins },
};
export const cover = (game) => {
  const own = COVERS[look()]?.[game.id];
  return own ? html`<div class="cover">${unsafeHTML(own())}</div>` : game.art();
};
