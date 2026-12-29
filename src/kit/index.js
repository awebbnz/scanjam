// Everything a game's screens can use. Games import from here, from src/art and from their own
// folder, and nowhere else, so shared parts are built once and look right in every style.
import { html, nothing } from 'lit-html';
import { badge, iconArt } from '../ui/badges.js';
import { prize } from '../art/covers.js';
import { look } from '../ui/look.js';
import { heading, helpButton, kingCard, pubSign } from '../ui/parts.js';

export { badge, heading, iconArt };
export { hideSplash, splash } from '../ui/splash.js'; // the pop-up poster for a big moment

/** True (.matches) when this person has asked their phone for less motion. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Shows a result a piece at a time, such as cups lifting. Make one for the whole game, then call it on every draw with whether the
 * result is on and how many pieces it has. It gives back how many to show so far, and Infinity once they're all up, when it calls done().
 * The result is already in, so this only decides what shows. A page opened after it started, or with less motion, goes straight to the end. */
export function oneByOne(ms) {
  let up = null; // null until this page has seen a round
  let timer = null;
  return (on, count, redraw, done = () => {}) => {
    if (!on) {
      clearTimeout(timer);
      timer = null;
      up = 0;
    } else if (up === null) up = Infinity;
    else if (up !== Infinity && !timer) {
      if (up < count && !calm.matches) timer = setTimeout(() => { timer = null; up++; redraw(); }, ms);
      else {
        up = Infinity;
        done();
      }
    }
    return up;
  };
}

/** One small thing to remember on this phone, such as "has seen the how-to". */
export const remembered = (key) => ({
  get: () => localStorage.getItem(`scanjam.${key}`),
  set: (value) => localStorage.setItem(`scanjam.${key}`, value),
});

/** The top line of every game screen: "Hogwash @ The White Swan", and the ? button.
 * Leave the pub out (null) when the name says something more useful, such as "Night 2 of 5". */
export const gameBar = (name, pub, openGuide) => html`<div class="bar"><span>${pub ? `${name} @ ${pub}` : name}</span>${openGuide ? helpButton(openGuide) : nothing}</div>`;

export const nameOf = (players, id) => players.find((p) => p.id === id)?.name ?? 'Someone';

/** Names in a sentence, with "You" for whoever is reading.
 * list: "You, Mia and Tom", you first. A crowd is counted, not named.
 * does: the right verb for that list, as in "Mia goes", "You go" and "Mia and Tom go". */
export function naming(players, me) {
  const name = (id) => (id === me ? 'You' : nameOf(players, id));
  const list = (ids) => {
    if (ids.length > 3) return ids.includes(me) ? `You and ${ids.length - 1} others` : `${ids.length} people`;
    const names = [...ids].sort((a, b) => (b === me) - (a === me)).map(name);
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  };
  return { name, list, does: (ids, one, many) => `${list(ids)} ${ids.length === 1 && ids[0] !== me ? one : many}` };
}

/** The steps of a game in its rules. Each is [picture, title, text]. */
export const howItWorks = (steps) => html`<ul class="how">${steps.map(([picture, title, text]) => html`<li>${picture}<div><h2>${title}</h2><p>${text}</p></div></li>`)}</ul>`;

/** Everyone's score. `active` is a list of the ids whose move it is. */
export const scoreboard = ({ order, scores, players, me, active = [] }) => html`<ol class="scores" aria-label="Scores">${order.map((id) => html`
  <li class=${active.includes(id) ? 'active' : ''} aria-current=${active.includes(id) ? 'true' : nothing}>
    <span>${id === me ? 'You' : nameOf(players, id)}</span><b>${scores[id]}</b></li>`)}</ol>`;

/** Who's still in: everyone's piece, score and a word about them. Pieces lie down when they're out.
 * `active` lists the ids whose move it is, `down` the ids who are out, and note(id) is the word. */
export const whosIn = ({ order, scores, players, me, active = [], down = [], note = () => '' }) => html`<ol class="whosin" aria-label="Scores">${order.map((id) => html`
  <li class="${active.includes(id) ? 'active' : ''} ${down.includes(id) ? 'down' : ''}" aria-current=${active.includes(id) ? 'true' : nothing}>
    ${badge(players.find((p) => p.id === id) ?? { name: '?', hex: '#fff' })}
    <span>${id === me ? 'You' : nameOf(players, id)}</span><b>${scores[id]}</b><small>${note(id)}</small></li>`)}</ol>`;

/** A name on a hanging pub sign, for a big moment. tone 'red' is for bad news. */
export const hangingSign = (text, tone = '') => pubSign(text, tone, 'status');

/** Big buttons side by side, with the time left to press one. Each is { label, note, tone, choose },
 * and tone 'red' is for stopping. If the time is already on the page, leave ms out (null). */
export const countdownChoice = (ms, options) => html`${ms ? clock(ms) : nothing}<div class="actions pair">${options.map(({ label, note, tone = '', choose }) => html`
  <button class="btn tall ${tone}" @click=${choose}>${label}<small>${note}</small></button>`)}</div>`;

/** The card that says what is going on, in a title and a sentence. */
export const coach = (title, text) => html`<div class="card coach ${title.length + text.length > 80 ? 'long' : ''}"><h2>${title}</h2><p>${text}</p></div>`;

/** A bar that runs down over `ms`. The host's phone keeps the real time, through deadline(). */
export const clock = (ms) => html`<div class="clock" style="animation-duration:${ms}ms"></div>`;

/** The end of every game: art, who won, the final scores, a note if there is one, and what next. */
export const winnerScreen = ({ name, champion = 'Champion', pub, art, winner, order, scores, players, me, isHost, command, note }) => {
  const ranked = [...order].sort((a, b) => (b === winner) - (a === winner) || scores[b] - scores[a]);
  const title = winner === me ? 'You win!' : `${nameOf(players, winner)} wins!`;
  return html`<main class="screen pink">
    ${gameBar(name, pub)}
    ${look() === 'cards' ? kingCard(art, title) : html`<div class="pigs solo">${prize(art)}</div>`}
    <div class="plaque">${look() === 'cards' ? nothing : heading(title, 'huge fit', 'status')}
    <p class="centre">${champion} of ${pub}</p></div>
    <ol class="card ranks">${ranked.map((id, i) => html`<li>
      <b>${i + 1}</b>${badge(players.find((p) => p.id === id) ?? { name: '?', hex: '#fff' })}
      <span>${nameOf(players, id)}</span><b>${scores[id]}</b></li>`)}</ol>
    ${note ? html`<p class="card centre note">${note}</p>` : nothing}
    <div class="grow"></div>
    ${isHost ? html`<div class="actions"><button class="btn" @click=${() => command('startGame')}>Play again</button>
      <button class="btn light" @click=${() => command('showGames')}>Back to games</button></div>`
    : html`<p class="centre">Waiting for the host to choose what’s next.</p>`}
  </main>`;
};
