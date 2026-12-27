import { html, nothing, svg } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import qrcode from 'qrcode-generator';

export const backButton = (label, onClick) => html`<button class="round" aria-label=${label} @click=${onClick}>
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>`;

export const helpButton = (onClick) => html`<button class="round help" aria-label="How scoring works" @click=${onClick}>?</button>`;

export const topBar = (title, back) => html`<div class="bar">${back ?? html`<i class="gap"></i>`}<span>${title}</span><i class="gap"></i></div>`;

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
export const pubSign = (pub) => html`<div class="sign"><h1>${pub}</h1></div>`;

export const people = (players, me, onTap) => html`<ul class="people">${players.map((p) => {
  const face = html`<i class="dot" style="background:${p.hex}">${p.name[0]}</i><span>${p.name}${p.id === me ? ' (you)' : ''}</span>
    ${p.online ? nothing : html`<small>offline</small>`}`;
  return html`<li class=${p.online ? '' : 'away'}>${onTap && p.id !== me
    ? html`<button aria-label="Remove ${p.name}" @click=${() => onTap(p)}>${face}</button>` : face}</li>`;
})}</ul>`;

const SHAKE_NOTES = {
  waiting: 'Allow motion access if your phone asks.',
  denied: 'Motion access is off, so tap instead. To be asked again, close this tab and reopen the game.',
  missing: 'No motion sensor found here, so tap instead.',
};

/** Two choices side by side. `name` must be unique on the page. */
export const pairPicker = ({ name, legend, labels, second, choose, note }) => html`<fieldset class="toss"><legend>${legend}</legend>
  <div class="options">${labels.map((label, i) => html`<label>
    <input type="radio" name=${name} .checked=${live(second === Boolean(i))}
      @click=${() => choose(Boolean(i))}><span>${label}</span></label>`)}</div>
  ${note ? html`<p role="status">${note}</p>` : nothing}</fieldset>`;

/** Tap or shake, chosen on each phone. `where` keeps the copies of this control apart. */
export const tossPicker = (shake, choose, where) => pairPicker({
  name: `toss-${where}`, legend: 'Toss the pigs by', labels: ['Tap to toss', 'Shake to toss'], choose,
  second: shake.status === 'on' || shake.status === 'waiting', note: SHAKE_NOTES[shake.status],
});
