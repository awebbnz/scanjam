import { html, nothing } from 'lit-html';
import { keyed } from 'lit-html/directives/keyed.js';
import { coin, coinPile } from '../../art/pieces.js';
import { clothOf, racer } from '../../art/racers.js';
import { badge, calm, clock, coach, countdownChoice, gameBar, hangingSign, heading, howItWorks, naming, splash, whosIn, winnerScreen } from '../../kit/index.js';
import { after, asleep, BACK_MS, costOf, deciding, HALF_MS, LAST, leadIn, MODES, MOVE_MS, moveMs, pays, PIGS, share, START_COINS, TRACK, TRIP, upNext } from './rules.js';
import './style.css';

const NAME = 'Hot to Trot';

// What only this phone knows.
let picked = null; // the pig about to be backed or switched to: { beat, pig }. pig is null until one is tapped
let shown = null; // how much of a leg has been played out: { beat, moves }. Infinity once it's done
let timer = null;

/** Plays a leg out, one move at a time. The host has already decided it all, so this only decides what shows.
 * It says true once, when the leg has just ended. */
function play(g, redraw) {
  if (shown?.beat !== g.beat) {
    clearTimeout(timer);
    timer = null;
    shown = { beat: g.beat, moves: shown ? -leadIn(g) : Infinity }; // a page that has just been opened goes to the end
  }
  if (g.phase === 'backing' || shown.moves === Infinity || timer) return false;
  if (shown.moves < g.leg.moves.length && !calm.matches) timer = setTimeout(() => { timer = null; shown.moves++; redraw(); }, shown.moves > 0 ? moveMs(g.leg.moves[shown.moves - 1]) : MOVE_MS);
  else shown.moves = Infinity;
  return !timer;
}

const raceName = (g) => (g.phase === 'decider' ? 'Extra race' : g.race === g.races ? 'Last race: pays triple' : `Race ${g.race} of ${g.races}`);
const winning = (prize, split) => (split ? `The prize is ${prize}, split between everyone on it.` : `Win ${prize}, or ${prize / 2} for second.`);

export function view({ state: g, me, pub, players, isHost, act, command, redraw, openGuide }) {
  if (g.phase === 'over') {
    const { best } = g;
    return winnerScreen({
      name: NAME, pub, art: racer(g.bets[g.winner]?.pig ?? 0), ...g, players, me, isHost, command,
      note: best && html`<b>Win of the night:</b> ${naming(players, me).name(best.id)}, ${best.coins} on ${PIGS[best.pig]} in ${best.race === g.races ? 'the last race' : `race ${best.race}`}`,
    });
  }
  const { move, split } = MODES[g.mode];
  const ended = play(g, redraw);
  const running = g.phase !== 'backing' && shown.moves !== Infinity;
  const { list, does } = naming(players, me);
  const who = (id) => players.find((p) => p.id === id) ?? { name: '?', hex: '#fff' };
  const playing = g.order.includes(me), mine = g.picks[me] ?? null, bet = g.bets[me];
  const send = (action) => () => act(action, g.beat);

  // ---- the track ----

  const { places, home } = g.phase === 'backing' ? { places: g.starts, home: [] } : after(g.leg, Math.max(0, shown.moves));
  const [moving, steps] = (running && g.leg.moves[shown.moves - 1]) || [];
  const tripping = steps < 0;
  const track = ({ on = () => [], right = () => nothing, own = null, off = null, choose = null }) => html`<div class="board"><div class="lanes">${PIGS.map((name, i) => {
    const at = places[i], backers = on(i);
    const inside = html`<span class="who">${clothOf(i)}<b>${name}</b><span class="backers">${backers.map((id) => badge(who(id)))}</span><span>${right(i)}</span></span>
      <span class="run ${at === TRACK ? 'home' : ''}" style="--at:${at};--from:${moving === i ? at - steps : at}"><i class="marks"></i><i class="trough"></i><i class="finish"></i>${
        moving === i ? html`<i class="path" style="--from:${Math.min(at, at - steps)};--at:${Math.max(at, at - steps)}"></i>` : nothing}${racer(i, moving === i ? (tripping ? 'slip' : `go${shown.moves % 2}`) : '')}${moving === i ? html`<i class="hop ${at > 13 ? 'near' : ''}">${tripping ? `−${-steps}` : `+${steps}`}</i>` : nothing}</span>`;
    return choose && off !== i ? html`<button class="lane" aria-pressed=${own === i ? 'true' : 'false'} @click=${() => choose(i)}>${inside}</button>`
      : html`<div class="lane ${off === i ? 'off' : ''} ${own === i ? 'mine' : ''}">${inside}</div>`;
  })}</div></div><div class="grow"></div>`;
  const price = (prices) => (i) => html`${split ? 'prize' : 'pays'} <b>${prices[i]}</b>`;
  const yours = (i) => (i === mine ? 'your pig' : nothing);

  const screen = (colour, title, { active = [], note = () => '', scores = g.scores }, ...inside) => html`<main class="screen pigrace ${colour} ${g.order.length > 5 ? 'crowded' : ''}">
    ${gameBar(title, null, openGuide)}${whosIn({ ...g, scores, players, me, active, note })}${inside}</main>`;
  const time = (ms) => keyed(g.beat, clock(ms));
  /** What someone without a pig sees at the bottom of the page. */
  const without = () => {
    if (!playing) return coach('You’re in the next game', 'This one had already started. Watch and learn.');
    if (!asleep(g, me)) return coach('You’re in the next race', 'You’ll pick a pig when it starts.');
    return html`<div class="actions"><button class="btn tall" @click=${send('here')}>I’m back<small>You missed two, so you’re sitting out</small></button></div>`;
  };
  const chosen = picked?.beat === g.beat ? picked.pig : null;
  const choose = (pig) => { picked = { beat: g.beat, pig }; redraw(); };
  const still = deciding(g);
  const strip = { active: still, note: (id) => (still.includes(id) ? '' : g.picks[id] === null ? 'Away' : g.order.length > 6 ? 'In' : 'Ready') };
  const waiting = () => `Waiting for ${still.length} more to choose.`;

  // ---- backing a pig ----

  if (g.phase === 'backing') {
    if (!playing || mine !== null) return screen('lilac', raceName(g), strip, track({ right: price(g.prices), own: mine }), playing ? coach(`You’re on ${PIGS[mine]}`, waiting()) : without());
    return screen('green', raceName(g), strip, track({ right: price(g.prices), own: chosen, choose }), time(BACK_MS),
      html`<div class="actions"><button class="btn tall" ?disabled=${chosen === null} @click=${send(`back:${chosen}`)}>${chosen === null ? html`Back a pig<small>It’s free. Tap one</small>`
        : html`Back ${PIGS[chosen]}<small>${split ? `Share a prize of ${g.prices[chosen]}` : `Win ${g.prices[chosen]}, or ${g.prices[chosen] / 2} for second`}</small>`}</button></div>`);
  }

  // ---- to halfway ----

  const backing = (i) => g.order.filter((id) => g.picks[id] === i);
  if (g.phase === 'half') {
    if (running) {
      return screen('lilac', raceName(g), { note: (id) => (g.picks[id] === null ? 'Away' : '') }, track({ on: backing, own: mine }),
        mine === null ? without() : coach(`You’re on ${PIGS[mine]}`, g.dealt.includes(me) ? 'Time ran out, so this pig was picked for you.' : winning(g.prices[mine], split)));
    }
    if (mine === null) return screen('lilac', 'Halfway', strip, track({ on: backing }), without());
    const choice = g.choices[me], prize = g.prices[mine];
    if (choice !== null) {
      const now = Number.isInteger(choice) && move === 'switch' ? choice : mine;
      return screen('lilac', 'Halfway', strip, track({ on: backing, own: now, right: yours }), coach(choice === 'stick' ? `You stuck with ${PIGS[mine]}` : choice === 'double' ? `You doubled on ${PIGS[mine]}` : move === 'trip' ? `You’re tripping ${PIGS[choice]}` : `You switched to ${PIGS[now]}`, waiting()));
    }
    const [double, change] = ['double', move].map((kind) => costOf(g, me, kind));
    const cost = (n) => (n ? `Pay ${n}` : 'Free');
    if (picked?.beat === g.beat && move === 'trip') {
      return screen('green', 'Trip which pig?', strip, track({ on: backing, own: chosen, off: mine, choose, right: yours }), time(HALF_MS),
        html`<div class="actions pair"><button class="btn tall light" @click=${() => { picked = null; redraw(); }}>Go back</button><button class="btn tall" ?disabled=${chosen === null} @click=${send(`trip:${chosen}`)}>${
          chosen === null ? html`Trip<small>Tap a pig</small>` : html`${PIGS[chosen]}<small>${cost(change)}: back ${Math.min(TRIP, places[chosen])}</small>`}</button></div>`);
    }
    if (picked?.beat === g.beat) { // looking for another pig
      return screen('green', 'Switch to which pig?', strip, track({ on: backing, own: chosen, off: mine, choose, right: (i) => (i === mine ? 'your pig' : price(g.late)(i)) }), time(HALF_MS),
        html`<div class="actions pair"><button class="btn tall light" @click=${() => { picked = null; redraw(); }}>Go back</button><button class="btn tall" ?disabled=${chosen === null} @click=${send(`switch:${chosen}`)}>${
          chosen === null ? html`Switch<small>Tap a pig</small>` : html`${PIGS[chosen]}<small>${cost(change)}: ${split ? 'share' : 'win'} ${g.late[chosen]}</small>`}</button></div>`);
    }
    return screen('green', g.free.includes(me) ? 'Halfway: free for you' : 'Halfway! What now?', strip, track({ on: backing, own: mine, right: yours }), time(HALF_MS), countdownChoice(null, [
      { label: 'Stick', note: html`Free<br>${split ? 'Share' : 'Win'} ${prize}`, choose: send('stick') },
      { label: 'Double', note: split ? html`${cost(double)}<br>Your share ×2` : html`${cost(double)}<br>Win ${prize * 2}`, choose: send('double') },
      { label: move === 'trip' ? 'Trip' : 'Switch', note: html`${cost(change)}<br>${move === 'trip' ? 'Stop a pig' : 'New pig'}`, choose: () => choose(null) },
    ]));
  }

  // ---- the run home ----

  const extra = g.phase === 'decider', on = (i) => g.order.filter((id) => g.bets[id]?.pig === i);
  const place = (i, text = '') => (home.includes(i) ? html`<span class="place">${home.indexOf(i) ? '2nd' : '1st'}${text}</span>` : nothing);
  const trippers = (pig) => g.order.filter((id) => g.bets[id]?.trip === pig);
  if (running) {
    const say = () => {
      if (tripping) return coach(`${does(trippers(moving), 'trips', 'trip')} ${PIGS[moving]}!`, `Back ${-steps} ${steps === -1 ? 'step' : 'steps'}.`);
      if (extra) return g.level.includes(me) ? coach(`You’re on ${PIGS[bet.pig]}`, 'You’re level at the top. First home wins the game.') : coach('Level at the top', `${list(g.level)} race for the win.`);
      if (!bet) return without();
      const mineOf = (prize) => share(prize, bet.split);
      return coach({ stick: 'You stuck with ', double: 'You doubled on ', switch: 'You switched to ', trip: 'You’re on ' }[bet.kind] + PIGS[bet.pig],
        bet.split ? `${bet.split === 1 ? 'It’s all yours' : `Split between ${bet.split}`}: win ${mineOf(bet.prize)}, or ${mineOf(bet.prize / 2)} for second.` : winning(bet.prize));
    };
    const scores = Object.fromEntries(g.order.map((id) => [id, g.scores[id] - (g.won[id] ?? 0)])); // don't give it away
    return screen('lilac', extra ? 'Extra race' : tripping ? 'Dirty tricks!' : `Race ${g.race}: run home`, { scores, note: (id) => ({ double: 'Double', trip: 'Trip' }[g.bets[id]?.kind] ?? '') }, track({ on, own: bet?.pig, right: (i) => place(i) }), say());
  }
  const paid = g.won[me] ?? 0;
  if (ended && !extra && bet?.pig === home[0]) splash({ lines: ['Pay', 'day!'], note: `+${paid}`, tone: 'great' });
  const net = (id) => {
    if (!g.bets[id] || extra) return '';
    const n = g.won[id] - g.bets[id].cost;
    return n > 0 ? html`<span class="up">+${n}</span>` : n < 0 ? `−${-n}` : '0';
  };
  const goOn = () => {
    if (!playing) return without();
    if (g.ready.includes(me)) return html`<p class="centre" role="status">Waiting for ${g.order.filter((id) => !asleep(g, id) && !g.ready.includes(id)).length} more.</p>`;
    const next = upNext(g);
    return html`<div class="actions"><button class="btn" @click=${send('next')}>${next === 'over' ? 'See who won' : next === 'decider' ? (extra ? 'Still level: race again' : 'Level! One more race')
      : g.race + 1 === g.races ? 'On to the last race' : `On to race ${g.race + 1}`}</button></div>`;
  };
  return screen(home[0] === bet?.pig ? 'green' : 'lilac', raceName(g), { note: net }, hangingSign(`${PIGS[home[0]]} wins!`),
    track({ on, own: bet?.pig, right: (i) => (!home.includes(i) && trippers(i).length ? 'tripped' : place(i, i === bet?.pig && paid ? `: you win ${paid}` : '')) }), goOn());
}

// ---- before the game ----

const ABOUT = {
  classic: { blurb: 'Back a pig, then stick, double or switch.' },
  tricks: {
    blurb: 'Trip your friends’ pigs at halfway.',
    twist: ['Trip a pig', `At halfway, pay ${MODES.tricks.cost.trip} to send any other pig back ${TRIP} steps. Everyone sees who did it. A pig only trips once, however many people try.`],
  },
  share: {
    blurb: 'Everyone on a pig splits its prize. Don’t follow the crowd.',
    twist: ['Split the prize', 'Each pig has one prize, split between everyone on it at the end. The fewer of you, the more you each win.'],
  },
};
export const modes = Object.entries(ABOUT).map(([id, { blurb }]) => ({ id, name: MODES[id].name, blurb }));
export const tag = ({ races }) => `${races} races`;
export const art = () => html`<div class="racepig">${racer(0)}</div>`;

export const guide = (mode, { races }) => {
  const { twist } = ABOUT[mode], { move, split, cost } = MODES[mode];
  return html`<div class="guide">${heading(mode === 'classic' ? NAME : MODES[mode].name)}
  <p class="lead goal">${races} races. Back a pig in each one. Most coins at the end wins.</p>
  ${twist ? html`<div class="card twist"><h2>${twist[0]}</h2><p>${twist[1]}</p></div>` : nothing}
  ${howItWorks([
    [racer(0), 'Back a pig', `It’s free. Pigs with a head start win more often, so ${split ? 'their prizes are smaller' : 'they pay less'}. If you don’t choose in ${BACK_MS / 1000} seconds, one is picked for you.`],
    [clothOf(1), 'Watch the race', 'One pig moves at a time, by 1, 2 or 3 steps. It’s all luck.'],
    [coin('×2'), 'Choose at halfway', `Stick for free, pay ${cost.double} to double ${split ? 'your share' : 'your prize'}, or pay ${cost[move]} to ${move === 'trip' ? 'trip another pig' : 'switch to another pig'}.`],
    [coinPile(), 'Get paid', split ? 'First pays its whole prize and second pays half, split between everyone on it. The others pay nothing.' : 'First pays in full. Second pays half. The others pay nothing.'],
  ])}
  <h2>Coins</h2><p>Everyone starts with ${START_COINS}. If you’re short at halfway, you pay what you have.</p>
  <h2>In last place</h2><p>From the second race, whoever is last chooses for free at halfway.</p>
  <h2>The last race</h2><p>Every prize and price is ${LAST === 3 ? 'tripled' : `${LAST} times as much`}. If the lead is shared at the end, the leaders are each given a pig for one more race. The first home wins.</p></div>`;
};
