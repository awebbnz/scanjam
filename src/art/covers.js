// The picture on each game's card in the list. A style can draw its own here. Without one, the game's
// own art() shows, so a new game needs nothing from this file.
import { html } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { look } from '../ui/look.js';
import { arrows } from './arrows.js';
import { comicCover } from './comic-pieces.js';
import { cupAndCoins, pint } from './court-cards.js';
import { courtPig } from './court-pigs.js';
import { twoDice } from './dice.js';
import { flatCupAndCoins, flatPig, flatPint } from './flat.js';
import { papered, portrait, roundel } from './gilt.js';
import { pigSVG } from './pigs.js';
import { raceCover } from './racers.js';
import { championMedal, medal } from './table.js';
import { sign } from './tubes.js';

const COVERS = {
  pop: { hogwash: () => comicCover('hogwash'), 'one-more-round': () => comicCover('one-more-round'), spoof: () => comicCover('spoof'), 'hot-to-trot': () => comicCover('hot-to-trot'), 'liars-dice': () => comicCover('liars-dice'), 'higher-lower': () => comicCover('higher-lower'), 'pigs-on-ice': () => comicCover('pigs-on-ice') },
  pub: { hogwash: () => medal('hogwash'), 'one-more-round': () => medal('one-more-round'), spoof: () => medal('spoof'), 'hot-to-trot': () => medal('hot-to-trot'), 'liars-dice': () => medal('liars-dice'), 'higher-lower': () => medal('higher-lower') },
  cards: { hogwash: () => courtPig('feet', 'pink', 'width="100%"'), 'one-more-round': pint, spoof: cupAndCoins, 'hot-to-trot': raceCover, 'liars-dice': twoDice, 'higher-lower': arrows },
  wall: { hogwash: () => papered('hogwash'), 'one-more-round': () => papered('one-more-round'), spoof: () => papered('spoof'), 'hot-to-trot': () => papered('hot-to-trot'), 'liars-dice': () => papered('liars-dice'), 'higher-lower': () => papered('higher-lower') },
  neon: { hogwash: () => sign('hogwash'), 'one-more-round': () => sign('one-more-round'), spoof: () => sign('spoof'), 'hot-to-trot': () => sign('hot-to-trot'), 'liars-dice': () => sign('liars-dice'), 'higher-lower': () => sign('higher-lower') },
  plain: { hogwash: () => flatPig('feet', 'pink', 'width="100%"'), 'one-more-round': flatPint, spoof: flatCupAndCoins, 'hot-to-trot': raceCover, 'liars-dice': twoDice, 'higher-lower': arrows },
};
export const cover = (game) => {
  const own = COVERS[look()]?.[game.id];
  return own ? html`<div class="cover">${unsafeHTML(own())}</div>` : game.art();
};

/** The picture of a style where the host picks one. The pub's is a small medal and Wallpaper's a small painting, so the other styles don't fetch their pigs. */
export const sampleOf = (style) => html`${unsafeHTML(style === 'pub' ? medal('hogwash') : style === 'wall' ? roundel('hogwash') : pigSVG('feet', 'pink', 'width="100%"', style))}`;

const SHOUTS = { hogwash: 'Oink!', 'one-more-round': 'Cheers!', spoof: 'Clink!', 'hot-to-trot': 'Snort!', 'liars-dice': 'Honest!', 'higher-lower': 'Higher!', 'pigs-on-ice': 'Wheee!' };
/** What the winner of the game that's on gets: the game's own picture, unless the style has something better. */
export const prize = (art) => {
  const { game } = document.documentElement.dataset;
  if (look() === 'pop') return html`${game === 'hogwash' ? html`<div class="pig">${unsafeHTML(pigSVG('feet'))}</div>` : art}<em class="shout" aria-hidden="true">${SHOUTS[game] ?? 'Hooray!'}</em>`;
  const won = look() === 'pub' ? championMedal(game) : look() === 'wall' && portrait(game) ? `<div class="portrait"><img src="${portrait(game)}" alt=""></div>` : look() === 'neon' && sign(game) ? `<div class="portrait">${sign(game)}</div>` : null;
  return won ? html`${unsafeHTML(won)}` : art;
};
