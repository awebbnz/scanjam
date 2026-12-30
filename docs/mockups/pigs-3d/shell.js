// What the three mock-ups share: pretend people, timers, and the frame round the 3D.
import { html, nothing, render } from 'lit-html';
import { keyed } from 'lit-html/directives/keyed.js';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { clock, hideSplash, whosIn, winnerScreen } from '/src/kit/index.js';
import { backButton, helpButton, topBar } from '/src/ui/parts.js';
import { pigSVG } from '/src/art/pigs.js';
import { COLOURS } from '/src/profile.js';
import { canvas, clearPows } from './stage.js';

export { html, nothing };
export const me = 'p0', PUB = 'The White Swan';
const PEOPLE = [['You', 1, 5], ['Mia', 2, 2], ['Christopher', 3, 0], ['Tom', 5, 6], ['Ava', 0, 3], ['Jo', 4, 1], ['Priya', 6, 4], ['Sam', 7, 7]];
export const people = (n) => PEOPLE.slice(0, n).map(([name, colour, icon], i) => ({ id: `p${i}`, name, colour, icon, hex: COLOURS[colour][1] }));
const seed = new URLSearchParams(location.search).get('seed');
let s = +seed || 1;
export const luck = seed ? () => { s = (s * 16807) % 2147483647; return s / 2147483647; } : Math.random;

const app = document.getElementById('app');
let timers = [], leave = () => {};
export const later = (ms, go) => timers.push(setTimeout(go, ms));
export const stop = () => { timers.forEach(clearTimeout); timers = []; hideSplash(); clearPows(); };
export const onLeave = (go) => { leave = go; };
export const paint = (what) => render(what, app);
/** The free space the 3D can use, between the scores and whatever is at the bottom. */
export const space = () => document.querySelector('.stage')?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };

/** A screen of play. `time` is [name, ms] for a bar that runs down, and a new name starts it again. */
export const screen = ({ colour, title, players, scores, active, note, down, tip, small, time, help }) => html`<main class="screen ${colour} threeD">${canvas}
  ${topBar(title, backButton('Back to the ideas', () => leave()), helpButton(help))}
  ${whosIn({ order: players.map((p) => p.id), scores: Object.fromEntries(players.map((p, i) => [p.id, scores[i]])), players, me, active, down, note })}
  <div class="stage"></div>
  <div class="foot">${time ? keyed(time[0], clock(time[1])) : html`<i class="noclock"></i>`}<div class="tiprow"><p class="tip" role="status"><b>${tip[0]}</b> ${tip[1]}</p>${small ? html`<button class="btn light" @click=${small[1]}>${small[0]}</button>` : nothing}</div></div></main>`;
/** The ? button: how to play, in a few words. */
export const explain = (name, text) => { const box = document.createElement('dialog'); box.className = 'explain'; render(html`<div class="card"><h2>${name}</h2><p>${text}</p></div><button class="btn" @click=${() => box.close()}>Got it</button>`, box); box.onclose = () => box.remove(); document.body.append(box); box.showModal(); };
export const winner = ({ name, players, scores, again, note }) => {
  const by = Object.fromEntries(players.map((p, i) => [p.id, scores[i]])), top = players.reduce((a, b) => (by[b.id] > by[a.id] ? b : a));
  return winnerScreen({ name, pub: PUB, art: html`${unsafeHTML(pigSVG('feet'))}`, winner: top.id, order: players.map((p) => p.id), scores: by, players, me, isHost: true, command: (what) => (what === 'startGame' ? again() : leave()), note });
};
