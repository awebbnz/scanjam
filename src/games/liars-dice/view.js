import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { keyed } from 'lit-html/directives/keyed.js';
import { cup } from '../../art/cups.js';
import { die, twoDice } from '../../art/dice.js';
import { clock, coach, gameBar, heading, howItWorks, naming, oneByOne, splash, whosIn, winnerScreen } from '../../kit/index.js';
import { counts, deadline, FACES, isGone, isWon, MODES, raises, rolled, SHOW_MS } from './rules.js';
import './style.css';

const NAME = 'Liar’s Dice';
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one'];
/** 'Three 5s'. Never "say 3 5s", which reads as a sum. */
const many = (count, face) => `${WORDS[count] ?? count} ${face}${count === 1 ? '' : 's'}`;
const small = (text) => text[0].toLowerCase() + text.slice(1);
const dice = (n) => (n === 1 ? 'die' : 'dice');

// What only this phone knows.
let picked = null; // what's about to be said: { beat, count, face }
const reveal = oneByOne(SHOW_MS); // each person's dice

export function view({ state: g, me, pub, players, isHost, act, command, redraw, openGuide }) {
  const holders = rolled(g);
  const up = reveal(g.phase === 'result', holders.length, redraw, () => {
    const note = small(many(g.result.count, g.said.face));
    splash(g.result.truth ? { lines: ['It’s', 'true!'], note, tone: 'good' } : { lines: ['Liar!'], note: g.result.count ? `Only ${note}` : `No ${g.said.face}s`, tone: 'bad' });
  });
  const { name, list, does } = naming(players, me);
  const you = (id) => (id === me ? 'you' : name(id)); // mid-sentence
  const who = (id) => players.find((p) => p.id === id) ?? { name: '?', hex: '#fff' };

  if (g.phase === 'over') {
    return winnerScreen({ name: NAME, pub, art: art(), ...g, players, me, isHost, command, note: 'The numbers are the last round each person had dice in.' });
  }

  const playing = g.order.includes(me);
  const { said } = g;
  const send = (action) => () => act(action, g.beat);
  const screen = (colour, { active = [], hand = g.hand }, ...inside) => html`<main class="screen liars ${colour} ${g.total > 12 ? 'lots' : ''}">
    ${gameBar(`Round ${g.round}`, null, openGuide)}${whosIn({ ...g, scores: hand, players, me, active, down: g.order.filter((id) => !hand[id]), note: (id) => (hand[id] ? dice(hand[id]) : 'Out') })}${inside}</main>`;
  const claim = ({ count, face }) => html`<div class="claim" role="img" aria-label="At least ${small(many(count, face))}"><small>at least</small><b>${count}</b><i>×</i>${die(face)}</div>`;
  const hint = () => html`<p class="hint">${g.total} dice in all. Pigs count as any number.</p>`;
  const watching = () => coach('You’re in the next game', 'This one had already started. Watch and learn.');
  const hands = (ids, show, note = () => nothing) => html`<ul class="hands">${ids.map((id, i) => html`<li>${cup(who(id))}<div><b>${name(id)}</b>${note(id, i)}<div class="dice">${show(id, i)}</div></div></li>`)}</ul>`;
  const everyDie = () => html`<div class="card seen">${hands(holders, (id) => g.dice[id].map((n) => die(n)))}</div>`;
  const mine = () => (g.dice[me]?.length ? keyed(g.round, html`<div class="card mine ${said ? '' : 'rolling'}"><h2>Your dice</h2><div class="dice">${g.dice[me].map((n) => die(n))}</div></div>`) : nothing);

  // ---- saying how many ----

  if (g.phase === 'saying') {
    const now = g.turn;
    const late = said?.late ? html`<p class="hint">${name(said.id)} ran out of time, so the lowest was said.</p>` : nothing;
    if (now === me) {
      const steps = raises(g), choice = picked?.beat === g.beat ? picked : null;
      const pick = (count, face) => () => { picked = { beat: g.beat, count, face }; redraw(); };
      const rows = [...new Set(steps.map(([count]) => count))];
      const grid = html`<div class="raises">${rows.map((count) => html`<b aria-hidden="true">${count}<i>×</i></b>${FACES.map((face) => (steps.some(([c, f]) => c === count && f === face)
        ? html`<button aria-label=${many(count, face)} aria-pressed=${choice?.count === count && choice.face === face ? 'true' : 'false'} @click=${pick(count, face)}>${die(face)}</button>` : html`<span></span>`))}`)}</div>`;
      const time = keyed(g.beat, clock(deadline(g).ms));
      if (!said) {
        return screen('green', { active: [me] }, html`<div class="board">${heading('You go first')}<p>Pick a number. You’re saying there are at least ${small(WORDS[rows[0]])} of them.</p>${grid}${hint()}</div>`,
          mine(), html`<div class="grow"></div>`, time,
          html`<div class="actions"><button class="btn" ?disabled=${!choice} @click=${choice && send(`say:${choice.count}:${choice.face}`)}>${choice ? `Say ${small(many(choice.count, choice.face))}` : 'Pick a number'}</button></div>`);
      }
      return screen('green', { active: [me] }, html`<div class="board">${heading(`${name(said.id)} says`)}${claim(said)}${late}${steps.length ? grid : html`<p>Nothing is higher, so it’s time to say “Liar!”</p>`}${late === nothing ? hint() : nothing}</div>`,
        mine(), html`<div class="grow"></div>`, time,
        html`<div class="actions ${steps.length ? 'pair' : ''}"><button class="btn tall red" @click=${send('liar')}>Liar!<small>Don’t believe it</small></button>
          ${steps.length ? html`<button class="btn tall" ?disabled=${!choice} @click=${choice && send(`say:${choice.count}:${choice.face}`)}>${choice ? many(choice.count, choice.face) : 'Go higher'}<small>${choice ? 'Go higher' : 'Pick a die'}</small></button>` : nothing}</div>`);
    }
    const board = html`<div class="board">${heading(`${name(now)}’s turn`)}${said ? html`<p>${name(said.id)} said</p>${claim(said)}${late === nothing ? hint() : late}` : html`<p>They go first, so they pick a number.</p>${hint()}`}</div>`;
    const help = () => {
      if (!playing) return watching();
      if (isGone(g, me)) return coach('You’re out, so you see it all', 'Watch them lie. Don’t give it away.');
      if (!g.hand[me]) return coach('You’re out, for now', 'Next time someone says “Liar!”, pick who’s right to win your way back.');
      if (said?.id === me) return coach('Higher, or “Liar!”', 'If they doubt you, whoever’s wrong loses a die.');
      const line = [...holders, ...holders], before = line.indexOf(me, line.indexOf(now)) - line.indexOf(now);
      return before === 1 ? coach('You’re next', 'Go higher than whatever they say, or say “Liar!”') : coach(`${WORDS[before]} turns until yours`, 'Listen in. What people say is a clue, or a lie.');
    };
    return screen('lilac', { active: [now] }, board, playing && isGone(g, me) ? everyDie() : mine(), html`<div class="grow"></div>`, help());
  }

  // ---- someone said "Liar!", and anyone who's out can win their way back ----

  const doubter = `${does([g.liar], 'says', 'say')} “Liar!”`;
  if (g.phase === 'backing') {
    const board = html`<div class="board">${heading(doubter)}<p>${name(said.id)} said</p>${claim(said)}${hint()}</div>`;
    const still = Object.keys(g.picks).filter((id) => g.picks[id] === null);
    if (g.picks[me] === null) {
      return screen('green', { active: still }, board, html`<div class="grow"></div>`, clock(deadline(g).ms),
        html`<div class="card readit"><h2>Win your way back</h2><div class="sides">${[[said.id, 'It’s true', 'true'], [g.liar, 'It’s a lie', 'lie']].map(([id, text, pick]) => html`
          <button @click=${send(`pick:${pick}`)}>${cup(who(id))}<span><b>${name(id)}</b>${text}</span></button>`)}</div><p>Pick who’s right and you’re back in, with one die.</p></div>`);
    }
    const picking = `${list(still)} ${still.length === 1 ? 'is' : 'are'} picking who’s right, to win ${still.length === 1 ? 'their' : 'a'} way back.`;
    return screen('lilac', { active: still }, board, playing && isGone(g, me) ? everyDie() : mine(), html`<div class="grow"></div>`,
      !playing ? watching() : me in g.picks ? coach(`You picked ${you(g.picks[me] === 'true' ? said.id : g.liar)}`, 'The dice go up in a moment.') : coach('Dice up in a moment', picking));
  }

  // ---- the dice go up ----

  const { count, truth, loser, right, returned } = g.result;
  const before = { ...g.hand, ...(loser && { [loser]: g.hand[loser] + 1 }), ...Object.fromEntries(returned.map((id) => [id, 0])) }; // don't give it away
  const shown = (id) => g.dice[id].map((n) => die(n, counts(n, said.face) ? 'hit' : 'miss'));
  const matching = (list_) => list_.filter((n) => counts(n, said.face)).length;
  if (up !== Infinity) {
    const sofar = holders.slice(0, up).reduce((sum, id) => sum + matching(g.dice[id]), 0);
    return screen('lilac', { hand: before }, html`<div class="board">${heading('Dice up!')}${hands(holders, (id, i) => (i < up ? shown(id) : g.dice[id].map(() => html`<span class="die down"></span>`)))}
      <p><b class="sofar">${sofar}</b> so far</p></div>`, html`<div class="grow"></div>`, coach(doubter, `${name(said.id)} said ${small(many(said.count, said.face))}.`));
  }

  const news = [
    `${name(said.id)} said ${small(many(said.count, said.face))}, ${truth ? 'and it’s true.' : `but there ${count === 1 ? 'is' : 'are'} ${count ? `only ${small(WORDS[count] ?? `${count}`)}` : 'none'}.`}`,
    !loser && 'Whoever was wrong has left.',
    returned.length > 0 && `${list(returned)} picked right, so ${returned.length === 1 && returned[0] !== me ? 'they’re' : returned.length === 1 ? 'you’re' : 'they’re all'} back in!`,
    me in g.picks && !right.includes(me) && !isWon(g) && (g.picks[me] === null ? 'You didn’t pick in time.' : 'You picked wrong, so try again next time.'),
    matching(g.stray) > 0 && !returned.length && `That counts ${matching(g.stray)} from someone who left.`,
  ].filter(Boolean).join(' ');
  const title = !loser ? 'Nobody loses a die' : g.hand[loser] ? `${does([loser], 'loses', 'lose')} a die` : `${does([loser], 'is', 'are')} out${isWon(g) ? '' : g.back.includes(loser) ? ' for good' : ', for now'}`;
  const goOn = () => {
    if (!playing) return watching();
    const waiting = holders.filter((id) => !g.ready.includes(id));
    if (!waiting.includes(me)) return html`<p class="centre" role="status">Waiting for ${waiting.length} more.</p>`;
    return html`<div class="actions"><button class="btn" @click=${send('next')}>${isWon(g) ? 'See who won' : `On to round ${g.round + 1}`}</button></div>`;
  };
  return screen(loser === me ? 'tomato' : returned.includes(me) || (loser && [g.liar, said.id].includes(me)) ? 'green' : 'lilac', {},
    html`<div class="board" role="status">${heading(`${many(count, said.face)}!`)}${hands(holders, shown)}</div>`, coach(title, news), html`<div class="grow"></div>`, goOn());
}

// ---- before the game ----

export const modes = [{ id: 'classic', name: MODES.classic.name, blurb: 'Be wrong and lose a die. The last one with dice wins.' }];
export const tag = ({ each }) => `${each} dice each`;
export const art = () => html`${unsafeHTML(twoDice())}`;

export const guide = (mode, { each }) => html`<div class="guide">${heading(NAME)}
  <p class="lead goal">You start with ${each} dice each. Get caught out and you lose one. The last player with dice wins.</p>
  ${howItWorks([
    [die(5), 'Roll in secret', 'Everyone rolls all their dice. Only you see yours.'],
    [html`<div class="claim"><b>3</b><i>×</i>${die(5)}</div>`, 'Say how many', 'The first player picks a number, such as “three 5s”. It means there are at least three 5s among everyone’s dice. It can be a lie.'],
    [html`<div class="claim"><b>4</b><i>×</i>${die(2)}</div>`, 'Go higher', 'The next player says the same count of a bigger number, or one more of any number. After three 5s, that’s three 6s, or four of anything.'],
    [cup({ name: 'Mia', hex: '#ff9ebd', icon: 2 }), 'Or say “Liar!”', 'Then every die is shown. If there are enough, whoever said “Liar!” loses a die. If not, whoever was doubted does. Then everyone rolls again.'],
  ])}
  <div class="card twist"><h2>Pigs are wild</h2><p>${die(1)}<span>There’s a pig where the 1 should be. It counts as any number, so with a pig and a 5 you have two 5s.</span></p></div>
  <h2>Win your way back</h2><p>Out of dice? Next time someone says “Liar!”, pick who’s right. Get it right and you’re back in with one die. It works once each game. The game ends as soon as only one player has dice.</p>
  <h2>Out for good</h2><p>If you’re out a second time, you see everyone’s dice. Watch them lie, and keep a straight face.</p></div>`;
