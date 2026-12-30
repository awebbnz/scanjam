import { html, nothing } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { keyed } from 'lit-html/directives/keyed.js';
import { iceCover } from '../../art/ice.js';
import { clock, gameBar, heading, howItWorks, naming, whosIn, winnerScreen } from '../../kit/index.js';
import { fetchScene, follow, pulls, shown } from './ice.js';
import { AIM_MS, closest, isLast, playing, RINGS } from './rules.js';
import './style.css';

const NAME = 'Pigs on Ice';
const PATIENCE_MS = 3000; // after this, a fling the host never answered is taken as lost
let sent = null; // { beat, me, at }: what this phone has just done

export function view({ state: g, me, pub, players, isHost, act, command, redraw, openGuide }) {
  if (g.phase === 'over') return winnerScreen({ name: NAME, pub, art: art(), ...g, players, me, isHost, command, note: g.tries ? 'It took a tie-break.' : null });

  const { canvas, landed } = follow(g, me, players, redraw);
  const { name, list, does } = naming(players, me), ids = playing(g);
  const waiting = sent?.beat === g.beat && sent.me === me && Date.now() - sent.at < PATIENCE_MS;
  const canAim = () => g.phase === 'aim' && g.flings[me] === null && !waiting;
  const go = (action) => {
    sent = { beat: g.beat, me, at: Date.now() };
    setTimeout(redraw, PATIENCE_MS + 50);
    act(action, g.beat);
    redraw();
  };
  const pull = pulls(canAim, go);

  const aim = g.phase === 'aim', aiming = canAim(), end = g.shot?.ends[me], fell = landed && end?.off;
  const still = ids.filter((id) => g.flings[id] === null && !(id === me && waiting));
  const tip = () => {
    if (aim) {
      if (aiming) return ['Pull back, let go.', g.level ? 'Closest wins.' : 'Aim for the middle.'];
      if (ids.includes(me)) return ['You’re in!', still.length ? `Waiting for ${still.length} more.` : 'Off they go.'];
      if (g.level) return ['It’s a tie!', `${does(g.level, 'has', 'have')} one more go.`];
      return ['You’re in the next game.', 'Watch this one.'];
    }
    if (!landed) return ['Look out!', 'Everyone goes at once.'];
    if (g.level) { const best = closest(g); return best.length === 1 ? [`${does(best, 'wins', 'win')} it!`, 'Closest to the middle.'] : ['Still a tie!', `${list(best)}, go again.`]; }
    if (!end) return ['That’s where they stopped.', isLast(g) ? 'That was the last go.' : 'They start from there next.'];
    if (fell) return ['You fell in!', isLast(g) ? 'No points.' : 'You climb out at the edge.'];
    const got = g.gained[me];
    return got ? [`${got} ${got === 1 ? 'point' : 'points'}!`, isLast(g) ? 'Points were double.' : 'You go from there next.'] : ['No points.', isLast(g) ? 'You missed the rings.' : 'Stop in a ring to score.'];
  };
  const note = (id) => {
    if (aim) return !ids.includes(id) ? '' : still.includes(id) ? '…' : 'In';
    if (!landed || !ids.includes(id)) return '';
    return g.shot.ends[id].off ? 'Fell' : g.gained ? `+${g.gained[id]}` : '';
  };
  const [title, text] = tip();
  const colour = aim ? (aiming ? 'green' : 'lilac') : fell ? 'tomato' : 'green';
  return html`<main class="screen ice ${colour}">${canvas ?? nothing}
    ${gameBar(g.level ? 'Tie-break' : isLast(g) ? 'Last go: double points' : `Go ${g.go} of ${g.goes}`, null, openGuide)}
    ${whosIn({ ...g, scores: Object.fromEntries(g.order.map((id) => [id, shown(id)])), players, me, active: aim ? still : [], down: g.order.filter((id) => !ids.includes(id)), note })}
    <div class="arena" role="img" aria-label=${aiming ? 'The ice. Pull back and let go to fling your pig.' : `The ice, with ${ids.map(name).join(', ')}`}
      @pointerdown=${pull.down} @pointermove=${pull.move} @pointerup=${pull.up} @pointercancel=${pull.up}></div>
    <div class="ice-foot">${aim ? keyed(g.beat, clock(AIM_MS)) : html`<i class="ice-gap"></i>`}
      <div class="ice-row"><p class="ice-tip" role="status"><b>${title}</b> <span>${text}</span></p>${aiming ? html`<button class="btn light" @click=${() => go('stay')}>Stay put</button>` : nothing}</div></div>
  </main>`;
}

// ---- before the game ----

export const modes = [{ id: 'classic', name: 'Classic', blurb: 'Stop in the rings to score. The last go is double.' }];
export const tag = ({ goes }) => `${goes} goes`;
export const art = () => html`${unsafeHTML(iceCover())}`;

const picture = (inside) => html`${unsafeHTML(`<svg class="ice-mark" viewBox="0 0 60 60" aria-hidden="true" stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inside}</svg>`)}`;
const PULLING = '<circle cx="20" cy="42" r="12" fill="#ff86c0"/><path d="M31 31 42 20M36 11 51 9 49 24Z" fill="#f0242e"/>';
const RINGED = '<circle cx="30" cy="30" r="26" fill="#ffe500"/><circle cx="30" cy="30" r="17" fill="#ff8a00"/><circle cx="30" cy="30" r="8" fill="#f0242e"/>';
const BUMPING = '<circle cx="17" cy="38" r="13" fill="#ff86c0"/><circle cx="43" cy="38" r="13" fill="#4fc3ff"/><path d="M30 20V7M20 21 14 11M40 21 46 11" fill="none"/>';
const SPLASHED = '<path d="M4 40q9-10 17 0t17 0 18 0v16H4z" fill="#33bdf7"/><path d="M30 26V8M18 28 11 14M42 28 49 14" fill="none"/>';

const [five, three, one] = RINGS.map(([, points]) => points);
export const guide = (mode, { goes }) => {
  fetchScene().catch(() => {}); // so the 3D is ready when the game starts
  return html`<div class="guide">${heading(NAME)}
  <p class="lead goal">Fling your pig at the middle of the ice, and still be there when everyone stops. Most points after ${goes} goes wins.</p>
  ${howItWorks([
    [picture(PULLING), 'Pull back, let go', 'Pull back anywhere on the ice, like a catapult. Your pig goes the other way. Pull further to go faster.'],
    [picture(BUMPING), 'Everyone goes at once', 'Aim in secret. When everyone is in, or after 12 seconds, all the pigs go and bump each other about.'],
    [picture(RINGED), 'Score where you stop', `${five} points in the middle, then ${three}, then ${one}. You stay there for the next go, so someone may knock you out.`],
    [picture(SPLASHED), 'Don’t fall in', 'Go over the edge and you score nothing. You climb out at the edge for the next go.'],
  ])}
  <div class="card twist"><h2>The last go is worth double</h2><p>If the top is a tie, those players have one more go. The closest to the middle wins.</p></div>
  <h2>Good to know</h2><p>Happy where you are? Tap “Stay put”. If the time runs out, you stay put too. Your own pig has a yellow ring round it.</p></div>`;
};
