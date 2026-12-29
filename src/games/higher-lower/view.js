import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { keyed } from 'lit-html/directives/keyed.js';
import { arrows } from '../../art/arrows.js';
import { clock, coach, gameBar, heading, hideSplash, howItWorks, naming, oneByOne, splash, whosIn, winnerScreen } from '../../kit/index.js';
import { BUILD_MS, CLOSEST, HOT, isCleared, isRunOver, isWord, MODES, MOST_TILES, SIZES, tidy, times, truth, upNext, voteMs, voters, worth } from './rules.js';
import './style.css';

const NAME = 'Higher / Lower';
const NUMBERS = [...'1234567890'], WORDS = SIZES.map(([word]) => word);
const commas = (n) => n.toLocaleString('en-GB');
const BIG = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
/** 384,400, but 149.6 million: long rows of noughts are hard to read in a hurry. */
export function short(n) {
  if (n >= 1e15) return 'Zillions'; // three or four size words in a row. The number itself wouldn't fit
  const [size, word] = BIG.find(([least]) => n >= least) ?? [];
  return size ? `${+(n / size).toFixed(1)} ${word}` : commas(n);
}

// What only this phone knows: taps the host hasn't answered yet, so a tile moves as soon as it's tapped.
const PATIENCE_MS = 3000; // after this, the tap is taken as lost
let taps = []; // { beat, verb, tile, n, at }
const waitingFor = (g, me) => (taps = taps.filter((t) => t.beat === g.beat && t.n > (g.tries[me] ?? 0) && Date.now() - t.at < PATIENCE_MS));
// Each pop-up shows once, and not on a page opened after it.
const answerUp = oneByOne(0), runUp = oneByOne(0);

export function view({ state: g, me, pub, players, isHost, act, command, redraw, openGuide }) {
  const { name, list, does } = naming(players, me);
  const first = g.ranked.filter(([, off]) => off === g.ranked[0][1]).map(([id]) => id); // more than one if they're level
  const ended = isRunOver(g), cleared = isCleared(g);
  answerUp(g.phase === 'built', 0, redraw, () => first.length && splash({
    lines: first.includes(me) ? ['You’re', 'closest!'] : first.length > 1 ? ['It’s a', 'tie!'] : [name(first[0]), 'wins it!'], note: `+${g.gained[first[0]]}`, tone: first.includes(me) ? 'great' : 'good',
  }));
  runUp(ended, 0, redraw, () => splash(cleared ? { lines: ['Clean', 'sweep!'], tone: 'great' } : { lines: ['Run’s', 'over!'], note: `${g.step} in a row`, tone: 'bad' }));

  if (g.phase === 'over') {
    return winnerScreen({ name: NAME, pub, art: art(), ...g, players, me, isHost, command, note: g.best ? `The longest run was ${g.best} in a row.` : null });
  }

  const playing = g.order.includes(me);
  const send = (action) => () => { hideSplash(); act(action, g.beat); };
  const screen = (colour, ...inside) => html`<main class="screen hilo ${colour} ${g.order.length > 5 ? 'hilo-many' : ''}">
    ${gameBar(g.level ? 'Tie-break' : times(g) > 1 ? 'Last round: double' : `Round ${g.round} of ${g.rounds}`, null, openGuide)}${inside}</main>`;
  const watching = () => coach('You’re in the next game', 'This one had already started. Watch and learn.');
  const goOn = (label) => {
    if (!playing) return watching();
    const waiting = g.order.filter((id) => !g.ready.includes(id));
    if (!waiting.includes(me)) return html`<p class="centre" role="status">Waiting for ${waiting.length} more.</p>`;
    return html`<div class="actions"><button class="btn" @click=${send('next')}>${label}</button></div>`;
  };

  // ---- grabbing tiles ----

  if (g.phase === 'build') {
    const waiting = waitingFor(g, me), pool = { ...g.pool };
    let mine = (g.tiles[me] ?? []).map((tile) => ({ tile }));
    for (const { verb, tile } of waiting) {
      if (verb === 'take') { mine.push({ tile, soon: true }); pool[tile]--; } else { const i = mine.map((t) => t.tile).lastIndexOf(tile); mine = mine.filter((_, j) => j !== i); pool[tile]++; }
    }
    const order = tidy(mine.map(({ tile }) => tile));
    mine = order.map((tile) => mine.splice(mine.findIndex((t) => t.tile === tile), 1)[0]); // numbers first, then size words, as the rules have it
    const done = g.done.includes(me), full = mine.length >= MOST_TILES, left = g.order.length - g.done.length;
    const tap = (verb, tile) => () => {
      taps.push({ beat: g.beat, verb, tile, n: Math.max(g.tries[me], ...taps.map(({ n }) => n)) + 1, at: Date.now() });
      setTimeout(redraw, PATIENCE_MS + 50);
      act(`${verb}:${tile}:${taps.at(-1).n}`, g.beat);
      redraw();
    };
    const pile = (tile) => {
      const n = Math.max(0, pool[tile]);
      return html`<button class="${isWord(tile) ? 'word' : ''} ${n ? '' : 'cant'}" ?disabled=${!playing || done || full || !n} aria-label="${tile}, ${n} left" @click=${tap('take', tile)}>${tile}${n > 1 ? html`<small>×${n}</small>` : nothing}</button>`;
    };
    const slot = (at) => (at ? html`<button class="${isWord(at.tile) ? 'word' : ''} ${at.soon ? 'soon' : ''}" ?disabled=${done || at.soon} aria-label="Put back ${at.tile}" @click=${tap('drop', at.tile)}>${at.tile}</button>` : html`<span></span>`);
    const total = worth(order), missed = g.missed[me] && !waiting.length;
    return screen(done || !playing ? 'lilac' : 'green',
      html`<div class="board">${heading(g.ask)}
        ${playing ? html`<div class="hilo-slots" role="group" aria-label="Your answer">${Array.from({ length: MOST_TILES }, (_, i) => slot(mine[i]))}</div>
        <p class="hilo-makes">${mine.length ? html`<b>${total < 1e9 ? commas(total) : short(total)}</b> ${g.subject.unit}` : `Tap up to ${MOST_TILES} tiles to make a number`}</p>` : nothing}</div>
      <div class="card hilo-middle"><div class="numbers hilo-pool">${NUMBERS.map(pile)}</div><div class="numbers hilo-pool hilo-words">${WORDS.map(pile)}</div>
        <p class="hint" role="status">${missed ? html`<b>Someone got that one first.</b>` : 'First tap gets it.'}</p></div>
      <div class="grow"></div>`, keyed(g.beat, clock(BUILD_MS)),
      !playing ? watching() : done ? coach('Your answer’s in', `Waiting for ${left} more.`)
        : html`<div class="actions"><button class="btn" ?disabled=${!mine.length} @click=${() => waiting.length || act('done', g.beat)}>${mine.length ? 'That’s my answer' : 'Grab some tiles'}</button></div>`);
  }

  if (g.phase === 'built') {
    const none = g.order.filter((id) => !g.ranked.some(([other]) => other === id));
    return screen(first.includes(me) ? 'green' : 'lilac',
      html`<div class="board"><p>${g.ask}</p>${heading(`${short(g.items[0].value)} ${g.subject.unit}`)}
        <ol class="hilo-guesses">${[...g.ranked.map(([id]) => id), ...none].map((id) => html`<li class=${id === me ? 'me' : ''}><b>${name(id)}</b><span>${g.tiles[id].length ? short(worth(g.tiles[id])) : 'No answer'}</span><em>${g.gained[id] ? `+${g.gained[id]}` : '0'}</em></li>`)}</ol></div>
      <div class="grow"></div>`, goOn('Now, higher or lower?'));
  }

  // ---- higher or lower ----

  const [was, now] = g.items.slice(g.step), seen = g.phase === 'seen', vote = g.votes[me], voting = voters(g);
  const streak = g.step + (seen && g.on ? 1 : 0), hot = streak >= HOT && !g.level;
  const table = (note) => whosIn({ ...g, players, me, down: g.order.filter((id) => !voting.includes(id)), note });
  const board = html`<div class="board hilo-duel"><p class="hilo-streak ${hot ? 'hot' : ''}">${g.level ? 'Level at the top' : streak ? `${streak} in a row${hot ? `: ${2 * times(g)} points each` : ''}` : g.subject.name}</p>
    <div class="hilo-was"><span>${was.item}</span><b>${short(was.value)}</b></div>
    <div class="hilo-now">${heading(now.item)}<b class="answer">${seen ? short(now.value) : '?'}</b><small>${g.subject.unit}</small></div></div>`;

  if (!seen) {
    const button = (id, arrow, label, note, tone) => html`<button class="btn tall ${tone} ${vote && vote !== id ? 'faded' : ''}" aria-pressed=${vote === id ? 'true' : 'false'} ?disabled=${vote && vote !== id} @click=${() => vote || act(`vote:${id}`, g.beat)}><i aria-hidden="true">${arrow}</i>${label}<small>${vote === id ? 'Your vote' : note}</small></button>`;
    return screen(voting.includes(me) && !vote ? 'green' : 'lilac', table((id) => (!voting.includes(id) ? '' : g.votes[id] ? 'In' : '…')), board, html`<div class="grow"></div>`, keyed(g.beat, clock(voteMs(g.step))),
      !playing ? watching()
        : !voting.includes(me) ? coach('It’s a tie', `${list(voting)} keep voting until one is left.`)
          : html`<div class="actions pair hilo-votes">${button('higher', '▲', 'Higher', g.subject.more, '')}${button('lower', '▼', 'Lower', g.subject.less, 'red')}</div>`);
  }

  const got = g.right.includes(me), wrong = g.order.length - g.right.length, answer = truth(g);
  const verdict = got ? 'You got it!' : !vote && playing ? 'Too slow!' : `${vote ? 'No, it’s' : 'It’s'} ${answer}`;
  if (g.level) {
    const news = g.level.length === 1 ? [`${does(g.level, 'wins', 'win')} the tie-break`, `It was ${answer}.`]
      : [`It’s ${answer}`, `${list(g.level)} are still level${g.step >= g.count - 2 ? ', so it’s down to luck' : ''}.`];
    return screen(got ? 'green' : 'lilac', table((id) => (g.right.includes(id) ? 'Right' : g.level.includes(id) || g.votes[id] ? 'Wrong' : '')), board, html`<div class="grow"></div>`, coach(...news));
  }
  const people = wrong === g.order.length ? 'Nobody got it' : wrong ? `${wrong} of ${g.order.length} got it wrong` : 'Everyone got it';
  const next = upNext(g);
  return screen(got ? 'green' : playing ? 'tomato' : 'lilac', table((id) => (g.gained[id] ? `+${g.gained[id]}` : 'Wrong')), board, html`<div class="grow"></div>`,
    ended ? coach(cleared ? 'Clean sweep!' : 'The run’s over', cleared ? 'You got through every one.' : `${people}. ${g.step ? `The run was ${g.step} in a row.` : 'It ended on the first go.'}`)
      : coach(verdict, `${people}, so the run goes on.`),
    ended ? goOn(next === 'round' ? `On to round ${g.round + 1}` : next === 'decider' ? 'Settle the tie' : 'See who won') : nothing);
}

// ---- before the game ----

export const modes = [{ id: 'classic', name: MODES.classic.name, blurb: 'Closest guess scores most. Then keep the run going.' }];
export const tag = ({ rounds }) => `${rounds} rounds`;
export const art = () => html`${unsafeHTML(arrows())}`;

const [one, two, three] = CLOSEST;
export const guide = (mode, { rounds }) => html`<div class="guide">${heading(NAME)}
  <p class="lead goal">Guess a number. Then say if the next one is higher or lower. Most points after ${rounds} rounds wins.</p>
  ${howItWorks([
    [html`<div class="numbers"><span>4</span></div>`, 'Make a number', `Everyone gets the same question. Grab up to ${MOST_TILES} tiles from the middle to make your answer. There are never enough of the good ones, and the first tap gets it.`],
    [html`<b class="hilo-mark">+${one}</b>`, 'Closest scores most', `The closest answer gets ${one} points, then ${two}, then ${three}.`],
    [html`<b class="hilo-mark">▲▼</b>`, 'Higher or lower?', `Something new comes up. Is its number higher or lower than the last one? Vote before the time runs out. There’s less time each go.`],
    [html`<b class="hilo-mark">×2</b>`, 'Keep the run going', `A right vote is 1 point, or 2 once you’re ${HOT} in a row. When more than half of you are wrong, the run is over and there’s a new question.`],
  ])}
  <div class="card twist"><h2>The last round is worth double</h2><p>Every point in it counts twice. If the top is level at the end, those players keep voting until one is left.</p></div>
  <h2>Making a number</h2><p>Numbers go side by side, and size words multiply them. So 4, 2 and thousand make 42,000. Tap a tile in your answer to put it back.</p></div>`;
