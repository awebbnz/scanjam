// The picture on each game's card in the list. A style can draw its own here. Without one, the game's
// own art() shows, so a new game needs nothing from this file.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/paper.js';
import { cupAndCoins, pint } from './court-cards.js';
import { courtPig } from './court-pigs.js';
import { flatCupAndCoins, flatPig, flatPint } from './flat.js';
import { pigSVG } from './pigs.js';
import { championMedal, medal } from './table.js';

const COVERS = {
  pub: { hogwash: () => medal('hogwash'), 'one-more-round': () => medal('one-more-round'), spoof: () => medal('spoof') },
  cards: { hogwash: () => courtPig('feet', 'pink', 'width="100%"'), 'one-more-round': pint, spoof: cupAndCoins },
  plain: { hogwash: () => flatPig('feet', 'pink', 'width="100%"'), 'one-more-round': flatPint, spoof: flatCupAndCoins },
};
export const cover = (game) => {
  const own = COVERS[look()]?.[game.id];
  return own ? html`<div class="cover">${unsafeHTML(own())}</div>` : game.art();
};

/** The picture of a style where the host picks one. The pub's is a small medal, so the other styles don't fetch its pigs. */
export const sampleOf = (style) => html`${unsafeHTML(style === 'pub' ? medal('hogwash') : pigSVG('feet', 'pink', 'width="100%"', style))}`;

/** What a style gives the winner of the game that's on, or null for the game's own picture. */
export const prize = () => {
  const won = look() === 'pub' && championMedal(document.documentElement.dataset.game);
  return won ? html`${unsafeHTML(won)}` : null;
};
