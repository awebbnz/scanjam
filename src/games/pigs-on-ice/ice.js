// What's on the ice right now, on this phone: playing the host's slide, and your aim before you let go.
// It draws in 3D where it can, and flat from above where it can't, and only while something moves.
import { calm, splash } from '../../kit/index.js';
import { startFlat } from './flat.js';
import { facing, inward, pose } from './replay.js';
import { FULL, LAND_MS, playing, seat, TURN, worth } from './rules.js';

const PULL = 150, LEAST = 0.08; // pixels of pull for full power, and the least that counts
const WAIT_MS = 600; // the flat ice shows if the 3D takes longer than this
const TURN_MS = 350, HOP_MS = 260, SLOW_FRAME = 40;
const KNOCKS = ['Bonk!', 'Biff!', 'Oink!', 'Thwack!', 'Doof!'];
const now = () => performance.now();

let redraw = () => {}, scene = null, flat = null, fetching = null, starting = null, waited = false, settled = false;
/** Fetches the 3D ahead of time, while people read the rules. */
export const fetchScene = () => { fetching ??= import('./scene.js'); fetching.catch(() => {}); return fetching; };
function start() {
  setTimeout(() => { waited = true; redraw(); }, WAIT_MS);
  return document.fonts.load('20px Bangers').catch(() => {}).then(fetchScene).then((m) => { scene = m.startScene(() => redraw()); }).catch(() => {}).then(() => { settled = true; redraw(); });
}
const picture = () => (scene?.ready() ? scene : settled || waited ? (flat ??= startFlat()) : null);

// ---- what this phone has seen ----
let g = null, me = null, people = [], drawing = false;
let began = 0, landed = true, frames = 0, said = new Set(); // the slide
let aimed = 0, turns = {}, wet = [], hops = {}; // since the last one
let pull = null; // { id, x, y, dx, dy }

const watching = () => !g.seats.includes(me);
/** Everyone sees their own place on the edge at the bottom, so your pig starts nearest you. */
const spun = () => (watching() ? 0 : Math.PI / 2 - seat(g, me));
const toScreen = ({ x, z, ...rest }, by = spun()) => ({ ...rest, x: x * Math.cos(by) - z * Math.sin(by), z: x * Math.sin(by) + z * Math.cos(by) });
const length = (shot) => shot.time + LAND_MS / 1000;

/** Call on every draw with the latest from the host. Gives the canvas to show, and whether the slide is over so its points can be shown. */
export function follow(state, player, players, again) {
  redraw = again;
  starting ??= start();
  const was = g;
  g = state; me = player; people = players;
  if (g.phase === 'aim' && was?.phase === 'aim' && was.beat === g.beat) for (const id of playing(g)) if (was.flings[id] === null && g.flings[id]) hops[id] = now();
  if (was?.beat !== g.beat || was?.phase !== g.phase) {
    pull = null; hops = {};
    if (g.phase === 'slide') {
      const live = was?.phase === 'aim' && was.beat === g.beat - 1; // a page opened partway goes straight to the end
      began = now(); frames = 0; said = new Set(); landed = !live || calm.matches;
      if (live && landed) requestAnimationFrame(points);
    } else { aimed = was?.phase === 'slide' && was.beat === g.beat - 1 && !calm.matches ? now() : -Infinity; if (aimed === -Infinity) turns = {}; }
  }
  wake();
  return { canvas: picture()?.canvas, landed: g.phase !== 'slide' || landed };
}

// ---- drawing ----
function wake() { if (!drawing) { drawing = true; requestAnimationFrame(frame); } }

function poses() {
  const ids = playing(g), at = now(), top = Math.max(...g.order.map((id) => shown(id))), first = g.order.filter((id) => shown(id) === top);
  return ids.map((id, i) => {
    let p;
    if (g.phase === 'slide') p = pose(g.shot, id, i, landed ? length(g.shot) : Math.min(length(g.shot), (at - began) / 1000));
    else {
      const spot = g.spots[id], k = Math.min(1, (at - aimed) / TURN_MS), hop = hops[id] ? Math.min(1, (at - hops[id]) / HOP_MS) : 1, rest = inward(spot), from = turns[id] ?? rest;
      p = { id, ...spot, y: Math.sin(hop * Math.PI) * 0.7 - (wet.includes(id) ? (1 - k) * 1.6 : 0), turn: from + Math.atan2(Math.sin(rest - from), Math.cos(rest - from)) * k, tilt: 0, squash: 0, ouch: false, afloat: true, gone: false };
      if (id === me && Array.isArray(g.flings[me])) p.turn = Math.PI / 2 - (g.flings[me][0] / TURN) * 2 * Math.PI;
    }
    const by = spun(), { hex, icon, name } = people.find((q) => q.id === id) ?? { hex: '#d9d2dc', icon: 0, name: '?' };
    return { ...toScreen(p, by), turn: p.turn - by, hex, icon, name, mine: id === me, crown: top > 0 && first.length === 1 && first[0] === id };
  });
}
/** Someone's score as it stands on this phone: the go's points arrive when the pigs have stopped. */
export const shown = (id) => g.scores[id] - (g.phase === 'slide' && !landed ? g.gained?.[id] ?? 0 : 0);

function frame() {
  drawing = false;
  const area = document.querySelector('.arena'), view = picture();
  if (!g || g.phase === 'over' || !area || !view) return;
  const all = poses(), aim = aiming(view);
  if (aim) { const mine = all.find((p) => p.mine); if (mine) { mine.turn = facing(Math.cos(aim.way), Math.sin(aim.way)); mine.squash = aim.power * 0.18; } }
  view.draw(all, aim?.power > LEAST ? aim : null, area.getBoundingClientRect());
  if (g.phase === 'slide' && !landed) { frames++; tell(view); }
  const busy = g.phase === 'slide' ? !landed : now() - aimed < TURN_MS || Object.values(hops).some((t) => now() - t < HOP_MS);
  if (busy) wake();
}
function tell(view) {
  const t = (now() - began) / 1000, { shot } = g;
  const say = (key, text, at, tone) => { if (said.has(key)) return; said.add(key); pow(text, view.onPage(toScreen(at)), tone); };
  shot.bumps.forEach(([when, x, z], i) => { if (t >= when) say(i, KNOCKS[(i + g.beat) % KNOCKS.length], { x, y: 1.6, z }); });
  for (const id of playing(g)) { const { off, x, z } = shot.ends[id]; if (off && t >= off) say(id, 'Splash!', { x, y: 0, z }, 'blue'); }
  if (t < length(shot)) return;
  landed = true;
  if ((now() - began) / frames > SLOW_FRAME) view.soften(); // this phone is struggling
  redraw();
  points();
}
/** The points pop up over the pigs, and what's needed for the next go is kept. */
function points() {
  const view = picture();
  if (!view || g.phase !== 'slide') return;
  const ids = playing(g), { ends } = g.shot;
  wet = ids.filter((id) => ends[id].off);
  turns = Object.fromEntries(ids.map((id, i) => [id, pose(g.shot, id, i, length(g.shot)).turn]));
  for (const id of wet) delete turns[id];
  document.querySelectorAll('.pow').forEach((el) => el.remove());
  if (!g.gained) return;
  for (const id of ids) if (g.gained[id]) pow(`+${g.gained[id]}`, view.onPage(toScreen({ ...ends[id], y: 2.2 })), id === me ? 'point mine' : 'point');
  if (ends[me] && worth(ends[me]) === 5 && worth(g.spots[me]) !== 5) splash({ lines: ['Bang in', 'the middle!'], note: `+${g.gained[me]}`, tone: 'mini' });
}
/** A comic word that bursts on the page. */
function pow(text, [x, y], tone = '') {
  const el = document.createElement('b');
  el.className = `pow ${tone}`; el.textContent = text; el.setAttribute('aria-hidden', 'true');
  el.style.left = `${Math.max(56, Math.min(innerWidth - 56, x))}px`; el.style.top = `${y}px`;
  document.body.append(el);
  setTimeout(() => el.remove(), 1100);
}
globalThis.addEventListener?.('resize', () => wake());

// ---- aiming ----
/** The way your pig would go, as { x, z, way, power } on the screen's side of the turn. It goes the opposite way to your finger, as you see it. */
function aiming(view) {
  if (!pull) return null;
  const s = toScreen(g.spots[me]), [x, y] = view.onPage({ ...s, y: 0 }), far = Math.hypot(pull.dx, pull.dy) || 1;
  const to = view.onGround(x - (pull.dx / far) * 40, y - (pull.dy / far) * 40);
  return to && { x: s.x, z: s.z, way: Math.atan2(to.z - s.z, to.x - s.x), power: Math.min(1, far / PULL) };
}
const drag = (e) => { if (pull?.id !== e.pointerId) return; pull.dx = e.clientX - pull.x; pull.dy = e.clientY - pull.y; wake(); };
/** Pulling back anywhere on the ice. can() says whether you may, and go('fling:...') is what you did. */
export const pulls = (can, go) => ({
  down(e) {
    if (pull || !can() || !picture()) return;
    pull = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ }
  },
  move: drag,
  up(e) {
    if (pull?.id !== e.pointerId) return;
    drag(e);
    const aim = aiming(picture());
    pull = null; wake();
    if (e.type !== 'pointerup' || !aim || aim.power <= LEAST || !can()) return; // let go near where they started to think again
    const way = (((aim.way - spun()) / (2 * Math.PI)) % 1 + 1) % 1;
    go(`fling:${Math.round(way * TURN) % TURN}:${Math.round(aim.power * FULL)}`);
  },
});
