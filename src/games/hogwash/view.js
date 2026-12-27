import { html, nothing } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { pigSVG } from './pigs.js';
import { act as play, BET_MS, BETS, betsOn, combinations, currentPlayer, MODES, onTheHouse, POSES, skipTurn, STAKES, winnings } from './rules.js';
import { helpButton } from '../../ui/parts.js';
import { hideSplash, splash } from '../../ui/splash.js';

const ROLL_MS = 900; // matches .tumble in style.css
const HOWTO_KEY = 'scanjam.hogwash.howto';
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// What this phone is showing. It lags the real state while the pigs are in the air, so the
// score never gives the result away early.
let shown = null;
let size = 'half'; // the stake this phone has picked
let timer = null;
let seen = null; // the last roll announced with a splash
let flight = null; // the pigs while something is in the air: a pose, 'waiting' or 'air' for each
let knowsHow = localStorage.getItem(HOWTO_KEY) === 'yes';

const THUDS = ['Bonk!', 'Thud!', 'Plop!', 'Boing!', 'Bam!'];

/** Splash the result across the screen, once, as it lands. Not for one that was already there. */
function announce({ rollId, last, first, lost }) {
  const fresh = seen !== null && rollId > seen;
  seen = rollId;
  if (!fresh) return;
  if (first) splash({ lines: [THUDS[rollId % THUDS.length]], tone: 'mini' });
  else if (last?.kind === 'score') {
    const { points, times } = last;
    splash({
      lines: last.name.split(/(?<=^Double) | (?=\+)/), note: `+${points}${times > 1 ? ` (×${times})` : ''}`,
      tone: points >= 20 ? 'great' : points >= 10 ? 'good' : 'small',
    });
  } else if (last) splash({ lines: [`${last.name}!`], note: lost ? `−${lost}` : 'Phew!', tone: last.kind === 'pile' ? 'awful' : 'bad' });
}

function settle(state, redraw) {
  const rolled = shown && state.rollId > shown.rollId && (state.last || state.first);
  if (timer) return;
  if (!rolled || calm.matches) { shown = state; announce(state); return; }
  hideSplash();
  if (state.first) flight = ['air', 'waiting'];
  else flight = shown.first ? [shown.first, 'air'] : ['air', 'air'];
  timer = setTimeout(() => { timer = null; shown = null; redraw(); }, ROLL_MS);
}

const pig = (pose, colour, cls = '') => html`<div class="pig ${cls}">${unsafeHTML(pigSVG(pose, colour))}</div>`;

const title = (g, pub) => `${g.mode === 'classic' ? 'Pop Pub Pigs' : MODES[g.mode].name} @ ${pub}`;

const pigs = (g, rolling, onTap) => {
  const each = (poses) => poses.map((pose, i) => pig(
    pose === 'air' || pose === 'waiting' ? 'feet' : pose, i ? 'peach' : 'pink',
    pose === 'air' ? `tumble ${i ? 'late' : ''}` : pose === 'waiting' ? 'waiting' : '',
  ));
  if (rolling) return html`<div class="pigs">${each(flight)}</div>`;
  if (g.first) return html`<div class="pigs half" @click=${onTap ?? null}>${each([g.first, 'waiting'])}</div>`;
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
  const betting = g.phase === 'betting' && !rolling;
  const half = Boolean(g.first); // one pig down, whether or not bets are open
  const lost = g.phase === 'lost' && !rolling;
  const pile = g.last?.kind === 'pile';
  const { turns } = g;
  const { climb } = MODES[g.mode];
  const after = skipTurn(g); // who's next, if anyone
  const lastRound = g.allowed !== null && !g.level && !turns;
  const round = g.level ? 'Level! One more turn each'
    : lastRound ? `Last round! ${Math.max(...Object.values(g.scores))} to beat`
      : turns && `Turn ${g.taken[active] + 1} of ${turns}`;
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
      <p class="sub">${mine ? '' : `${name(active)}: `}${g.lost ? `${g.lost} ${g.lost === 1 ? 'point' : 'points'} gone` : 'no points to lose'}</p>`;
    if (half) {
      return html`<h1 class="mid">${firstName()}…</h1><p class="hope">${firstHope()}</p>
        ${mine || betting ? nothing : html`<p>${name(active)} has one pig to go</p>`}`;
    }
    if (!mine) return html`<h1 class="mid">${name(active)} is rolling</h1>
      ${g.last ? html`<p class="big">${g.pot}</p><p>on the line this turn</p>` : nothing}`;
    if (!g.last) return html`<h1 class="mid">Your turn, ${name(me)}</h1>`;
    return html`<h1 class="huge">+${g.last.points}</h1><p class="sub">${rolled()}</p>`;
  };

  const betClock = () => html`<div class="clock" style="animation-duration:${BET_MS}ms"></div>`;
  const stakeName = (stake) => (stake === STAKES.pint ? 'A pint' : 'A half');

  const betCard = () => {
    const pint = size === 'pint' && g.scores[me] >= STAKES.pint;
    const stake = pint ? 'pint' : 'half';
    const free = onTheHouse(g, me);
    return html`<div class="card bet"><h2>Bet on pig two</h2>${betClock()}
      ${free ? html`<p class="centre">You’re out of points, so this half is on the house.</p>` : html`<fieldset class="toss"><legend>Your stake</legend><div class="options">${Object.entries(STAKES).map(([id, points]) => html`<label>
        <input type="radio" name="stake" .checked=${live(id === stake)} ?disabled=${g.scores[me] < points}
          @click=${() => { size = id; redraw(); }}><span>${stakeName(points)} (${points})</span></label>`)}</div></fieldset>`}
      <div class="choices">${betsOn(g.first).map((on) => html`<button @click=${send(`bet:${on}:${stake}`)}>
        <b>${BETS[on].name}</b><span>win ${winnings(on, STAKES[stake])}</span></button>`)}
        <button class="none" @click=${send('bet:none')}>No bet</button></div></div>`;
  };

  const myBet = () => {
    if (!g.bets) return nothing;
    const bet = g.bets[me];
    if (bet?.on) return coach(`${stakeName(bet.stake)} on ${BETS[bet.on].name}`, `Win ${winnings(bet.on, bet.stake)} ${bet.free ? 'with nothing to lose' : `or lose ${bet.stake}`}. ${betting ? 'Waiting for the other bets.' : `${name(active)} tosses next.`}`);
    if (bet) return coach('No bet this time', betting ? 'Waiting for the other bets.' : 'Sit back and watch.');
    return coach('Bets are closed', 'You can bet again next turn.');
  };

  const betResults = () => (rolling || !g.results?.length ? nothing : html`<ul class="results" aria-label="Bets">${
    g.results.map(({ id, on, change }) => html`<li class=${change > 0 ? 'won' : ''}>
      ${id === me ? 'You' : name(id)}: ${BETS[on].name} <b>${change ? `${change > 0 ? '+' : '−'}${Math.abs(change)}` : 'on the house'}</b></li>`)}</ul>`);

  const waitTip = () => {
    if (!playing) return coach('You’re in the next game', 'This one had already started. Watch and learn.');
    if (betting && g.bets[me] === null) return betCard();
    if (half && g.bets) return myBet();
    const total = g.scores[active] + g.pot;
    const text = g.pot && !lost && !half
      ? `Banking now would ${play(g, active, 'bank', g.rollId).winner === active ? `win it for ${name(active)}.` : `put ${name(active)} on ${total}.`}`
      : 'Tap ? to see the rules and scores.';
    // Look ahead as if everyone from here banks nothing, to find this player's next turn.
    let away = 1;
    let ahead = after;
    while (ahead.phase !== 'over' && currentPlayer(ahead) !== me && away < g.order.length) { ahead = skipTurn(ahead); away += 1; }
    if (g.level && !g.level.includes(me)) return coach('Down to the leaders', text);
    if (g.allowed !== null && !g.level && g.taken[me] >= g.allowed) return coach('That’s your last turn done', text);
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
    if (betting) {
      const all = Object.values(g.bets);
      return html`<p class="centre">${all.filter(Boolean).length} of ${all.length} decided</p>${betClock()}
        <div class="actions"><button class="btn tall" disabled>Bets are open…</button></div>`;
    }
    if (half) {
      return html`${g.pot ? html`<div class="card pot"><span>Not banked yet</span><b>${g.pot}</b></div>` : nothing}
        <div class="actions"><button class="btn tall" data-shake ?disabled=${rolling} @click=${send('toss')}>${shaking ? 'Shake for pig two' : 'Toss the second pig'}</button></div>`;
    }
    if (!g.last) {
      return html`${knowsHow || rolling ? nothing : coach('How a turn works', 'Toss both pigs, one at a time, to score. Then bank your points, or roll again to add more. If the pigs land on opposite sides, you lose this turn’s points.')}
        ${rolling ? nothing : tossPicker()}
        <div class="actions"><button class="btn tall" data-shake ?disabled=${rolling} @click=${send('toss')}>${shaking ? 'Shake for pig one' : 'Toss the first pig'}</button></div>`;
    }
    const advice = () => {
      if (play(g, me, 'bank', g.rollId).winner === me) return 'Bank now and you win.';
      if (g.target && g.allowed === null && g.scores[me] + g.pot >= g.target) return 'Bank now to start the last round.';
      if (g.allowed !== null && g.taken[me] + 1 >= g.allowed) {
        const best = Math.max(...(g.level ?? g.order).filter((id) => id !== me).map((id) => g.scores[id]));
        const short = best - g.scores[me] - g.pot;
        return short >= 0 ? `Last turn: ${short + 1} more takes the lead.` : 'Last turn: bank now to lead.';
      }
      if (climb) return `Next roll ×${g.streak + 1}. About 1 in 6 loses the pot.`;
      return 'About 1 roll in 6 wipes out your turn points.';
    };
    return html`<div class="card pot"><span>Not banked yet</span><b>${g.pot}</b></div>
      <p class="centre">${advice()}</p>
      <div class="actions pair">
        <button class="btn tall light" ?disabled=${rolling} @click=${send('bank')}>Bank ${g.pot}</button>
        <button class="btn tall" data-shake ?disabled=${rolling} @click=${send('toss')}>${shaking ? 'Shake again' : 'Roll again'}</button>
      </div>`;
  };

  return html`<main class="screen ${colour}">
    <div class="bar"><span>${title(g, pub)}</span>${helpButton(openGuide)}</div>
    ${scores}
    ${round ? html`<p class="centre turns">${round}</p>` : nothing}
    <div class="headline" role="status">${headline()}</div>
    ${pigs(g, rolling, mine && (g.phase === 'rolling' || g.phase === 'half') ? send('toss') : null)}
    ${betResults()}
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

// A picture of every way the pigs can land, with its score.
const comboGroups = (climb) => {
  const { matching, oneSide, mixed, bad } = combinations();
  const tiles = (list) => html`<ul class="combos">${list.map(({ pigs: [a, b], touching, kind, points, name }) => html`
    <li class=${kind}><div class="duo ${touching ? 'touching' : ''}">${pig(a, 'pink')}${pig(b, 'peach')}</div>
      <b>${kind === 'score' ? points : kind === 'split' ? 'Lose pot' : 'Lose all'}</b><span>${name}</span></li>`)}</ul>`;
  return html`<h2>Every way they land</h2>
    ${climb ? html`<p>These are first-roll scores. Later rolls multiply them.</p>` : nothing}
    <h3>Both the same</h3>${tiles(matching)}
    <h3>One on its side</h3>${tiles(oneSide)}
    <p>Either side counts, spot or plain.</p>
    <h3>Two different poses</h3>${tiles(mixed)}
    <h3>Trouble</h3>${tiles(bad)}
    <p>In a <b>Split</b>, one pig shows its spot and the other doesn’t. You lose this turn’s points.</p>
    <p>In a <b>Pig Pile</b>, the pigs touch, however they land. It’s about 1 roll in 100, and you lose even your banked points.</p>`;
};

// What each type says about itself. `goal` and `twist` are the only parts of the rules that differ.
// `s` is settings(): the target, turns and starting score for this length and number of players.
const ABOUT = {
  classic: {
    blurb: 'The full game. Best if you’re new.',
    goal: (s) => `Race to ${s.target} points.`,
  },
  orders: {
    blurb: 'Everyone gets the same number of turns. Highest score wins.',
    goal: (s) => `Highest score after ${s.turns} turns each wins.`,
    twist: () => ['Make them count', 'There’s no score to reach, and losing your points uses up the turn. If the leaders are level at the end, they take one more turn each until someone’s ahead.'],
  },
  wild: {
    blurb: 'Every roll in a turn is worth more than the last.',
    goal: (s) => `Race to ${s.target} points.`,
    twist: () => ['Rolls get bigger', 'Your first roll counts once, your second counts double, your third triple, and so on. A Back Flop is 5 on your first roll and 15 on your third. It starts again each turn.'],
  },
  scratchings: {
    blurb: 'Bet in secret on other people’s pigs.',
    goal: (s) => `Race to ${s.target} points. Everyone starts with ${s.start}.`,
    twist: () => ['Bet on pig two', `When the first pig of someone’s turn lands, everyone else has 15 seconds to secretly bet on the second. A half is ${STAKES.half} points, a pint is ${STAKES.pint}. Get it wrong and you lose your stake. Out of points? Your half is on the house.`],
    extra: ({ target }) => html`<h2>What bets win</h2>
      <table><thead><tr><th scope="col">Pig two lands</th><th scope="col">Half</th><th scope="col">Pint</th></tr></thead>
        <tbody>${Object.entries(BETS).map(([on, { name }]) => html`<tr><th scope="row">${name}</th>
          <td>${winnings(on, STAKES.half)}</td><td>${winnings(on, STAKES.pint)}</td></tr>`)}</tbody></table>
      <p>“Feet or better” is On Its Feet, Nose Dive or Cheeky Lean. A Pig Pile beats every bet.</p>
      <p>Bets can take you past ${target}, but only banking on a turn starts the last round.</p>`,
  },
};
export const modes = Object.entries(ABOUT).map(([id, { blurb }]) => ({ id, name: MODES[id].name, blurb }));
export const tag = ({ target, turns }) => (turns ? `${turns} turns each` : `Race to ${target}`);

export const guide = (mode, s) => {
  const { goal, extra } = ABOUT[mode];
  const twist = ABOUT[mode].twist?.();
  return html`<div class="guide"><h1>${MODES[mode].name}</h1>
  <p class="lead goal">${goal(s)}</p>
  ${twist ? html`<div class="card twist"><h2>${twist[0]}</h2><p>${twist[1]}</p></div>` : nothing}
  ${extra?.(s) ?? nothing}
  <h2>On your turn</h2>
  <ol class="steps"><li>Toss the pigs, one at a time. Points for how both land go in your pot.</li>
    <li>Roll again to add more, or bank the pot to keep it and pass the turn.</li>
    <li>If the pigs land on opposite sides, you lose the pot.</li></ol>
  ${s.target ? html`<h2>How it ends</h2><p>When someone banks their way to ${s.target}, everyone else finishes the round. Highest score wins.</p>` : nothing}
  ${comboGroups(MODES[mode].climb)}</div>`;
};
