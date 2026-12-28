import { html, nothing, svg } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import qrcode from 'qrcode-generator';
import { badge } from './badges.js';
import { isPaper } from './paper.js';

/** A heading. In the pop art look its letters are cut out one by one. */
export const heading = (text, cls = '', role = nothing) => (isPaper()
  ? html`<h1 class="cut ${cls}" role=${role} aria-label=${text} style="--long:${Math.max(...text.split(' ').map((w) => w.length))}">${text.split(' ').map((word, i) => html`${i ? ' ' : ''}<span>${[...word].map((letter) => html`<i>${letter}</i>`)}</span>`)}</h1>`
  : html`<h1 class=${cls} role=${role}>${text}</h1>`);

/** Deck of cards: the winner as a king, drawn both ways up. The copy is out of reach of screen readers. */
export const kingCard = (art, title) => html`<div class="king" style="--chars:${Math.max(8, title.length)}">
  <div class="way">${art}${heading(title, '', 'status')}</div><div class="way" aria-hidden="true">${art}<h1 data-text=${title}></h1></div></div>`;

export const backButton = (label, onClick) => html`<button class="round" aria-label=${label} @click=${onClick}>
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>`;

export const helpButton = (onClick) => html`<button class="round help" aria-label="How scoring works" @click=${onClick}>?</button>`;

export const topBar = (title, back, extra) => html`<div class="bar">${back ?? html`<i class="gap"></i>`}<span>${title}</span>${extra ?? html`<i class="gap"></i>`}</div>`;


export function qr(text) {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const n = code.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (code.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return html`<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR code to join this room"
    data-link=${text}>${svg`<path d=${d} fill="#2a1230" shape-rendering="crispEdges"/>`}</svg>`;
}

/** The pub's name, hung up like a sign. */
export const pubSign = (pub, tone = '', role = nothing) => html`<div class="sign ${tone}"><h1 role=${role}>${pub}</h1></div>`;

export const people = (players, me, onTap) => html`<ul class="people">${players.map((p) => {
  const face = html`${badge(p)}<span>${p.id === me ? 'You' : p.name}</span>
    ${p.online ? nothing : html`<small>offline</small>`}`;
  return html`<li class=${p.online ? '' : 'away'}>${onTap && p.id !== me
    ? html`<button aria-label="Remove ${p.name}" @click=${() => onTap(p)}>${face}</button>` : face}</li>`;
})}</ul>`;

const SHAKE_NOTES = {
  waiting: 'Allow motion access if your phone asks.',
  denied: 'Motion access is off, so tap instead. To be asked again, close this tab and reopen the game.',
  missing: 'No motion sensor found here, so tap instead.',
};

/** Tap or shake, chosen on each phone. Kept small: most people set it once, if at all.
 * `where` keeps the copies of this control apart. */
export const tossPicker = (shake, choose, where) => {
  const shaking = shake.status === 'on' || shake.status === 'waiting';
  const option = (label, isShake) => html`<label>
    <input type="radio" name="toss-${where}" .checked=${live(shaking === isShake)}
      @click=${() => choose(isShake)}><span>${label}</span></label>`;
  const note = SHAKE_NOTES[shake.status];
  return html`<fieldset class="toss"><legend>Toss by</legend>
    <div class="options"><i aria-hidden="true">Toss by</i>${option('Tap', false)}${option('Shake', true)}</div>
    ${note ? html`<p role="status">${note}</p>` : nothing}</fieldset>`;
};

/** One choice at a time: swipe it or use the arrows. go(-1) and go(1) move it. */
let touchX = null;
export const carousel = ({ label, at, count, go, slide }) => html`<div class="carousel" role="group" aria-label=${label}
  @touchstart=${(e) => { touchX = e.touches[0].clientX; }}
  @touchend=${(e) => {
    const moved = e.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1);
  }}>
  <button class="prev" aria-label="Shorter" ?disabled=${at === 0} @click=${() => go(-1)}></button>
  <div class="slide" role="status">${slide}<i class="dots" aria-hidden="true">${Array.from({ length: count }, (_, i) => html`<i class=${i === at ? 'on' : ''}></i>`)}</i></div>
  <button class="next" aria-label="Longer" ?disabled=${at === count - 1} @click=${() => go(1)}></button></div>`;
