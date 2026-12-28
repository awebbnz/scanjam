// Everything a game's screens can use. Games import from here, from src/art and from their own
// folder, and nowhere else, so shared parts are built once and look right in every style.
import { html, nothing } from 'lit-html';
import { badge } from '../ui/badges.js';
import { heading, helpButton, pubSign } from '../ui/parts.js';

export { badge, heading };
export { hideSplash, splash } from '../ui/splash.js'; // the pop-up poster for a big moment

/** True (.matches) when this person has asked their phone for less motion. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** One small thing to remember on this phone, such as "has seen the how-to". */
export const remembered = (key) => ({
  get: () => localStorage.getItem(`scanjam.${key}`),
  set: (value) => localStorage.setItem(`scanjam.${key}`, value),
});

/** The top line of every game screen: "Pop Pub Pigs @ The White Swan", and the ? button.
 * Leave the pub out (null) when the name says something more useful, such as "Night 2 of 5". */
export const gameBar = (name, pub, openGuide) => html`<div class="bar"><span>${pub ? `${name} @ ${pub}` : name}</span>${openGuide ? helpButton(openGuide) : nothing}</div>`;

export const nameOf = (players, id) => players.find((p) => p.id === id)?.name ?? 'Someone';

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
 * and tone 'red' is for stopping. */
export const countdownChoice = (ms, options) => html`${clock(ms)}<div class="actions pair">${options.map(({ label, note, tone = '', choose }) => html`
  <button class="btn tall ${tone}" @click=${choose}>${label}<small>${note}</small></button>`)}</div>`;

/** The card that says what is going on, in a title and a sentence. */
export const coach = (title, text) => html`<div class="card coach"><h2>${title}</h2><p>${text}</p></div>`;

/** A bar that runs down over `ms`. The host's phone keeps the real time, through deadline(). */
export const clock = (ms) => html`<div class="clock" style="animation-duration:${ms}ms"></div>`;

/** The end of every game: art, who won, the final scores, a note if there is one, and what next. */
export const winnerScreen = ({ name, champion = 'Champion', pub, art, winner, order, scores, players, me, isHost, command, note }) => {
  const ranked = [...order].sort((a, b) => (b === winner) - (a === winner) || scores[b] - scores[a]);
  return html`<main class="screen pink">
    ${gameBar(name, pub)}
    <div class="pigs solo">${art}</div>
    <div class="plaque">${heading(winner === me ? 'You win!' : `${nameOf(players, winner)} wins!`, 'huge fit', 'status')}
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
