import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { pigSVG } from './pigs.js';
import { act as play, currentPlayer, MODES, POSES, skipTurn } from './rules.js';
import { helpButton, pairPicker } from '../../ui/parts.js';

const ROLL_MS = 1100;
const HOWTO_KEY = 'scanjam.hogwash.howto';
const ONE_KEY = 'scanjam.hogwash.onebyone';
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// What this phone is showing. It lags the real state while the pigs are in the air, so the
// score never gives the result away early.
let shown = null;
let timer = null;
let flight = null; // the pigs while something is in the air: a pose, 'waiting' or 'air' for each
let knowsHow = localStorage.getItem(HOWTO_KEY) === 'yes';
let oneByOne = localStorage.getItem(ONE_KEY) === 'yes';

/** Personal choice: it changes what you see and when, never the result. */
export const options = (where, redraw) => pairPicker({
  name: `pigs-${where}`, legend: 'Pigs per toss', labels: ['Both pigs', 'One at a time'], second: oneByOne,
  choose(one) {
    oneByOne = one;
    localStorage.setItem(ONE_KEY, one ? 'yes' : 'no');
    redraw();
  },
});

function settle(state, redraw) {
  const rolled = shown && state.rollId > shown.rollId && (state.last || state.first);
  if (timer) return;
  if (!rolled || calm.matches) { shown = state; return; }
  if (state.phase === 'half') flight = ['air', 'waiting'];
  else flight = shown.phase === 'half' ? [shown.first, 'air'] : ['air', 'air'];
  timer = setTimeout(() => { timer = null; shown = null; redraw(); }, ROLL_MS);
}

const pig = (pose, colour, cls = '') => html`<div class="pig ${cls}">${unsafeHTML(pigSVG(pose, colour))}</div>`;

const title = (g, pub) => `${g.mode === 'classic' ? 'Hogwash' : MODES[g.mode].name} @ ${pub}`;

const pigs = (g, rolling, onTap) => {
  const each = (poses) => poses.map((pose, i) => pig(
    pose === 'air' || pose === 'waiting' ? 'feet' : pose, i ? 'peach' : 'pink',
    pose === 'air' ? `tumble ${i ? 'late' : ''}` : pose === 'waiting' ? 'waiting' : '',
  ));
  if (rolling) return html`<div class="pigs">${each(flight)}</div>`;
  if (g.phase === 'half') return html`<div class="pigs half" @click=${onTap ?? null}>${each([g.first, 'waiting'])}</div>`;
  const { last } = g;
  const [a, b] = last?.pigs ?? ['feet', 'feet'];
  return html`<div class="pigs ${last?.touching ? 'touching' : ''} ${last ? 'land' : ''}" @click=${onTap ?? null}>${pig(a, 'pink')}${pig(b, 'peach')}</div>`;
};

const coach = (title, text) => html`<div class="card coach"><h2>${title}</h2><p>${text}</p></div>`;

export const art = () => html`<div class="pigs">${pig('nose', 'pink')}${pig('back', 'peach')}</div>`;

export function view({ state: latest, me, pub, players, isHost, act, command, redraw, openGuide, shaking, tossPicker }) {
  settle(latest, redraw);
  const rolling = Boolean(timer);
  const g = shown;
  const name = (id) => players.find((p) => p.id === id)?.name ?? 'Someone';
  const active = currentPlayer(g);
  const mine = active === me;
  const playing = g.order.includes(me);
  const send = (action) => () => {
    if ((action === 'bank' || action === 'pass') && !knowsHow) {
      knowsHow = true;
      localStorage.setItem(HOWTO_KEY, 'yes');
    }
    act(action, g.rollId);
  };

  if (g.phase === 'over') return winner({ g, me, pub, players, name, isHost, command });

  const scores = html`<ol class="scores" aria-label="Scores">${g.order.map((id) => html`
    <li class=${id === active ? 'active' : ''} aria-current=${id === active ? 'true' : nothing}>
      <span>${id === me ? 'You' : name(id)}</span><b>${g.scores[id]}</b></li>`)}</ol>`;
  const half = g.phase === 'half';
  const toss = half || oneByOne ? 'toss' : 'roll';
  const lost = g.phase === 'lost' && !rolling;
  const pile = g.last?.kind === 'pile';
  const { climb, turns } = MODES[g.mode];
  const after = skipTurn(g); // who's next, if anyone
  const round = turns && (g.level ? 'Level! One more turn each' : `Turn ${g.taken[active] + 1} of ${turns}`);
  const colour = !mine ? 'lilac' : lost ? 'tomato' : 'green';

  const rolled = () => `${g.last.name}${g.last.times > 1 ? ` ×${g.last.times}` : ''}`;

  // Halfway through a one-at-a-time toss: what has landed, and what the second pig could do.
  const firstName = () => ({ sideSpot: 'Spot side up', sidePlain: 'Plain side up' }[g.first] ?? POSES[g.first].name);
  const firstHope = () => {
    const { points } = POSES[g.first];
    if (!points) return `A ${g.first === 'sideSpot' ? 'plain' : 'spot'} side next is a Split.`;
    return `Safe from a Split. Another one makes ${points * 4 * (climb ? g.streak + 1 : 1)}.`;
  };

  const headline = () => {
    if (rolling) return html`<h1 class="mid">${mine ? (flight.every((pose) => pose === 'air') ? 'Here they go' : 'Here it goes') : `${name(active)} rolls`}</h1>`;
    if (lost) return html`<h1 class="huge">${pile ? 'Pig Pile!' : 'Split!'}</h1>
      <p class="sub">${mine ? '' : `${name(active)}: `}${g.lost} ${g.lost === 1 ? 'point' : 'points'} gone</p>`;
    if (half) {
      return html`<h1 class="mid">${firstName()}…</h1><p class="hope">${firstHope()}</p>
        ${mine ? nothing : html`<p>${name(active)} has one pig to go</p>`}`;
    }
    if (!mine) return html`<h1 class="mid">${name(active)} is rolling</h1>
      ${g.last ? html`<p class="big">${g.pot}</p><p>on the line this turn</p>` : nothing}`;
    if (!g.last) return html`<h1 class="mid">Your turn, ${name(me)}</h1>`;
    return html`<h1 class="huge">+${g.last.points}</h1><p class="sub">${rolled()}</p>`;
  };

  const waitTip = () => {
    if (!playing) return coach('You’re in the next game', 'This one had already started. Watch and learn.');
    const total = g.scores[active] + g.pot;
    const text = g.pot && !lost && !half
      ? `Banking now would ${play(g, active, 'bank', g.rollId).winner === active ? `win it for ${name(active)}.` : `put ${name(active)} on ${total}.`}`
      : 'Tap ? to see the rules and scores.';
    // Look ahead as if everyone from here banks nothing, to find this player's next turn.
    let away = 1;
    let ahead = after;
    while (ahead.phase !== 'over' && currentPlayer(ahead) !== me && away < g.order.length) { ahead = skipTurn(ahead); away += 1; }
    if (g.level && !g.level.includes(me)) return coach('Down to the leaders', text);
    if (turns && !g.level && g.taken[me] >= g.allowed) return coach('That’s your last turn done', text);
    return coach(away === 1 ? 'You’re up next' : `You’re up in ${away} turns`, text);
  };

  const controls = () => {
    if (!mine) {
      return html`${!rolling && !lost && g.last ? html`<p class="sub">${rolled()}, +${g.last.points}</p>` : nothing}
        ${rolling ? nothing : waitTip()}`;
    }
    if (lost) {
      const safe = g.scores[me];
      return html`${pile
        ? coach('What happened?', 'The pigs are touching. That wipes your banked points too. It’s rare, about 1 roll in 100.')
        : coach('What happened?', `One pig shows its spot and the other doesn’t. That ends your turn. ${safe ? `The ${safe} you banked earlier ${safe === 1 ? 'is' : 'are'} safe.` : 'You had nothing banked yet.'}`)}
        <div class="actions"><button class="btn tall" @click=${send('pass')}>${after.phase === 'over' ? 'See who won' : `Pass to ${name(currentPlayer(after))}`}</button></div>`;
    }
    if (half) {
      return html`${g.pot ? html`<div class="card pot"><span>Not banked yet</span><b>${g.pot}</b></div>` : nothing}
        <div class="actions"><button class="btn tall" data-shake ?disabled=${rolling} @click=${send('toss')}>${shaking ? 'Shake for pig two' : 'Toss the second pig'}</button></div>`;
    }
    if (!g.last) {
      return html`${knowsHow || rolling ? nothing : coach('How a turn works', 'Roll as often as you like and your points add up. Bank them to keep them. If the pigs land on opposite sides, you lose this turn’s points.')}
        ${rolling ? nothing : html`${tossPicker()}${knowsHow ? options('turn', redraw) : nothing}`}
        <div class="actions"><button class="btn tall" data-shake ?disabled=${rolling} @click=${send(toss)}>${shaking ? 'Shake or tap to roll' : oneByOne ? 'Toss the first pig' : 'Roll the pigs'}</button></div>`;
    }
    const advice = () => {
      if (play(g, me, 'bank', g.rollId).winner === me) return 'Bank now and you win.';
      if (turns && g.taken[me] + 1 >= g.allowed) {
        const best = Math.max(...(g.level ?? g.order).filter((id) => id !== me).map((id) => g.scores[id]));
        const short = best - g.scores[me] - g.pot;
        return short >= 0 ? `Last turn: ${short + 1} more takes the lead.` : 'Last turn: bank now to lead.';
      }
      if (climb) return `Next roll ×${g.streak + 1}. About 1 in 5 loses the pot.`;
      return 'About 1 roll in 5 wipes out your turn points.';
    };
    return html`<div class="card pot"><span>Not banked yet</span><b>${g.pot}</b></div>
      <p class="centre">${advice()}</p>
      <div class="actions pair">
        <button class="btn tall light" ?disabled=${rolling} @click=${send('bank')}>Bank ${g.pot}</button>
        <button class="btn tall" data-shake ?disabled=${rolling} @click=${send(toss)}>${shaking ? 'Shake again' : 'Roll again'}</button>
      </div>`;
  };

  return html`<main class="screen ${colour}">
    <div class="bar"><span>${title(g, pub)}</span>${helpButton(openGuide)}</div>
    ${scores}
    ${round ? html`<p class="centre turns">${round}</p>` : nothing}
    <div class="headline" role="status">${headline()}</div>
    ${pigs(g, rolling, mine && (g.phase === 'rolling' || half) ? send(toss) : null)}
    ${controls()}
  </main>`;
}

function winner({ g, me, pub, players, name, isHost, command }) {
  const ranked = [...g.order].sort((a, b) => (b === g.winner) - (a === g.winner) || g.scores[b] - g.scores[a]);
  return html`<main class="screen pink">
    <div class="bar"><span>${title(g, pub)}</span></div>
    <div class="pigs solo">${pig('feet', 'peach', 'hop')}</div>
    <h1 class="huge fit" role="status">${g.winner === me ? 'You win!' : `${name(g.winner)} wins!`}</h1>
    <p class="centre">${g.mode === 'classic' ? 'Champion' : `${MODES[g.mode].name} champion`} of ${pub}</p>
    <ol class="card ranks">${ranked.map((id, i) => html`<li>
      <b>${i + 1}</b><i class="dot" style="background:${players.find((p) => p.id === id)?.hex}">${name(id)[0]}</i>
      <span>${name(id)}</span><b>${g.scores[id]}</b></li>`)}</ol>
    <div class="grow"></div>
    ${isHost ? html`<div class="actions"><button class="btn" @click=${() => command('startGame')}>Play again</button>
      <button class="btn light" @click=${() => command('showGames')}>Back to games</button></div>`
    : html`<p class="centre">Waiting for the host to choose what’s next.</p>`}
  </main>`;
}

const GUIDE = [
  ['sideSpot', 'Same Side', '–', 1], ['back', 'Back Flop', 5, 20], ['feet', 'On Its Feet', 5, 20],
  ['nose', 'Nose Dive', 10, 40], ['cheek', 'Cheeky Lean', 15, 60],
];

// What each type says about itself. `goal` and `twist` are the only parts of the rules that differ.
const ABOUT = {
  classic: {
    tag: 'First to 100',
    blurb: 'The full game. Best if you’re new.',
    goal: 'First to bank 100 points wins.',
  },
  half: {
    tag: 'First to 50',
    blurb: 'Same rules, less than half the time.',
    goal: 'First to bank 50 points wins.',
    twist: ['A quick one', 'Same rules as Classic. A couple of good turns can win it, so be brave.'],
  },
  orders: {
    tag: '5 turns each',
    blurb: 'Everyone gets the same number of turns. Highest score wins.',
    goal: 'Highest score after 5 turns each wins.',
    twist: ['Make them count', 'There’s no score to reach, and losing your points uses up the turn. If the leaders are level at the end, they take one more turn each until someone’s ahead.'],
  },
  wild: {
    tag: 'First to 200',
    blurb: 'Every roll in a turn is worth more than the last.',
    goal: 'First to bank 200 points wins.',
    twist: ['Rolls get bigger', 'Your first roll counts once, your second counts double, your third triple, and so on. A Back Flop is 5 on your first roll and 15 on your third. It starts again each turn.'],
  },
};
export const modes = Object.entries(ABOUT).map(([id, { tag, blurb }]) => ({ id, name: MODES[id].name, tag, blurb }));

export const guide = (mode) => {
  const { goal, twist } = ABOUT[mode];
  return html`<div class="guide"><h1>${MODES[mode].name}</h1>
  <p class="lead goal">${goal}</p>
  ${twist ? html`<div class="card twist"><h2>${twist[0]}</h2><p>${twist[1]}</p></div>` : nothing}
  <h2>On your turn</h2>
  <ol class="steps"><li>Roll the pigs. Points for how they land go in your pot.</li>
    <li>Roll again to add more, or bank the pot to keep it and pass the turn.</li>
    <li>If the pigs land on opposite sides, you lose the pot.</li></ol>
  <h2>What pigs score</h2>
  <table><thead><tr><th scope="col">Landing</th><th scope="col">One pig</th><th scope="col">Both</th></tr></thead>
    <tbody>${GUIDE.map(([pose, label, one, both], i) => html`<tr>
      <th scope="row"><div>${pig(pose, i % 2 ? 'peach' : 'pink')}<span>${label}</span></div></th><td>${one}</td><td>${both}</td></tr>`)}</tbody></table>
  <p>Two different poses? Add their “one pig” scores together.</p>
  <div class="card warn"><p><b>Split</b> Opposite sides up. Lose this turn’s points.</p>
    <p><b>Pig Pile</b> Pigs touching, about 1 in 100. Lose everything, even banked points.</p></div></div>`;
};
