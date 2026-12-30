// Pigs on Ice: fling your pig at the middle, all at once, and see who's still there when it stops.
import { iconShape } from '/src/art/icons.js';
import { splash } from '/src/kit/index.js';
import { climbOut, FLING_MS, go, GOES, HOME, home, pretend, RINGS, RINK, worth } from './ice-rules.js';
import { makePig } from './pig.js';
import { explain, later, luck, onLeave, paint, people, screen, space, stop, winner } from './shell.js';
import { along, knotAt } from './slide.js';
import { clearPows, fresh, look, play, pow, refit, wake } from './stage.js';
import { catapult, makeArrow } from './aim.js';
import { dots, flat, join, piece, picture, solid, THREE } from './toon.js';

const SIZE = 0.92, UP = -0.28; // they look up a little, so you can see their faces
let g, pigs, arrow, quit;

function build() {
  const scene = fresh();
  const top = picture((x) => {
    const disc = (r, colour) => { x.fillStyle = colour; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }, line = (r, w) => { x.lineWidth = w; x.strokeStyle = '#111'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); };
    disc(RINK, '#e9fbff'); dots(x, [-RINK, -RINK, RINK * 2, RINK * 2], 0.42, '#7fdcff', (a, b) => Math.hypot(a, b) > RINK - 0.2 ? 0 : (Math.hypot(a, b) - 5) / 3.4);
    [['#ffe500', '#ffb400'], ['#ff8a00', '#f0540a'], ['#f0242e', '#a50f2a']].forEach(([colour, dot], i) => { const r = RINGS[2 - i][0]; x.save(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); disc(r, colour); dots(x, [-r, -r, r * 2, r * 2], 0.34, dot, (a, b) => b / r * 0.9 - 0.1); x.restore(); line(r, 0.13); });
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    for (const [text, at, size] of [['1', 4.15, 1.5], ['3', 2.35, 1.5], ['5', 0, 2.2]]) for (const side of at ? [-1, 1] : [1]) { x.font = `${size}px Bangers`; x.lineWidth = 0.3; x.strokeStyle = '#111'; x.strokeText(text, at * side, 0.1); x.fillStyle = '#fff'; x.fillText(text, at * side, 0.1); }
    x.strokeStyle = '#33bdf7'; x.lineCap = 'round'; x.lineWidth = 0.1; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 5.6 + (i % 4) * 0.35; x.beginPath(); x.arc(Math.cos(a) * 0.5, Math.sin(a) * 0.5, r, a, a + 0.16 + (i % 3) * 0.07); x.stroke(); }
  }, RINK * 2, RINK * 2, 1024);
  const face = flat(top, RINK * 2); face.rotation.x = -Math.PI / 2; face.position.y = 0.01; face.renderOrder = 0;
  const slab = solid(join([piece(new THREE.CylinderGeometry(RINK, RINK * 0.94, 1.1, 56), '#8fe2ff', { at: [0, -0.57, 0], shade: '#0a5fc4' })]), { line: 3.4 });
  scene.add(slab, face);
  pigs = g.players.map((p, i) => { const pig = makePig(p.hex, { size: SIZE }); pig.icon = tag(p); pig.icon.scale.setScalar(1); pig.icon.position.set(0, 2.55, -0.2); pig.group.add(pig.icon); scene.add(pig.group); return pig; });
  arrow = makeArrow(scene);
  const rim = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 2 * Math.PI; return [Math.cos(a) * RINK, 0, Math.sin(a) * RINK]; });
  const box = space(), high = Math.max(1.05, Math.min(1.7, (box.height / box.width) * 1.5 - 0.1)); // the taller the space, the more it's seen from above
  look([0, high, 1], [...rim, [-HOME - 1.5, 0, 0], [HOME + 1.5, 0, 0], [0, 2.6, -HOME - 0.4], [0, -1, RINK * 0.95]], space);
}
/** A round tag with the player's icon, stuck on their pig's back. */
export function tag({ hex, icon, name }) {
  const map = picture((x) => {
    x.fillStyle = '#111'; x.beginPath(); x.arc(0, 0, 12, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 10.4, 0, 7); x.fill(); x.fillStyle = '#111';
    const shape = iconShape(icon);
    if (!shape) { x.font = '16px Bangers'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name[0], 0, 1); return; }
    x.scale(0.6, 0.6); x.translate(-12, -12);
    for (const [, d] of shape.matchAll(/ d="([^"]+)"/g)) { const line = d.startsWith('M6.5 9h10'); if (line) { x.strokeStyle = '#fff'; x.lineWidth = 1.8; x.stroke(new Path2D(d)); } else x.fill(new Path2D(d)); }
    for (const [all, a, b, r] of shape.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) { x.beginPath(); x.arc(a, b, r, 0, 7); if (r > 5) { x.lineWidth = 2.6; x.strokeStyle = '#111'; x.stroke(); } else x.fill(); void all; }
  }, 24, 24, 96);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false })); sprite.scale.setScalar(0.95); sprite.renderOrder = 6; void hex;
  return sprite;
}
const place = (i, { x, z }, turn) => { pigs[i].group.position.set(x, 0, z); pigs[i].group.visible = true; if (turn !== undefined) pigs[i].spin.rotation.set(UP, turn, 0, 'YXZ'); };
const inward = ({ x, z }) => Math.hypot(x, z) < 0.6 ? 0 : Math.atan2(-x, -z);

export function start(n, back) {
  quit = back; onLeave(() => { stop(); back(); });
  const players = people(n);
  g = { players, scores: Array(n).fill(0), spots: players.map((_, i) => home(i, n)), at: 0, phase: 'aim', flings: [], gained: null };
  draw(); build(); nextGo();
}
const last = () => g.at === GOES.medium;
function nextGo() {
  stop(); clearPows();
  g = { ...g, at: g.at + 1, phase: 'aim', flings: g.players.map(() => undefined), gained: null };
  g.spots.forEach((s, i) => { place(i, s, inward(s)); pigs[i].mood('happy'); });
  const top = Math.max(...g.scores); pigs.forEach((p, i) => { p.crown.visible = top > 0 && g.scores[i] === top && g.scores.filter((x) => x === top).length === 1; });
  for (let i = 1; i < g.players.length; i++) later(1200 + luck() * 4500, () => { fling(i, pretend(g.spots, i, 0.17, luck)); });
  later(FLING_MS, () => { g.flings = g.flings.map((f) => f ?? null); slideAll(); });
  draw();
}
function fling(i, how) {
  if (g.phase !== 'aim' || g.flings[i] !== undefined) return;
  g.flings[i] = how;
  play(260, (k) => { pigs[i].spin.position.y = Math.sin(k * Math.PI) * 0.7; });
  if (g.flings.every((f) => f !== undefined)) { stop(); later(350, slideAll); }
  draw();
}
function slideAll() {
  if (g.phase !== 'aim') return;
  stop(); arrow.visible = false;
  const shot = go(g.spots, g.flings), said = new Set(), hits = pigs.map(() => -9);
  g = { ...g, phase: 'slide' }; draw();
  const loud = [...shot.bumps].filter((b) => b[3] > 5).reduce((list, b) => (list.length < 5 && (!list.length || b[0] - list.at(-1)[0] > 0.22) ? [...list, b] : list), []);
  const end = shot.time + 0.75;
  play(end * 1000, (k) => {
    const t = k * end;
    shot.paths.forEach((path, i) => {
      const e = shot.ends[i], pig = pigs[i], knot = knotAt(path, t), p = along(knot, t);
      if (e.off && t > e.at) { const s = t - e.at; pig.group.position.set(p.x, -5.5 * s * s - s * 0.5, p.z); pig.spin.rotation.x = s * 4; pig.shade.visible = false; if (s > 0.7) pig.group.visible = false; if (!said.has(`off${i}`)) { said.add(`off${i}`); pow('Splash!', [p.x, 0, p.z], 'blue'); pig.mood('ouch'); } return; }
      pig.shade.visible = true;
      pig.group.position.set(p.x, 0, p.z);
      const knock = path.filter((q) => q[0] > 0 && q[0] <= t).at(-1);
      if (knock && knock[0] > hits[i]) { hits[i] = knock[0]; pig.mood('ouch'); pig.whirl = (i % 2 ? 1 : -1) * Math.hypot(knock[3], knock[4]) * 0.5; pig.from = pig.spin.rotation.y; }
      const v = Math.hypot(p.vx, p.vz);
      if (!knock) { if (v > 0.3) pig.spin.rotation.y = Math.atan2(p.vx, p.vz); } else pig.spin.rotation.y = pig.from + pig.whirl * (1 - Math.exp(-2.2 * (t - hits[i])));
      const squash = Math.max(0, 1 - (t - hits[i]) * 5) * 0.28; pig.spin.scale.set(SIZE * (1 + squash), SIZE * (1 - squash), SIZE * (1 + squash));
      if (v < 0.1 && t - hits[i] > 0.5) pig.mood('happy');
    });
    for (const b of loud) if (t >= b[0] && !said.has(b)) { said.add(b); pow(['Bonk!', 'Biff!', 'Oink!', 'Thwack!', 'Doof!'][said.size % 5], [b[1], 1.6, b[2]]); }
  }, () => score(shot));
}
function score(shot) {
  const times = last() ? 2 : 1, gained = shot.points.map((p) => p * times);
  g = { ...g, phase: 'scored', gained, ends: shot.ends, scores: g.scores.map((s, i) => s + gained[i]) };
  draw(); clearPows();
  shot.ends.forEach((e, i) => { pigs[i].spin.scale.setScalar(SIZE); if (!e.off && gained[i]) { pow(`+${gained[i]}`, [e.x, 2.2, e.z], i ? 'point' : 'point mine'); } });
  if (worth(shot.ends[0]) === 5) splash({ lines: ['Bang in', 'the middle!'], note: `+${gained[0]}`, tone: 'mini' });
  wake();
  later(2100, () => { g.spots = climbOut(shot.ends); if (last()) { g.phase = 'over'; stop(); draw(); } else nextGo(); });
}
const help = () => explain('Pigs on Ice', 'Pull back anywhere on the screen, then let go to fling your pig. Everyone goes at once. You score for the ring you stop in: 5, 3 or 1. Pigs stay where they stop. Fall in, and you climb out at the edge.');
function draw() {
  if (g.phase === 'over') { paint(winner({ name: 'Pigs on Ice', players: g.players, scores: g.scores, again: () => start(g.players.length, quit) })); return; }
  const mine = g.flings[0], aiming = g.phase === 'aim' && mine === undefined, got = g.gained?.[0], fell = g.ends?.[0].off;
  const title = last() ? 'Last go: double points' : `Go ${Math.max(1, g.at)} of ${GOES.medium}`;
  const left = g.flings.filter((f) => f === undefined).length;
  const tip = aiming ? ['Pull back, let go.', 'Aim for the middle.'] : g.phase === 'aim' ? ['You’re in!', `Waiting for ${left} more.`] : g.phase === 'slide' ? ['Look out!', 'Everyone goes at once.'] : fell ? ['You fell in!', 'You climb out at the edge.'] : got ? [`${got} ${got === 1 ? 'point' : 'points'}!`, 'You stay where you stopped.'] : ['No points.', 'Get into the rings to score.'];
  paint(screen({ colour: aiming || g.phase === 'slide' ? 'green' : g.phase === 'aim' ? 'lilac' : fell ? 'tomato' : 'green', title, players: g.players, scores: g.scores, active: g.phase === 'aim' ? g.players.filter((_, i) => g.flings[i] === undefined).map((p) => p.id) : [], help,
    note: (id) => { const i = +id.slice(1); return g.gained ? (g.ends[i].off ? 'Splash' : `+${g.gained[i]}`) : g.phase === 'aim' ? (g.flings[i] === undefined ? '…' : 'In') : ''; },
    tip, small: aiming ? ['Stay put', () => fling(0, null)] : null, time: g.phase === 'aim' ? [`go${g.at}`, FLING_MS] : null }));
  hook(); refit();
}
function hook() {
  catapult(document.querySelector('.stage'), arrow, {
    full: 150, long: 5, gap: 1.5, pig: () => g.spots[0], can: () => g.phase === 'aim' && g.flings[0] === undefined, go: (how) => { ready(0); fling(0, how); },
    turn: (a, p) => { pigs[0].spin.rotation.y = Math.PI / 2 - a; ready(p); },
  });
}
/** The further back you pull, the lower your pig crouches. */
const ready = (p) => pigs[0].spin.scale.set(SIZE * (1 + p * 0.14), SIZE * (1 - p * 0.22), SIZE * (1 + p * 0.05));
