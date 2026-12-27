import { html } from 'lit-html';
import { clock, coach, gameBar, heading, nameOf, scoreboard, winnerScreen } from '../../kit/index.js';
import { PICK_MS } from './rules.js';

export const modes = [{ id: 'classic', name: 'Classic', blurb: 'Pick a number nobody else will.' }];
export const tag = ({ target }) => `Race to ${target}`;
export const art = () => html`<b class="big">1–5</b>`;

export const guide = (mode, s) => html`<div class="guide">${heading('Lone Wolf')}
  <p class="lead goal">Race to ${s.target} points.</p>
  <ol class="steps"><li>Everyone secretly picks a number from 1 to 5.</li>
    <li>The highest number that only one person picked scores that many points.</li></ol></div>`;

export function view({ state: g, me, pub, players, isHost, act, command, openGuide }) {
  if (g.phase === 'over') return winnerScreen({ name: 'Lone Wolf', pub, art: art(), ...g, players, me, isHost, command });
  const picking = g.phase === 'picking';
  const mine = g.picks[me];
  const left = Object.values(g.picks).filter((pick) => pick === null).length;
  const { scored } = g;
  return html`<main class="screen ${picking && mine === null ? 'green' : 'lilac'}">
    ${gameBar('Lone Wolf', pub, openGuide)}
    ${scoreboard({ ...g, players, me, active: picking ? g.order.filter((id) => g.picks[id] === null) : [] })}
    <div class="headline" role="status">${heading(picking ? 'Pick a number' : scored ? `${scored.id === me ? 'You score' : `${nameOf(players, scored.id)} scores`} ${scored.points}` : 'Nobody scores', 'mid')}</div>
    <div class="grow"></div>
    ${picking && mine === null ? html`<div class="card bet">${clock(PICK_MS)}<div class="choices">${[1, 2, 3, 4, 5].map((n) => html`
      <button @click=${() => act(`pick:${n}`, g.round)}><b>${n}</b></button>`)}</div></div>`
    : picking ? coach(mine === undefined ? 'You’re in the next game' : `You picked ${mine}`, `Waiting for ${left} more.`)
      : coach('What everyone picked', g.order.map((id) => `${nameOf(players, id)}: ${g.picks[id] ?? 'nothing'}`).join(', '))}
  </main>`;
}
