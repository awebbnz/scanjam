import { html, nothing } from 'lit-html';
import { keyed } from 'lit-html/directives/keyed.js';
import { cup, fewCoins } from '../../art/cups.js';
import { calm, clock, coach, gameBar, heading, howItWorks, iconArt, naming, splash, whosIn, winnerScreen } from '../../kit/index.js';
import { CLOSEST, deadline, guesser, guessing, isDone, isExtra, isOld, isTogether, LIFT_MS, limit, MODES, MOST, most, pays, range, READ, SPOT_ON, upNext } from './rules.js';
import './style.css';

const NAME = 'Spoof';
const upTo = (n) => Array.from({ length: n + 1 }, (_, i) => i);
const TIMES = { 1: '', 2: 'double', 3: 'triple' };
const PINK = { name: 'Mia', hex: '#ff9ebd', icon: 2 }, BLUE = { name: 'Tom', hex: '#7fd4ff', icon: 6 }; // for pictures

// What only this phone knows.
let picked = null; // the number about to be said: { beat, n }
let up = null; // cups lifted so far. null until this page has seen a round, Infinity once they're all up
let timer = null;

/** Lifts the cups one at a time. The result is already in, so this only decides what shows. */
function lift(g, redraw) {
  if (g.phase !== 'result') {
    clearTimeout(timer);
    timer = null;
    up = 0;
  } else if (up === null) up = Infinity; // the page was opened after they went up
  else if (up !== Infinity && !timer) {
    if (up < g.order.length && !calm.matches) timer = setTimeout(() => { timer = null; up++; redraw(); }, LIFT_MS);
    else {
      up = Infinity;
      if (g.result.off === 0) splash({ lines: ['Spot', 'on!'], note: isExtra(g) ? '' : isOld(g) ? 'One coin gone' : `+${SPOT_ON * pays(g)}`, tone: 'great' });
    }
  }
}

const roundName = (g) => (isExtra(g) ? 'Extra round' : g.round === g.rounds ? `Last round${pays(g) > 1 ? `: pays ${TIMES[pays(g)]}` : ''}` : `Round ${g.round} of ${g.rounds}`);
const coins = (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`;

export function view({ state: g, me, pub, players, isHost, act, command, redraw, openGuide }) {
  lift(g, redraw);
  const { name, list, does } = naming(players, me);
  const you = (id) => (id === me ? 'you' : name(id)); // mid-sentence
  const who = (id) => players.find((p) => p.id === id) ?? { name: '?', hex: '#fff' };

  if (g.phase === 'over') {
    return winnerScreen({
      name: NAME, pub, art: cup(who(g.winner), MOST), ...g, players, me, isHost, command,
      note: [isExtra(g) && g.order.length > 1 && 'Level at the end, so an extra round settled it.', isOld(g) && 'The numbers are how many coins each person got rid of.'].filter(Boolean).join(' ') || null,
    });
  }

  const playing = g.order.includes(me);
  const lifting = g.phase === 'result' && up !== Infinity;
  const send = (action) => () => act(action, g.beat);
  const time = () => keyed(g.beat, clock(deadline(g).ms));
  const old = isOld(g), together = isTogether(g);
  const screen = (colour, { active = [], note = old ? () => 'left' : undefined, scores = g.hand ?? g.scores }, ...inside) => html`<main class="screen spoof ${colour} ${g.order.length > 5 ? 'crowded' : ''}">
    ${gameBar(roundName(g), null, openGuide)}${whosIn({ ...g, scores, players, me, active, note })}${inside}</main>`;
  const watching = () => coach('You’re in the next game', 'This one had already started. Watch and learn.');
  const mine = g.coins[me];
  const hid = g.dealt.includes(me) ? `Time ran out, so ${coins(mine)} went under your cup.` : `You hid ${mine}.`;

  // ---- hiding ----

  if (g.phase === 'hiding') {
    const still = g.order.filter((id) => g.coins[id] === null);
    const strip = { active: still, note: (id) => (g.coins[id] === null ? '' : 'Ready') };
    if (!playing) return screen('lilac', strip, watching());
    const why = g.shown ? (g.shown === me ? 'You’re in the lead, so everyone sees your coins before they guess.' : `${name(g.shown)} is in the lead, so you’ll see their coins before you guess.`)
      : !isExtra(g) ? (old ? `You have ${coins(most(g, me))} left. Be spot on to lose one.` : `Then everyone guesses the total${together ? ' at once' : ''}.`) : g.line.includes(me) ? 'You’re level. The closest guess wins.' : 'Only the leaders guess this time.';
    const top = (title, text) => html`<div class="grow"></div>${cup(who(me))}
      <div class="headline">${heading(title, 'mid')}<p class="lead">${text}</p></div><div class="grow"></div>`;
    if (mine !== null) return screen('lilac hide', strip, top(`You hid ${mine}`, why), coach('Keep it secret', `Waiting for ${still.length} more to hide.`));
    return screen('green hide', strip, top('Hide some coins', why), time(),
      html`<div class="actions"><div class="hides" style="--many:${most(g, me) + 1}">${upTo(most(g, me)).map((n) => html`<button aria-label="Hide ${n}" @click=${send(`hide:${n}`)}>${fewCoins(n)}${n}</button>`)}</div></div>`);
  }

  // ---- guessing ----

  if (g.phase === 'guessing') {
    const now = guesser(g), still = together ? guessing(g) : [now];
    const myTurn = still.includes(me);
    const [low, high] = myTurn ? range(g, me) : [];
    const choice = picked?.beat === g.beat ? picked.n : null;
    const pick = (n) => () => { picked = { beat: g.beat, n }; redraw(); };

    const numbers = html`<div class="numbers ${myTurn ? '' : 'look'}">${upTo(limit(g)).map((n) => {
      const by = g.line.find((id) => g.guesses[id] === n);
      if (by) return html`<span class="said" style="--who:${who(by).hex}" aria-label="${n}, ${name(by)}">${n}${iconArt(who(by).icon) || html`<small>${who(by).name[0]}</small>`}</span>`;
      if (!myTurn) return html`<span>${n}</span>`;
      return n < low || n > high ? html`<span class="cant" aria-label="${n}, can’t be right">${n}</span>`
        : html`<button aria-pressed=${n === choice ? 'true' : 'false'} @click=${pick(n)}>${n}</button>`;
    })}</div>`;
    const board = (title, hint) => html`<div class="board">${heading(title)}${numbers}<p class="hint">${hint}</p></div><div class="grow"></div>`;

    const strip = { active: still, ...(together && { note: (id) => (id === g.shown ? `Hid ${g.coins[id]}` : still.includes(id) ? '' : 'Ready') }) };
    const seen = g.shown && g.shown !== me ? ` ${name(g.shown)} hid ${g.coins[g.shown]}.` : '';
    if (myTurn) {
      return screen('green', strip, board('Guess the total', `${hid}${seen} It’s ${low} to ${high}.`), time(),
        html`<div class="actions"><button class="btn" ?disabled=${choice === null} @click=${send(`guess:${choice}`)}>${choice === null ? 'Pick a number' : `Say ${choice}`}</button></div>`);
    }

    const read = () => html`<div class="card readit"><h2>What’s ${name(g.target)} hiding?</h2>
      <div class="reads">${upTo(MOST).map((n) => html`<button aria-label="${name(g.target)} is hiding ${n}" aria-pressed=${g.reads[me] === n ? 'true' : 'false'} @click=${send(`read:${n}`)}>${n}</button>`)}</div>
      <p>Win ${READ * pays(g)} if you’re right. Only you see this.</p></div>`;
    const waiting = () => {
      if (!playing) return watching();
      if (together && me in g.guesses) return coach(g.guesses[me] === null ? 'You ran out of time' : `You said ${g.guesses[me]}`, `Waiting for ${still.length} more to guess.`);
      if (g.target === me && g.turn) return coach('Keep a straight face', 'Everyone’s guessing what you’re hiding.');
      if (g.target && g.target !== me && g.turn) return read();
      if (!g.line.includes(me)) return coach('Down to the leaders', 'They’re level, so only they guess.');
      if (me in g.guesses) return g.guesses[me] === null ? coach('You ran out of time', 'No guess from you this round.') : coach(`You said ${g.guesses[me]}`, 'Now see what the others say.');
      const before = g.line.indexOf(me) - g.turn;
      return coach(before === 1 ? 'You’re next' : `${before} guesses before yours`, 'Listen in. Each guess is a clue, or a bluff.');
    };
    return screen('lilac', strip, board(together ? 'Everyone’s guessing' : `${name(now)}’s turn`, playing ? `${hid}${seen}` : 'How many coins are hidden in all?'), waiting());
  }

  // ---- the cups go up ----

  const { total, off, best, readers, won } = g.result;
  const said = (id) => (Number.isInteger(g.guesses[id]) ? `Said ${g.guesses[id]}` : g.line.includes(id) ? 'No guess' : '');
  const cups = html`<ul class="cups">${g.order.map((id, i) => html`<li class=${!lifting && won[id] ? 'won' : ''}>${cup(who(id), i < up ? g.coins[id] : null)}
    <b>${name(id)}</b><span>${said(id)}</span>${!lifting && won[id] ? html`<i class="plus">${old ? '−' : '+'}${won[id]}</i>` : nothing}</li>`)}</ul>`;

  if (lifting) {
    const before = Object.fromEntries(g.order.map((id) => [id, old ? g.hand[id] + (won[id] ?? 0) : g.scores[id] - (won[id] ?? 0)])); // don't give it away
    const left = g.order.length - up;
    return screen('lilac', { scores: before }, html`<div class="board">${heading('Lift the cups')}${cups}
      <p><b class="sofar">${g.order.slice(0, up).reduce((sum, id) => sum + g.coins[id], 0)}</b><br>so far</p></div><div class="grow"></div>`,
    coach(Number.isInteger(g.guesses[me]) ? `You said ${g.guesses[me]}` : 'Counting the coins', `${left} ${left === 1 ? 'cup' : 'cups'} still to lift.`));
  }

  const each = (ids, points) => (isExtra(g) ? '' : `: +${points * pays(g)}${ids.length > 1 ? ' each' : ''}`);
  const title = old && !isExtra(g) ? (off === 0 ? `${does(best, 'is', 'are')} spot on: one coin gone` : 'Nobody is spot on') : best.length ? `${does(best, 'is', 'are')} ${off ? 'closest' : 'spot on'}${each(best, off ? CLOSEST : SPOT_ON)}` : 'No points this time';
  const news = [
    off === null && 'Nobody guessed in time.',
    old && !isExtra(g) && (isDone(g) ? 'That was the last one!' : off === 0 ? `${coins(g.hand[best[0]])} to go.` : off > 0 && 'Close doesn’t count, so nobody loses a coin.'),
    isExtra(g) && (best.length > 1 ? 'Still level.' : 'That settles it.'),
    g.target && (readers.length ? `${list(readers)} knew ${you(g.target)} hid ${g.coins[g.target]}${each(readers, READ)}.` : `Nobody knew ${you(g.target)} hid ${g.coins[g.target]}.`),
    g.stray > 0 && `${coins(g.stray)} came from someone who left.`,
  ].filter(Boolean).join(' ');

  const goOn = () => {
    if (!playing) return watching();
    if (g.ready.includes(me)) return html`<p class="centre" role="status">Waiting for ${g.order.length - g.ready.length} more.</p>`;
    const next = upNext(g);
    return html`<div class="actions"><button class="btn" @click=${send('next')}>${
      next === 'over' ? 'See who won' : next === 'extra' ? 'Level! Play one more' : g.round + 1 === g.rounds ? 'On to the last round' : `On to round ${g.round + 1}`}</button></div>`;
  };
  return screen(best.includes(me) ? 'green' : 'lilac', {}, html`<div class="board" role="status">${heading(`${coins(total)}!`)}${cups}</div>`,
    coach(title, news), html`<div class="grow"></div>`, goOn());
}

// ---- before the game ----

const ABOUT = {
  classic: {
    blurb: 'Take turns to guess. Listen for clues.',
    goal: ({ rounds }) => `${rounds} rounds. Guess how many coins everyone is hiding. Most points wins.`,
  },
  together: {
    blurb: 'Everyone guesses in secret at the same time. No waiting.',
    goal: ({ rounds }) => `${rounds} rounds. Guess how many coins everyone is hiding. Most points wins.`,
    twist: ['The leader shows their coins', 'From round 2, whoever is in the lead shows everyone their coins before the guessing. If the lead is shared, one of them does. With 2 players, nobody does.'],
  },
  old: {
    blurb: 'Lose a coin each time you’re spot on. First to none wins.',
    goal: ({ start, rounds }) => `Start with ${start} coins. Get rid of them all first to win. After ${rounds} rounds, whoever has fewest left wins.`,
    twist: ['Only spot on counts', 'Guess the exact total and you lose one coin for good. Being close gets you nothing.'],
  },
};
export const modes = Object.entries(ABOUT).map(([id, { blurb }]) => ({ id, name: MODES[id].name, blurb }));
export const tag = ({ rounds, start }) => (start ? `${start} coins each` : `${rounds} rounds`);
export const art = () => html`<div class="twocups">${cup(PINK)}${cup(BLUE, 2)}</div>`;

export const guide = (mode, s) => {
  const { goal, twist } = ABOUT[mode], together = mode === 'together', old = mode === 'old';
  return html`<div class="guide">${heading(mode === 'classic' ? NAME : MODES[mode].name)}
  <p class="lead goal">${goal(s)}</p>
  ${twist ? html`<div class="card twist"><h2>${twist[0]}</h2><p>${twist[1]}</p></div>` : nothing}
  ${howItWorks([
    [cup(PINK), 'Hide', `Everyone secretly hides ${old ? 'some of the coins they have left, or none' : '0, 1, 2 or 3 coins'}. If you don’t choose in 10 seconds, some are hidden for you.`],
    [html`<div class="numbers"><span>8</span></div>`, 'Guess', together ? 'Everyone guesses the total at once, in secret. Two people can say the same number.' : 'Take turns to guess the total. No two guesses can be the same, so listen: each one is a clue. Or a bluff.'],
    [cup(BLUE, 2), 'Cups up', old ? 'Every cup lifts. If you’re spot on, you lose a coin.' : `Every cup lifts. Spot on wins ${SPOT_ON}. If nobody is, the closest wins ${CLOSEST}.`],
  ])}
  ${together ? nothing : html`<h2>Who goes first</h2><p>The leader guesses first, and whoever is last guesses last, with the most clues.</p>`}
  ${mode === 'classic' ? html`<h2>Read the first guesser</h2><p>With 3 or more playing, everyone else can say how many coins the first guesser is hiding. Get it right and win ${READ}. Wrong costs nothing.</p>` : nothing}
  ${old ? html`<h2>Level at the end</h2><p>If time runs out and the lead is shared, everyone hides again and only the leaders guess. The closest wins.</p>`
    : html`<h2>The last round</h2><p>Everything pays ${TIMES[MODES[mode].last]}. If the lead is shared at the end, everyone hides again and only the leaders guess.</p>`}</div>`;
};
