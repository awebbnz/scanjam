import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { pigSVG } from './pigs.js';
import { currentPlayer } from './rules.js';
import { helpButton } from '../../ui/parts.js';

const ROLL_MS = 1100;
const HOWTO_KEY = 'scanjam.hogwash.howto';
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// What this phone is showing. It lags the real state while the pigs are in the air, so the
// score never gives the result away early.
let shown = null;
let timer = null;
let knowsHow = localStorage.getItem(HOWTO_KEY) === 'yes';

function settle(state, redraw) {
  const rolled = shown && state.rollId > shown.rollId && state.last;
  if (timer) return;
  if (!rolled || calm.matches) { shown = state; return; }
  timer = setTimeout(() => { timer = null; shown = null; redraw(); }, ROLL_MS);
}

const pig = (pose, colour, cls = '') => html`<div class="pig ${cls}">${unsafeHTML(pigSVG(pose, colour))}</div>`;

const pigs = (last, rolling, onTap) => {
  if (rolling) return html`<div class="pigs">${pig('feet', 'pink', 'tumble')}${pig('feet', 'peach', 'tumble late')}</div>`;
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
    if (action !== 'roll' && !knowsHow) {
      knowsHow = true;
      localStorage.setItem(HOWTO_KEY, 'yes');
    }
    act(action, g.rollId);
  };

  if (g.phase === 'over') return winner({ g, me, pub, players, name, isHost, command });

  const scores = html`<ol class="scores" aria-label="Scores">${g.order.map((id) => html`
    <li class=${id === active ? 'active' : ''} aria-current=${id === active ? 'true' : nothing}>
      <span>${id === me ? 'You' : name(id)}</span><b>${g.scores[id]}</b></li>`)}</ol>`;
  const lost = g.phase === 'lost' && !rolling;
  const pile = g.last?.kind === 'pile';
  const next = name(g.order[(g.turn + 1) % g.order.length]);
  const colour = !mine ? 'lilac' : lost ? 'tomato' : 'green';

  const headline = () => {
    if (rolling) return html`<h1 class="mid">${mine ? 'Here they go' : `${name(active)} rolls`}</h1>`;
    if (lost) return html`<h1 class="huge">${pile ? 'Pig Pile!' : 'Split!'}</h1>
      <p class="sub">${mine ? '' : `${name(active)}: `}${g.lost} ${g.lost === 1 ? 'point' : 'points'} gone</p>`;
    if (!mine) return html`<h1 class="mid">${name(active)} is rolling</h1>
      ${g.last ? html`<p class="big">${g.pot}</p><p>on the line this turn</p>` : nothing}`;
    if (!g.last) return html`<h1 class="mid">Your turn, ${name(me)}</h1>`;
    return html`<h1 class="huge">+${g.last.points}</h1><p class="sub">${g.last.name}</p>`;
  };

  const waitTip = () => {
    if (!playing) return coach('You’re in the next game', 'This one had already started. Watch and learn.');
    const away = (g.order.indexOf(me) - g.turn + g.order.length) % g.order.length;
    const total = g.scores[active] + g.pot;
    const text = g.pot && !lost
      ? `Banking now would ${total >= g.target ? `win it for ${name(active)}.` : `put ${name(active)} on ${total}.`}`
      : 'Tap ? to see what each landing scores.';
    return coach(away === 1 ? 'You’re up next' : `You’re up in ${away} turns`, text);
  };

  const controls = () => {
    if (!mine) {
      return html`${!rolling && !lost && g.last ? html`<p class="sub">${g.last.name}, +${g.last.points}</p>` : nothing}
        ${rolling ? nothing : waitTip()}`;
    }
    if (lost) {
      const safe = g.scores[me];
      return html`${pile
        ? coach('What happened?', 'The pigs are touching. That wipes your banked points too. It’s rare, about 1 roll in 100.')
        : coach('What happened?', `One pig shows its spot and the other doesn’t. That ends your turn. ${safe ? `The ${safe} you banked earlier ${safe === 1 ? 'is' : 'are'} safe.` : 'You had nothing banked yet.'}`)}
        <div class="actions"><button class="btn tall" @click=${send('pass')}>Pass to ${next}</button></div>`;
    }
    if (!g.last) {
      return html`${knowsHow || rolling ? nothing : coach('How a turn works', 'Roll as often as you like and your points add up. Bank them to keep them. If the pigs land on opposite sides, you lose this turn’s points.')}
        ${rolling ? nothing : tossPicker()}
        <div class="actions"><button class="btn tall" data-shake ?disabled=${rolling} @click=${send('roll')}>${shaking ? 'Shake or tap to roll' : 'Roll the pigs'}</button></div>`;
    }
    const wins = g.scores[me] + g.pot >= g.target;
    return html`<div class="card pot"><span>Not banked yet</span><b>${g.pot}</b></div>
      <p class="centre">${wins ? 'Bank now and you win.' : 'About 1 roll in 5 wipes out your turn points.'}</p>
      <div class="actions pair">
        <button class="btn tall light" ?disabled=${rolling} @click=${send('bank')}>Bank ${g.pot}</button>
        <button class="btn tall" data-shake ?disabled=${rolling} @click=${send('roll')}>${shaking ? 'Shake again' : 'Roll again'}</button>
      </div>`;
  };

  return html`<main class="screen ${colour}">
    <div class="bar"><span>Hogwash @ ${pub}</span>${helpButton(openGuide)}</div>
    ${scores}
    <div class="headline" role="status">${headline()}</div>
    ${pigs(g.last, rolling, mine && g.phase === 'rolling' ? send('roll') : null)}
    ${controls()}
  </main>`;
}

function winner({ g, me, pub, players, name, isHost, command }) {
  const ranked = [...g.order].sort((a, b) => (b === g.winner) - (a === g.winner) || g.scores[b] - g.scores[a]);
  return html`<main class="screen pink">
    <div class="bar"><span>Hogwash @ ${pub}</span></div>
    <div class="pigs solo">${pig('feet', 'peach', 'hop')}</div>
    <h1 class="huge fit" role="status">${g.winner === me ? 'You win!' : `${name(g.winner)} wins!`}</h1>
    <p class="centre">Champion of ${pub}</p>
    <ol class="card ranks">${ranked.map((id, i) => html`<li>
      <b>${i + 1}</b><i class="dot" style="background:${players.find((p) => p.id === id)?.hex}">${name(id)[0]}</i>
      <span>${name(id)}</span><b>${g.scores[id]}</b></li>`)}</ol>
    <div class="grow"></div>
    ${isHost ? html`<div class="actions"><button class="btn" @click=${() => command('startGame', 'hogwash')}>Play again</button>
      <button class="btn light" @click=${() => command('showGames')}>Back to games</button></div>`
    : html`<p class="centre">Waiting for the host to choose what’s next.</p>`}
  </main>`;
}

const GUIDE = [
  ['sideSpot', 'Same Side', '–', 1], ['back', 'Back Flop', 5, 20], ['feet', 'On Its Feet', 5, 20],
  ['nose', 'Nose Dive', 10, 40], ['cheek', 'Cheeky Lean', 15, 60],
];

export const guide = () => html`<h1>How pigs score</h1>
  <table><thead><tr><th scope="col">Landing</th><th scope="col">One pig</th><th scope="col">Both</th></tr></thead>
    <tbody>${GUIDE.map(([pose, label, one, both], i) => html`<tr>
      <th scope="row"><div>${pig(pose, i % 2 ? 'peach' : 'pink')}<span>${label}</span></div></th><td>${one}</td><td>${both}</td></tr>`)}</tbody></table>
  <p>Two different poses? Add their “one pig” scores together. Bank 100 to win.</p>
  <div class="card warn"><p><b>Split</b> Opposite sides up. Lose this turn’s points.</p>
    <p><b>Pig Pile</b> Pigs touching, about 1 in 100. Lose everything, even banked points.</p></div>`;
