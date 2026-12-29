// Higher / Lower as a mock-up: one person plays against pretend ones, all on this page. The rules are drafts, in rules.js.
import { html, nothing, render } from 'lit-html';
import { keyed } from 'lit-html/directives/keyed.js';
import { clock, coach, gameBar, heading, hideSplash, splash, whosIn, winnerScreen } from '/src/kit/index.js';
import { pigSVG } from '/src/art/pigs.js';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { COLOURS } from '/src/profile.js';
import { showTheme, startThemes } from '/src/themes.js';
import { lightPage } from '/src/ui/backdrop.js';
import { DECKS } from './decks.js';
import { BUILD_MS, buildPoints, closest, deal, goesOn, HOT, MOST_TILES, SIZES, tidy, voteMs, worth } from './rules.js';

const PEOPLE = [['You', 0, 5], ['Mia', 1, 2], ['Christopher', 5, 0], ['Tom', 2, 6], ['Ava', 3, 3], ['Jo', 4, 1], ['Priya', 6, 4], ['Sam', 7, 7]];
const ROUNDS = DECKS.length, SHOW_MS = 2800, me = 'p0';
const app = document.getElementById('app');
export const commas = (n) => n.toLocaleString('en-GB');
/** 384,400, but 150 million: long rows of noughts are hard to read in a hurry. */
export const short = (n) => (n >= 1e9 ? `${+(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${+(n / 1e6).toFixed(1)} million` : commas(n));
const isNumber = (tile) => !SIZES.some(([word]) => word === tile);
const NUMBERS = [...'1234567890'], WORDS = SIZES.map(([word]) => word);

let g, timers = [], look = 'pop';
const later = (ms, go) => timers.push(setTimeout(go, ms));
const stop = () => { timers.forEach(clearTimeout); timers = []; };
const people = (n) => PEOPLE.slice(0, n).map(([name, colour, icon], i) => ({ id: `p${i}`, name, colour, icon, hex: COLOURS[colour][1] }));

export function fresh(n) {
  const players = people(n), order = players.map((p) => p.id);
  return { players, order, scores: Object.fromEntries(order.map((id) => [id, 0])), round: 0, step: -1, phase: 'rules', best: 0 };
}
const deck = () => DECKS[g.round];
/** The item everyone can see the number of, and the one they're voting on. */
const known = () => (g.step < 1 ? deck().first.slice(1) : deck().then[g.step - 1]);
const next = () => deck().then[g.step];
const double = () => (g.round === ROUNDS - 1 ? 2 : 1);

// ---- playing ----

function startRound() {
  stop();
  g = { ...g, phase: 'build', step: -1, pool: deal(g.order.length), tiles: Object.fromEntries(g.order.map((id) => [id, []])), done: [], gained: {} };
  const answer = deck().first[2];
  for (const id of g.order.slice(1)) { // the pretend people each want a number near the answer, and pick up a tile at a time
    const want = answer * 10 ** ((Math.random() + Math.random() - 1) * 0.9);
    const word = [...SIZES].reverse().find(([, n]) => n <= want), head = String(Math.max(1, Math.round(want / (word?.[1] ?? 1)))).slice(0, 3);
    const wish = [word?.[0], ...head.replace(/^(\d\d)\d$/, '$10')].filter(Boolean);
    wish.forEach((tile, i) => later(4000 + Math.random() * 3000 + i * (1500 + Math.random() * 3000), () => {
      const near = isNumber(tile) ? NUMBERS.filter((t) => g.pool[t]).sort((a, b) => Math.abs(a - tile) - Math.abs(b - tile))[0] : g.pool[tile] ? tile : null;
      if (near) take(id, near);
      if (i === wish.length - 1) finish(id);
    }));
  }
  later(BUILD_MS, showGuesses);
  draw();
}
function take(id, tile) {
  if (g.phase !== 'build' || !g.pool[tile] || g.tiles[id].length >= MOST_TILES || g.done.includes(id)) return;
  g.pool[tile]--;
  g.tiles[id] = tidy([...g.tiles[id], tile]);
  draw();
}
function putBack(id, i) {
  g.pool[g.tiles[id][i]]++;
  g.tiles[id] = g.tiles[id].filter((_, j) => j !== i);
  draw();
}
function finish(id) {
  if (g.phase !== 'build' || g.done.includes(id)) return;
  g.done = [...g.done, id];
  if (g.done.length === g.order.length) showGuesses(); else draw();
}
function showGuesses() {
  stop();
  const ranked = closest(g.tiles, deck().first[2]), points = buildPoints(ranked);
  g = { ...g, phase: 'built', ranked, gained: {} };
  for (const id in points) { g.gained[id] = points[id] * double(); g.scores[id] += g.gained[id]; }
  draw();
  const won = ranked[0]?.[0];
  if (won) splash({ lines: [won === me ? 'You’re' : g.players.find((p) => p.id === won).name, won === me ? 'closest!' : 'wins it!'], note: `+${g.gained[won]}`, tone: won === me ? 'great' : 'good' });
}
function startVote() {
  stop();
  g = { ...g, phase: 'vote', step: g.step + 1, votes: {}, gained: {} };
  const up = next()[1] > known()[1], ease = 0.86 - g.step * 0.035, ms = voteMs(g.step);
  for (const id of g.order.slice(1)) later(1500 + Math.random() * (ms - 2200), () => cast(id, (Math.random() < ease) === up ? 'higher' : 'lower'));
  later(ms, showVotes);
  draw();
}
function cast(id, vote) {
  if (g.phase !== 'vote' || g.votes[id]) return;
  g.votes = { ...g.votes, [id]: vote };
  if (Object.keys(g.votes).length === g.order.length) { stop(); draw(); later(350, showVotes); } else draw();
}
export function count(state) {
  g = state;
  const truth = next()[1] > known()[1] ? 'higher' : 'lower', right = g.order.filter((id) => g.votes[id] === truth);
  const each = (g.step >= HOT ? 2 : 1) * double();
  g = { ...g, phase: 'seen', truth, right, gained: Object.fromEntries(right.map((id) => [id, each])), on: goesOn(right.length, g.order.length) };
  for (const id of right) g.scores[id] += each;
  g.cleared = g.on && g.step === deck().then.length - 1;
  g.best = Math.max(g.best, g.step + (g.on ? 1 : 0));
  return g;
}
function showVotes() {
  stop();
  count(g);
  draw();
  if (g.on && !g.cleared) return later(SHOW_MS, startVote);
  splash(g.cleared ? { lines: ['Clean', 'sweep!'], tone: 'great' } : { lines: ['Run’s', 'over!'], note: `${g.step} in a row`, tone: 'bad' });
}
function nextRound() {
  hideSplash();
  if (g.round === ROUNDS - 1) { stop(); g = { ...g, phase: 'over', winner: [...g.order].sort((a, b) => g.scores[b] - g.scores[a])[0] }; return draw(); }
  g = { ...g, round: g.round + 1 };
  startRound();
}

// ---- drawing ----

const screen = (colour, ...inside) => html`<main class="screen hilo ${colour} ${g.order.length > 5 ? 'crowded' : ''}">
  ${gameBar(`Round ${g.round + 1} of ${ROUNDS}${double() > 1 ? ': double points' : ''}`, null, () => {})}${inside}</main>`;
const table = (note) => whosIn({ order: g.order, scores: g.scores, players: g.players, me, note });
const plus = (id) => (g.gained[id] ? `+${g.gained[id]}` : '–');

function view() {
  if (g.phase === 'rules') {
    return html`<main class="screen white hilo"><div class="guide">${heading('Higher / Lower')}<p class="lead goal">Guess a number. Then keep the run going.</p>
      <ul class="how">
        <li><b class="big">1</b><div><h2>Build a number</h2><p>Everyone gets the same question, and grabs tiles from the middle to make an answer. There aren’t enough of the good ones. Closest gets 10 points, then 6, then 3.</p></div></li>
        <li><b class="big">2</b><div><h2>Higher or lower?</h2><p>Then something new: is its number higher or lower than the last one? Vote before the time runs out. It gets shorter each go. A right vote is 1 point, or 2 once you’re ${HOT} in a row.</p></div></li>
        <li><b class="big">3</b><div><h2>Keep it going</h2><p>The run ends when more than half of you get one wrong. Then it’s a new question. There are ${ROUNDS} rounds, and the last is worth double.</p></div></li>
      </ul>
      <p class="hint centre">This is a mock-up. The other players are pretend.</p></div>
      <div class="pick">${[3, 5, 8].map((n) => html`<button aria-pressed=${g.order.length === n} @click=${() => { g = fresh(n); draw(); }}>${n} players</button>`)}</div>
      <div class="actions"><button class="btn" @click=${startRound}>Start</button></div></main>`;
  }
  if (g.phase === 'over') {
    return winnerScreen({ name: 'Higher / Lower', pub: 'The White Swan', art: html`${unsafeHTML(pigSVG('feet'))}`, winner: g.winner, order: g.order, scores: g.scores, players: g.players, me, isHost: true, command: () => { g = fresh(g.order.length); draw(); }, note: `Best run of the night: ${g.best} in a row.` });
  }
  if (g.phase === 'build') {
    const mine = g.tiles[me], done = g.done.includes(me), full = mine.length >= MOST_TILES;
    const pile = (tile) => html`<button class="${isNumber(tile) ? '' : 'word'} ${g.pool[tile] ? '' : 'cant'}" ?disabled=${!g.pool[tile] || full || done} aria-label="${tile}, ${g.pool[tile]} left" @click=${() => take(me, tile)}>${tile}${g.pool[tile] > 1 ? html`<small>×${g.pool[tile]}</small>` : nothing}</button>`;
    return screen(done ? 'lilac' : 'green', html`<div class="board">${heading(deck().first[0])}
        <div class="slots" role="group" aria-label="Your answer">${Array.from({ length: MOST_TILES }, (_, i) => (mine[i] ? html`<button class=${isNumber(mine[i]) ? 'n' : 'word'} ?disabled=${done} aria-label="Put back ${mine[i]}" @click=${() => putBack(me, i)}>${mine[i]}</button>` : html`<span></span>`))}</div>
        <p class="makes">${mine.length ? html`<b>${commas(worth(mine))}</b> ${deck().unit}` : 'Tap tiles to build your answer'}</p></div>
      <div class="card middle"><div class="numbers tiles">${NUMBERS.map(pile)}</div><div class="numbers tiles words">${WORDS.map(pile)}</div></div>
      <div class="grow"></div>`, keyed(`b${g.round}`, clock(BUILD_MS)),
      done ? coach('Answer’s in', `Waiting for ${g.order.length - g.done.length} more.`)
        : html`<div class="actions"><button class="btn" ?disabled=${!mine.length} @click=${() => finish(me)}>${mine.length ? 'That’s my answer' : 'Grab some tiles'}</button></div>`);
  }
  if (g.phase === 'built') {
    const none = g.order.filter((id) => !g.ranked.some(([other]) => other === id));
    return screen(g.ranked[0]?.[0] === me ? 'green' : 'lilac', html`<div class="board"><p>${deck().first[0]}</p>${heading(`${commas(deck().first[2])} ${deck().unit}`)}
      <ol class="guesses">${[...g.ranked.map(([id]) => id), ...none].map((id) => html`<li class=${id === me ? 'me' : ''}><b>${g.players.find((p) => p.id === id).name}</b><span>${g.tiles[id].length ? short(worth(g.tiles[id])) : 'No answer'}</span><em>${plus(id)}</em></li>`)}</ol></div>
      <div class="grow"></div>`, html`<div class="actions"><button class="btn" @click=${() => { hideSplash(); startVote(); }}>Now, higher or lower?</button></div>`);
  }
  const [was, value] = known(), [item, worthIt] = next(), seen = g.phase === 'seen', vote = g.votes[me];
  const streak = g.step + (seen && g.on ? 1 : 0);
  const board = html`<div class="board duel"><p class="run ${streak >= HOT ? 'hot' : ''}">${streak ? `${streak} in a row${streak >= HOT ? ': 2 points each' : ''}` : deck().name}</p>
    <div class="was"><span>${was}</span><b>${short(value)}</b></div>
    <div class="now">${heading(item)}${seen ? html`<b class="answer">${short(worthIt)}</b>` : html`<b class="answer ask">?</b>`}<small>${deck().unit}</small></div></div>`;
  if (!seen) {
    return screen(vote ? 'lilac' : 'green', table((id) => (g.votes[id] ? 'In' : '…')), board, html`<div class="grow"></div>`, keyed(`v${g.round}-${g.step}`, clock(voteMs(g.step))),
      html`<div class="actions pair votes">${[['higher', 'Higher', deck().more, ''], ['lower', 'Lower', deck().less, 'red']].map(([id, label, note, tone]) => html`
        <button class="btn tall ${tone} ${vote && vote !== id ? 'faded' : ''}" aria-pressed=${vote === id ? 'true' : 'false'} ?disabled=${vote && vote !== id} @click=${() => cast(me, id)}><i>${id === 'higher' ? '▲' : '▼'}</i>${label}<small>${note}</small></button>`)}</div>`);
  }
  const got = g.right.includes(me), wrong = g.order.length - g.right.length;
  const title = got ? 'You got it!' : vote ? `No, it’s ${g.truth}` : 'Too slow!';
  const ended = !g.on || g.cleared;
  return screen(got ? 'green' : 'tomato', table(plus), board, html`<div class="grow"></div>`,
    coach(ended ? (g.cleared ? 'Clean sweep!' : 'The run’s over') : title, g.cleared ? 'You got through every one.' : ended ? `${wrong} of ${g.order.length} got it wrong. The run was ${g.step} in a row.` : `${wrong ? `${wrong} of ${g.order.length} got it wrong` : 'Everyone got it'}, so the run goes on.`),
    ended ? html`<div class="actions"><button class="btn" @click=${nextRound}>${g.round === ROUNDS - 1 ? 'See who won' : `On to round ${g.round + 2}`}</button></div>` : nothing);
}
export function draw(state = g) {
  g = state;
  render(view(), app);
  lightPage();
}
export function dress(id) { look = id; showTheme(id, { id: 'higher-lower', name: 'Higher', suit: 'diamond' }); }
startThemes();
