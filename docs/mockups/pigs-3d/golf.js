// Hog in One: everyone plays the same hole at once, and passes through each other.
import { splash } from '/src/kit/index.js';
import { COURSE, CUP, hit, HOLE_MS, MOST, PIG, points, pretend } from './golf-rules.js';
import { makePig } from './pig.js';
import { tag } from './ice.js';
import { explain, later, luck, onLeave, paint, people, screen, space, stop, winner } from './shell.js';
import { along, knotAt } from './slide.js';
import { clearPows, fresh, look, play, pow, refit, wake } from './stage.js';
import { catapult, makeArrow } from './aim.js';
import { dots, flat, join, piece, picture, solid, THREE } from './toon.js';

const SIZE = 0.62, HOLES = COURSE.length;
let g, pigs, arrow, quit;
const hole = () => COURSE[g.at];

function build() {
  const scene = fresh(), { outline, blocks, posts, mud, cup } = hole(), W = 12, D = 21;
  const shape = (x) => { x.beginPath(); outline.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
  const grass = picture((x) => {
    shape(x); x.clip(); x.fillStyle = '#7be04a'; x.fillRect(-W, -D, W * 2, D * 2); x.fillStyle = '#a4ee6c'; for (let z = -9; z < 9; z += 3) x.fillRect(-W, z, W * 2, 1.5);
    dots(x, [-6, -9, 12, 18], 0.4, '#1f9a3f', (a, b) => (b + 2) / 13 + (a / 12) * 0.5);
    for (const [a, b, r] of mud) { x.fillStyle = '#111'; const blob = (big) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = (i / 40) * 2 * Math.PI, q = r * (1 + 0.1 * Math.sin(t * 5)) + big; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); }; blob(0.12); x.fillStyle = '#9a5a2c'; blob(0); dots(x, [a - r, b - r, r * 2, r * 2], 0.3, '#5e2f12', (c, d) => Math.hypot(c - a, d - b) < r * 0.85 ? 0.45 + (d - b) * 0.3 : 0); }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cup[0], cup[1], CUP + 0.2, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(cup[0], cup[1], CUP, 0, 7); x.fill();
  }, W, D, 900);
  const floor = flat(grass, W, D); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; floor.renderOrder = 0; scene.add(floor);
  const base = new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, -b)));
  scene.add(solid(piece(new THREE.ExtrudeGeometry(base, { depth: 1, bevelEnabled: false }), '#b96a2e', { turn: [-Math.PI / 2, 0, 0], at: [0, -1.02, 0], shade: '#5e2f12' }), { line: 3.4 }));
  const rail = [];
  outline.forEach(([a, b], i) => { const [c, d] = outline[(i + 1) % outline.length], long = Math.hypot(c - a, d - b), parts = Math.max(1, Math.round(long / 1.8)); for (let k = 0; k < parts; k++) { const t = (k + 0.5) / parts; rail.push(piece(new THREE.BoxGeometry(long / parts, 0.62, 0.42), k % 2 ? '#ffffff' : '#f0242e', { at: [a + (c - a) * t, 0.31, b + (d - b) * t], turn: [0, -Math.atan2(d - b, c - a), 0], shade: k % 2 ? '#c9a5b5' : '#8e0a1c' })); } });
  scene.add(solid(join(rail)));
  for (const [x, z, w, d] of blocks) scene.add(solid(join([piece(new THREE.BoxGeometry(w, 0.95, d), '#ffd23b', { at: [x, 0.48, z], shade: '#f0820a' }), ...[-0.3, 0.3].map((k) => piece(new THREE.BoxGeometry(0.12, 1, d + 0.06), '#f0540a', { at: [x + k * w, 0.49, z], shade: null }))]), { line: 2.6 }));
  for (const [x, z, r] of posts) scene.add(solid(join([piece(new THREE.CylinderGeometry(r * 0.72, r * 0.8, 0.8, 24), '#ffffff', { at: [x, 0.4, z], shade: '#b48cff' }), piece(new THREE.SphereGeometry(r * 1.08, 26, 12, 0, 7, 0, Math.PI / 2), '#ff4fa3', { at: [x, 0.72, z], scale: [1, 0.72, 1], shade: '#a3127a' }), ...[[0, 0], [0.55, 0.3], [-0.5, 0.4], [0.1, -0.62]].map(([a, b]) => piece(new THREE.SphereGeometry(0.17 * r, 10, 8), '#ffe500', { at: [x + a * r, 0.72 + 0.74 * r * Math.sqrt(1 - a * a - b * b), z + b * r], shade: null }))]), { line: 2.6 }));
  scene.add(solid(join([piece(new THREE.CylinderGeometry(0.07, 0.07, 3, 8), '#ffffff', { at: [cup[0], 1.5, cup[1] - CUP], shade: '#999999' }), piece(new THREE.BoxGeometry(1.5, 0.9, 0.08), '#ffe500', { at: [cup[0] + 0.78, 2.5, cup[1] - CUP], shade: '#ff8a00' })]), { line: 2.2 }));
  pigs = g.players.map((p) => { const pig = makePig(p.hex, { size: SIZE, halo: 2.4, line: 1.6 }); pig.icon = tag(p); pig.icon.scale.setScalar(0.85); pig.icon.position.set(0, 1.75, 0); pig.group.add(pig.icon); scene.add(pig.group); return pig; });
  arrow = makeArrow(scene, 0.8);
  const xs = outline.map(([a]) => a), wide = Math.max(...xs.map(Math.abs)) + 0.3;
  look([0, 1.3, 1], [[-wide, 0, 9.2], [wide, 0, 9.2], [-wide, 0, -9.2], [wide, 0, -9.2], [cup[0], 3.2, cup[1] - CUP - 0.3], [0, -0.9, 9.2]], space);
}
/** You're on the tee. The others wait beside and behind you, so you can see everyone. */
const lineUp = ({ tee, outline }, i) => { if (!i) return { x: tee[0], z: tee[1] - 0.6 }; const low = outline.filter(([, z]) => z > 8).map(([x]) => x), half = (Math.max(...low) - Math.min(...low)) / 2 - 0.95; return i < 3 ? { x: tee[0] + (i === 1 ? -half : half), z: tee[1] - 0.1 } : { x: tee[0] + ((i - 5) / 2) * half, z: tee[1] + 1 }; };
const mark = (i, spot) => { const p = pigs[i]; p.group.position.set(spot.x, 0, spot.z); };

export function start(n, back) {
  quit = back; onLeave(() => { stop(); back(); });
  const players = people(n);
  g = { players, scores: Array(n).fill(0), at: 0, phase: 'play', won: Array(n).fill(0), hits: Array(n).fill(0), done: Array(n).fill(false) };
  startHole(0);
}
function startHole(at) {
  stop(); clearPows();
  const n = g.players.length, tee = COURSE[at].tee;
  g = { ...g, at, phase: 'play', busy: false, hits: Array(n).fill(0), done: Array(n).fill(false), spots: g.players.map((_, i) => lineUp(COURSE[at], i)), won: Array(n).fill(0) };
  draw(); build(); draw(); g.spots.forEach((s, i) => { mark(i, s); pigs[i].spin.rotation.y = Math.PI; pigs[i].icon.visible = true; });
  for (let i = 1; i < n; i++) later(1500 + luck() * 3500, () => bot(i));
  later(HOLE_MS, endHole);
}
const bot = (i) => { if (g.phase === 'play' && !g.done[i]) shoot(i, pretend(hole(), g.spots[i], 0.1, luck, 30)); };
function shoot(i, how) {
  const at = g.at, r = hit(hole(), g.spots[i], how), pig = pigs[i], said = new Set();
  g.hits[i]++; if (!i) g.busy = true; draw();
  const from = { ...g.spots[i] }, tail = r.end.sunk ? 0.35 : 0, end = r.time + tail; let rolled = 0, was = from;
  play(end * 1000, (k) => {
    if (at !== g.at) return;
    const t = k * end, p = along(knotAt(r.path, Math.min(t, r.time)), Math.min(t, r.time)), step = Math.hypot(p.x - was.x, p.z - was.z), v = Math.hypot(p.vx, p.vz);
    rolled += step / PIG; was = p;
    const drop = r.end.sunk && t > r.end.at ? (t - r.end.at) / 0.35 : 0;
    pig.group.position.set(p.x, 0, p.z); if (v > 0.2) pig.spin.rotation.set(rolled, Math.atan2(p.vx, p.vz), 0, 'YXZ');
    const lift = v > 0.2 ? 0.62 * SIZE : 0; pig.spin.position.set(0, lift - drop * 2.4, 0);
    // It rolls about its own middle, not its feet.
    const c = 0.95 * SIZE; pig.spin.position.y += c - Math.cos(rolled) * c - (v > 0.2 ? lift : 0); const a = pig.spin.rotation.y; pig.spin.position.x = -Math.sin(rolled) * c * Math.sin(a); pig.spin.position.z = -Math.sin(rolled) * c * Math.cos(a);
    pig.icon.visible = v < 0.2 && !drop; pig.mood(v > 5 ? 'ouch' : 'happy');
    if (!i) for (const b of r.bumps) if (t >= b[0] && b[3] > 5 && !said.has(b) && said.size < 3) { said.add(b); pow(['Boing!', 'Bonk!', 'Oink!'][said.size % 3], [b[1], 1, b[2]]); }
  }, () => { if (at === g.at) stopped(i, r); }, { always: false });
}
function stopped(i, r) {
  if (g.phase !== 'play') return;
  g.spots[i] = r.end; if (!i) g.busy = false;
  const pig = pigs[i]; pig.spin.rotation.set(0, Math.PI, 0); pig.spin.position.set(0, 0, 0); pig.mood('happy');
  if (r.end.sunk) {
    g.done[i] = true; g.won[i] = points(g.hits[i]); pig.group.visible = false;
    pow(i ? 'Plop!' : `+${g.won[i]}`, [r.end.x, 1, r.end.z], i ? 'blue' : 'point mine');
    if (!i && g.hits[0] === 1) splash({ lines: ['Hog', 'in one!'], note: `+${g.won[0]}`, tone: 'good' });
  } else if (g.hits[i] >= MOST) g.done[i] = true;
  else if (i) later(1400 + luck() * 3500, () => bot(i));
  if (g.done.every(Boolean)) { stop(); later(1100, endHole); }
  draw();
}
function endHole() {
  if (g.phase !== 'play') return;
  stop(); g = { ...g, phase: 'scored', scores: g.scores.map((s, i) => s + g.won[i]) }; draw();
  later(3000, () => { if (g.at === HOLES - 1) { g.phase = 'over'; stop(); draw(); } else startHole(g.at + 1); });
}
const help = () => explain('Hog in One', 'Pull back anywhere on the screen, then let go to roll your pig. Everyone plays at the same time, and pigs roll through each other. The fewer hits you take, the more points: 10 for one, then 7, 5, 4, 3, 2 and 1.');
function draw() {
  if (g.phase === 'over') { paint(winner({ name: 'Hog in One', players: g.players, scores: g.scores, again: () => start(g.players.length, quit) })); return; }
  const live = g.phase === 'play', mine = live && !g.done[0], left = g.done.filter((d) => !d).length;
  const tip = !live ? [g.won[0] ? `${g.won[0]} points!` : 'No points.', g.won[0] ? `In the hole in ${g.hits[0]}.` : 'You didn’t get in.'] : mine ? (g.busy ? ['Go on…', `That’s hit ${g.hits[0]}.`] : [g.hits[0] ? `Hit ${g.hits[0] + 1} of ${MOST}.` : 'Pull back, let go.', 'Get your pig in the hole.']) : [g.won[0] ? `In! ${g.won[0]} points.` : 'Out of hits.', `${left} still playing.`];
  paint(screen({ colour: mine ? 'green' : live ? 'lilac' : g.won[0] ? 'green' : 'tomato', title: `Hole ${g.at + 1} of ${HOLES}`, players: g.players, scores: g.scores, active: mine ? ['p0'] : [], help,
    note: (id) => { const i = +id.slice(1); return !live ? `+${g.won[i]}` : g.done[i] ? (g.won[i] ? 'In' : 'Out') : g.hits[i] ? `${g.hits[i]} ${g.hits[i] === 1 ? 'hit' : 'hits'}` : '…'; }, tip, time: live ? [`hole${g.at}`, HOLE_MS] : null }));
  catapult(document.querySelector('.stage'), arrow, { full: 170, long: 4.6, gap: 1.2, pig: () => g.spots[0], can: () => g.phase === 'play' && !g.done[0] && !g.busy, go: (how) => shoot(0, how), turn: (a) => { pigs[0].spin.rotation.y = Math.PI / 2 - a; } });
  refit();
}
/** For the pictures: go straight to a hole. */
export const jump = (at) => startHole(at);
