import { html, nothing } from 'lit-html';
import { keyed } from 'lit-html/directives/keyed.js';
import { coin, coinPile, cup, tipJar } from '../../art/pieces.js';
import { cardArt, cardBack, cardName, pubCard } from '../../art/pub-cards.js';
import { badge, coach, countdownChoice, gameBar, hangingSign, heading, nameOf, whosIn, winnerScreen } from '../../kit/index.js';
import { callPays, HOLIDAY, MODES, pays, PICK_MS, upNext, WARNINGS } from './rules.js';
import './style.css';

const NAME = 'One More Round';

export const art = () => html`<div class="fan">${cardBack()}${pubCard('raffle', 5)}</div>`;

/** What to call tonight, at the top of the screen. */
const nightName = (g) => (g.contenders ? 'Extra night' : g.night === g.nights ? `Last night: pays ×${HOLIDAY}` : `Night ${g.night} of ${g.nights}`);

export function view({ state: g, me, pub, players, isHost, act, command, openGuide }) {
  const name = (id) => (id === me ? 'You' : nameOf(players, id));
  /** "You, Mia and Tom": you first, then everyone else. A crowd is counted, not named. */
  const list = (ids) => {
    if (ids.length > 3) return ids.includes(me) ? `You and ${ids.length - 1} others` : `${ids.length} people`;
    const names = [...ids].sort((a, b) => (b === me) - (a === me)).map(name);
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  };
  /** The right verb for that list: "Mia goes", "You go", "Mia and Tom go". */
  const does = (ids, one, many) => `${list(ids)} ${ids.length === 1 && ids[0] !== me ? one : many}`;
  const coins = (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`;

  if (g.phase === 'over') {
    const { best } = g;
    return winnerScreen({
      name: g.mode === 'classic' ? NAME : MODES[g.mode].name, pub, art: cup(), ...g, players, me, isHost, command,
      note: best && html`<b>Night of the game:</b> ${name(best.id)}, home ${best.alone ? 'alone ' : ''}with ${best.coins} on ${
        best.night === g.nights ? 'the last night' : best.night > g.nights ? 'the extra night' : `night ${best.night}`}`,
    });
  }

  const playing = g.order.includes(me);
  const inside = g.inn.includes(me);
  const picking = g.phase === 'picking';
  const deciding = picking && inside && g.picks[me] === null;
  const left = g.left.map(({ id }) => id);
  const dropped = g.dropped.map(({ id }) => id);
  const send = (action) => () => act(action, g.beat);

  const strip = whosIn({
    ...g, players, me,
    active: picking ? g.inn.filter((id) => g.picks[id] === null) : [],
    down: g.order.filter((id) => !g.inn.includes(id) || g.phase === 'barred'),
    note: (id) => (g.phase === 'barred' && dropped.includes(id) ? 'Out' : id in g.home ? 'Home' : !g.inn.includes(id) ? 'Out' : g.picks[id] ? 'Ready' : ''),
  });

  const warnings = html`<div class="spaces"><h2>Landlord’s warnings</h2>
    <ul>${WARNINGS.slice(0, MODES[g.mode].warnings).map((kind) => html`<li class=${g.seen.includes(kind) ? 'on' : ''}
      aria-label="${cardName(kind)}: ${g.seen.includes(kind) ? 'one so far' : 'not yet'}">${cardArt(kind)}</li>`)}</ul>
    <p>Same one twice and everyone in is barred.</p></div>`;

  const table = html`<div class="board"><div class="deal">${cardBack()}
    ${keyed(`${g.night}.${g.seen.length + g.prizes}`, pubCard(g.card.name, g.card.plus, 'dealt'))}</div>${warnings}</div>`;

  const stash = html`<dl class="stash"><div>${coinPile()}<dt>${inside ? 'Your pocket' : 'Each pocket'}</dt><dd>${g.pocket}</dd></div>
    <div>${tipJar(g.jar / pays(g))}<dt>Tip jar</dt><dd>${g.jar}</dd></div></dl>`;

  // ---- what's at the bottom of the screen: whatever this person can do right now ----

  const stayOrGo = () => {
    const { alone } = MODES[g.mode];
    const tips = !g.jar ? '' : alone && g.inn.length > 1 ? ', tips if alone' : ', plus tips';
    return countdownChoice(PICK_MS, [
      { label: 'Go home', note: `Keep ${g.pocket}${tips}`, tone: 'red', choose: send('go') },
      { label: 'One more', note: g.cab.includes(me) ? 'You have cab fare' : 'Risk it for more', choose: send('stay') },
    ]);
  };

  const callIt = () => {
    const mat = (call, label) => html`<button class="mat ${call}" aria-pressed=${g.calls[me] === call ? 'true' : 'false'} @click=${send(`call:${call}`)}>
      <b>${label}</b><span>${g.calls[me] === call ? 'Your call' : `Win ${callPays(g, call)}`}</span></button>`;
    return html`<div class="call"><h2>You’re home with ${g.home[me]}</h2><p>How will it end for the rest?</p>
      <div class="mats">${mat('barred', 'They get barred')}${mat('home', 'They get home')}</div></div>`;
  };

  const waiting = () => {
    if (!playing) return coach('You’re in the next game', 'This one had already started. Watch and learn.');
    if (g.callers.includes(me)) return callIt();
    if (!inside) {
      const call = g.calls[me];
      if (!(me in g.home)) return coach('Down to the leaders', 'They’re level, so they play one more night.');
      return coach(`You’re home with ${g.home[me]}`, call ? `You said they’ll ${call === 'home' ? 'get home' : 'get barred'}. Win ${callPays(g, call)} if you’re right.` : 'You didn’t guess how it ends this time.');
    }
    if (g.phase === 'opening') return coach('Nothing to lose yet', 'Nobody has any coins, so the next card turns over by itself.');
    if (g.phase === 'reveal') return coach('You’re still in', 'Next card coming up…');
    const others = g.inn.filter((id) => g.picks[id] === null).length;
    return coach(g.picks[me] === 'go' ? 'You’re going home' : 'You’re staying', `Waiting for ${others} more to pick.`);
  };

  // ---- the end of a night ----

  const results = () => (g.called.length ? html`<ul class="results" aria-label="Right calls">${g.called.map(({ id, coins: won }) => html`
    <li class="won">${name(id)} called it <b>+${won}</b></li>`)}</ul>` : nothing);

  const goOn = () => {
    if (!playing) return waiting();
    if (g.ready.includes(me)) return html`<p class="centre" role="status">Waiting for ${g.order.length - g.ready.length} more.</p>`;
    const next = upNext(g);
    return html`<div class="actions"><button class="btn" @click=${send('next')}>${
      next === 'over' ? 'See who won' : next === 'extra' ? 'Level! Play one more' : g.night + 1 === g.nights ? 'On to the last night' : `On to night ${g.night + 1}`}</button></div>`;
  };

  const crowd = left.length > 3;
  const tickets = html`<ul class="tickets ${crowd ? 'many' : ''}">${g.left.map(({ id, pocket, tips }) => html`<li>
    ${badge(players.find((p) => p.id === id) ?? { name: '?', hex: '#fff' })}<b>${name(id)}</b>${crowd ? nothing : html`${coin(`+${pocket + tips}`)}
    <span>${tips ? html`${pocket} pocket<br>${tips} tips` : `${pocket} pocket`}</span>`}</li>`)}</ul>`;

  const jarNews = () => {
    const { tips, pocket } = g.left[0] ?? {};
    if (crowd) return `They take ${coins(pocket + tips)} each${tips ? ', tips included' : ''}.`;
    if (tips) return left.length > 1 ? 'They split the tip jar.' : `${left[0] === me ? 'You take' : 'They take'} the tip jar.`;
    return g.jar && MODES[g.mode].alone && left.length > 1 ? 'They left together, so the tip jar stays put.' : '';
  };

  if (g.phase === 'barred') {
    const cab = g.dropped.filter(({ kept }) => kept).map(({ id }) => id);
    const lost = g.dropped.filter(({ kept, lost: gone }) => !kept && gone).map(({ id }) => id);
    const kept = g.dropped.find((d) => d.kept)?.kept;
    return html`<main class="screen ${inside ? 'tomato' : 'lilac'}">${gameBar(nightName(g), null, openGuide)}${strip}
      ${hangingSign('Barred!', 'red')}
      <div class="deal pairs">${pubCard(g.card.name)}${pubCard(g.card.name)}</div>
      <div class="card centre"><h2>${cardName(g.card.name)}. Again.</h2>
        <p>${lost.length ? `${does(lost, 'drops', 'drop')} ${coins(g.pocket)}${lost.length > 1 ? ' each' : ''}.` : nothing}
        ${cab.length ? `${does(cab, 'has', 'have')} cab fare and ${cab.length === 1 && cab[0] !== me ? 'keeps' : 'keep'} ${kept}${cab.length > 1 ? ' each' : ''}.` : nothing}</p></div>
      ${results()}<div class="grow"></div>${goOn()}</main>`;
  }

  if (g.phase === 'home') {
    return html`<main class="screen lilac">${gameBar(nightName(g), null, openGuide)}${strip}
      ${hangingSign('Everyone’s home')}
      ${left.length ? html`<div class="board"><h2>Last out</h2>${tickets}<p>Nobody was barred. ${jarNews()}</p></div>` : nothing}
      ${results()}<div class="grow"></div>${goOn()}</main>`;
  }

  if (g.phase === 'reveal' && left.length) {
    return html`<main class="screen lilac">${gameBar(nightName(g), null, openGuide)}${strip}
      <div class="board" role="status">${heading(does(left, 'goes home', 'go home'), 'mid')}${tickets}
        <p>${jarNews()} ${does(g.inn, 'is', 'are')} staying for one more.</p></div>
      <div class="grow"></div>${waiting()}</main>`;
  }

  return html`<main class="screen ${deciding ? 'green' : 'lilac'}">${gameBar(nightName(g), null, openGuide)}${strip}${table}
    ${g.phase === 'reveal' ? html`<p class="sub" role="status">Everyone stays</p>` : nothing}
    <div class="grow"></div>${g.callers.includes(me) ? nothing : stash}${deciding ? stayOrGo() : waiting()}
  </main>`;
}

// ---- before the game ----

const ABOUT = {
  classic: { blurb: 'The full game. Best if you’re new.' },
  sneak: { blurb: 'The tip jar only pays if you go home alone.', twist: ['Slip out alone', 'Each good card adds its value to the tip jar. You only get the jar if you’re the only one going home. Leave with anyone else and it stays put.'] },
  rowdy: { blurb: 'Bigger prizes, and only four kinds of warning.', twist: ['Bigger prizes', 'Good cards pay 4, then 6, then 8 and so on. There are four kinds of warning, not five.'] },
};
export const modes = Object.entries(ABOUT).map(([id, { blurb }]) => ({ id, name: MODES[id].name, blurb }));
export const tag = ({ nights }) => `${nights} nights`;

export const guide = (mode, { nights }) => {
  const { twist } = ABOUT[mode];
  const { first, step, alone } = MODES[mode];
  const row = (picture, title, text) => html`<li>${picture}<div><h2>${title}</h2><p>${text}</p></div></li>`;
  return html`<div class="guide">${heading(mode === 'classic' ? NAME : MODES[mode].name)}
    <p class="lead goal">${nights} nights at the pub. Take home the most coins to win.</p>
    ${twist ? html`<div class="card twist"><h2>${twist[0]}</h2><p>${twist[1]}</p></div>` : nothing}
    <ul class="how">
      ${row(pubCard('quiz', first, 'tiny'), 'Good news', `Everyone still in pockets coins: ${first} each, then ${first + step}, then ${first + 2 * step} and so on.`)}
      ${row(pubCard('dog', null, 'tiny'), 'Warnings', 'If the same one comes up twice, everyone still in is barred. They lose that night’s coins.')}
      ${row(badge({ name: 'You', hex: '#ff9ebd', icon: 2 }), 'Stay or go', 'After each card, everyone picks in secret. Go home and your pocket is safe. If you don’t pick in 15 seconds, you go home.')}
      ${row(tipJar(18), 'Tip jar', alone ? 'It keeps growing until someone goes home alone.' : 'Good cards add tips too. Whoever goes home next takes the jar. Go together and you split it.')}
    </ul>
    <h2>Cab fare</h2><p>From the second night, players in the bottom half keep half their pocket if they’re barred.</p>
    <h2>Call the ending</h2><p>Once you’re home, guess whether the rest get barred or get home. A right guess wins coins, and a wrong one costs nothing.</p>
    <h2>The last night</h2><p>Everything pays ${HOLIDAY} times as much. If the lead is shared at the end, the leaders play one more night.</p></div>`;
};
