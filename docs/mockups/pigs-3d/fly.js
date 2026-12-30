// Pigs Might Fly: flick a winged pig at the board. Everyone throws at the same board at the same time.
import { splash } from '/src/kit/index.js';
import { FLIGHT, IDEAL, lands, RINGS, sway, THROW_MS, THROWS, worth } from './fly-rules.js';
import { makePig } from './pig.js';
import { explain, later, luck, onLeave, paint, people, screen, space, stop, winner } from './shell.js';
import { clearPows, drags, fresh, look, play, pow, refit } from './stage.js';
import { dots, flat, join, piece, picture, solid, THREE } from './toon.js';

const ROUNDS = 3, BIG = RINGS.at(-1)[0], AWAY = -9, HIGH = 5.4, FROM = [0, 0.1, 1.5];
let g, board, held, crowd, clockT = 0, quit;

function build() {
  const scene = fresh(); clockT = 0;
  const floor = picture((x) => { x.fillStyle = '#ffe500'; x.fillRect(-8, -8, 16, 16); x.fillStyle = '#ffb400'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) x.fillRect(-8 + i * 2, -8 + j * 2, 2, 2); dots(x, [-8, -8, 16, 16], 0.5, '#ff6a00', (a, b) => (b + 4) / 14); }, 16, 16, 512);
  const ground = flat(floor, 12, 15); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.01, -4.5); ground.renderOrder = 0;
  scene.add(ground, solid(piece(new THREE.BoxGeometry(12, 0.8, 15), '#ff8a00', { at: [0, -0.42, -4.5], shade: '#a83a00' }), { line: 3.4 }));
  board = new THREE.Group(); board.position.set(0, HIGH, AWAY);
  const face = picture((x) => {
    [['#7be04a', '#1f9a3f'], ['#33bdf7', '#0a5fc4'], ['#ffe500', '#ff8a00'], ['#f0242e', '#8e0a1c']].forEach(([colour, dot], i) => { const r = RINGS[3 - i][0]; x.save(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); x.fillStyle = colour; x.fillRect(-r, -r, r * 2, r * 2); dots(x, [-r, -r, r * 2, r * 2], 0.19, dot, (a, b) => (b / r) * 0.8 - 0.1); x.restore(); x.lineWidth = 0.07; x.strokeStyle = '#111'; x.beginPath(); x.arc(0, 0, r - 0.03, 0, 7); x.stroke(); });
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#111';
    for (const [text, at, size] of [['10', 0, 0.62], ['5', 0.9, 0.6], ['3', 1.68, 0.7], ['1', 2.55, 0.75]]) for (const side of at ? [-1, 1] : [1]) { x.font = `${size}px Bangers`; x.lineWidth = 0.14; x.strokeText(text, at * side, 0.04); x.fillStyle = '#fff'; x.fillText(text, at * side, 0.04); }
  }, BIG * 2, BIG * 2, 768);
  const top = flat(face, BIG * 2); top.position.z = 0.31; top.renderOrder = 1.5;
  board.add(solid(piece(new THREE.CylinderGeometry(BIG + 0.32, BIG + 0.32, 0.6, 48), '#b96a2e', { turn: [Math.PI / 2, 0, 0], shade: '#5e2f12' }), { line: 3.2, halo: 3.4 }), top);
  board.add(solid(join([-1, 1].map((s) => piece(new THREE.BoxGeometry(0.42, HIGH, 0.42), '#b96a2e', { at: [s * 1.7, -HIGH / 2 - 0.4, -0.5], shade: '#5e2f12' }))), { line: 2.4 }));
  scene.add(board);
  crowd = g.players.slice(1).map((p, i, all) => { const pig = makePig(p.hex, { size: 0.62, halo: 2.4, line: 1.7 }), s = i % 2 ? 1 : -1, k = Math.floor(i / 2); pig.group.position.set(s * (4.3 - (k % 2) * 0.7), 0, AWAY + 0.4 + k * 2.1); pig.spin.rotation.y = s > 0 ? -0.75 : 0.75; scene.add(pig.group); void all; return pig; });
  held = makePig(g.players[0].hex, { pose: 'fly', size: 0.95 }); scene.add(held.group); rest();
  const box = space(); // a short space is seen from lower down, so the board stays big
  look([0, box.height < box.width ? 0.12 : 0.3, 1], [[-4.5, HIGH, AWAY], [4.5, HIGH, AWAY], [0, HIGH + BIG + 0.9, AWAY], [0, 0.2, 3], [-3.2, 0, 2.2], [3.2, 0, 2.2]], space);
}
const rest = () => { held.group.position.set(...FROM); held.spin.rotation.set(-0.2, Math.PI, 0); held.group.visible = g.left[0] > 0 && g.phase === 'throw'; };

export function start(n, back) {
  quit = back; onLeave(() => { stop(); back(); });
  const players = people(n);
  g = { players, scores: Array(n).fill(0), at: 0, phase: 'throw', left: Array(n).fill(THROWS), won: Array(n).fill(0), said: '' };
  startRound(0);
}
function startRound(at) {
  stop(); clearPows();
  const n = g.players.length; g = { ...g, at, phase: 'throw', left: Array(n).fill(THROWS), won: Array(n).fill(0), flying: 0, said: '' };
  draw(); build(); draw();
  play(THROW_MS + 1500, (() => { let was = 0; return (k) => { if (g.at !== at || g.phase !== 'throw') return; const t = k * (THROW_MS + 1500) / 1000; clockT += t - was; was = t; board.position.x = sway(at, clockT); }; })(), () => {}, { always: at > 0 });
  for (let i = 1; i < n; i++) for (let k = 0; k < THROWS; k++) later(1500 + k * 3200 + luck() * 2600, () => { const bell = () => (luck() + luck() + luck() - 1.5) * 1.5; toss(i, { x: bell() * 1.35, y: bell() * 1.35 }); });
  later(THROW_MS, endRound);
}
function toss(i, land) {
  if (g.phase !== 'throw' || !g.left[i]) return;
  g.left[i]--; g.flying++;
  const at = g.at, mine = !i, pig = makePig(g.players[i].hex, { pose: 'fly', size: mine ? 0.95 : 0.6, halo: 2, line: 1.5, ground: false });
  const from = mine ? new THREE.Vector3(...FROM) : crowd[i - 1].group.position.clone().add(new THREE.Vector3(0, 1.4, 0.6)), x = Math.max(-5.5, Math.min(5.5, land.x)), y = HIGH + land.y;
  board.parent.add(pig.group); if (mine) held.group.visible = false;
  if (!mine) play(260, (k) => { crowd[i - 1].spin.position.y = Math.sin(k * Math.PI) * 0.8; });
  draw();
  play(FLIGHT * 1000, (k) => {
    pig.group.position.set(from.x + (x - from.x) * k, from.y + (y - from.y) * k + Math.sin(k * Math.PI) * 1.6, from.z + (AWAY + 1.2 - from.z) * k);
    pig.spin.rotation.set(-0.5 + k * 0.5, Math.PI + Math.sin(k * 20) * 0.15, 0); pig.spin.scale.setScalar((mine ? 0.95 : 0.6) + (0.46 - (mine ? 0.95 : 0.6)) * k);
  }, () => {
    g.flying--; if (g.at !== at) return;
    const dx = x - board.position.x, dy = land.y, got = worth(dx, dy) * (at === ROUNDS - 1 ? 2 : 1);
    g.won[i] += got; if (mine) g.said = got ? `+${got}` : 'Missed';
    pow(got ? `+${got}` : 'Oof!', [x, Math.max(1, y) + 0.6, AWAY + 1], got ? (mine ? 'point mine' : 'point') : 'blue');
    if (mine && worth(dx, dy) === 10) splash({ lines: ['Bang in', 'the middle!'], note: `+${got}`, tone: 'mini' });
    if (got) { board.add(pig.group); pig.group.position.set(dx, dy - 0.32, 1.05); play(420, (k) => { pig.spin.rotation.set(Math.sin(k * 22) * 0.22 * (1 - k), Math.PI, 0); }); }
    else { pig.mood('ouch'); const y0 = pig.group.position.y; play(500, (k) => { pig.group.position.y = Math.max(0, y0 - y0 * k * k); pig.spin.rotation.z = k * Math.PI; if (k === 1) pig.group.position.y = 0.9; }); }
    if (mine) rest();
    if (g.left.every((l) => !l) && !g.flying) later(900, endRound);
    draw();
  }, { always: false });
}
function endRound() {
  if (g.phase !== 'throw') return;
  stop(); g = { ...g, phase: 'scored', scores: g.scores.map((s, i) => s + g.won[i]) }; held.group.visible = false; draw();
  later(2600, () => { if (g.at === ROUNDS - 1) { g.phase = 'over'; stop(); draw(); } else startRound(g.at + 1); });
}
const help = () => explain('Pigs Might Fly', 'Flick your pig up the screen at the board. A quicker flick goes higher. You get three pigs a round, and everyone throws at once. Nearer the middle is worth more: 10, 5, 3 or 1. The board starts to move in round 2.');
function draw() {
  if (g.phase === 'over') { paint(winner({ name: 'Pigs Might Fly', players: g.players, scores: g.scores, again: () => start(g.players.length, quit) })); return; }
  const live = g.phase === 'throw', mine = live && g.left[0] > 0, left = g.left.filter(Boolean).length;
  const tip = !live ? [`${g.won[0]} points`, 'for you this round.'] : mine ? [g.said ? `${g.said}.` : 'Flick up to throw.', g.hint ?? `You have ${g.left[0]} pigs.`] : ['All thrown!', left ? `${left} still throwing.` : 'Here come the scores.'];
  paint(screen({ colour: mine ? 'green' : 'lilac', title: g.at === ROUNDS - 1 ? 'Last round: double' : `Round ${g.at + 1} of ${ROUNDS}${g.at ? ': it moves' : ''}`, players: g.players, scores: g.scores.map((s, i) => s + (live ? g.won[i] : 0)), active: mine ? ['p0'] : [], help,
    note: (id) => { const i = +id.slice(1); return live ? (g.left[i] ? `${g.left[i]} left` : 'Done') : `+${g.won[i]}`; }, tip, time: live ? [`round${g.at}`, THROW_MS] : null }));
  drags(document.querySelector('.stage'), {
    start: () => g.phase === 'throw' && g.left[0] > 0 && held.group.visible,
    move: (dx, dy) => { held.group.position.set(FROM[0] + Math.max(-1.5, Math.min(1.5, dx / 90)), FROM[1] + Math.max(-0.6, Math.min(1.6, -dy / 90)), FROM[2]); play(1, () => {}, () => {}, { always: true }); },
    end: (dx, dy, path) => {
      const [x1, y1, t1] = path.at(-2) ?? path[0], paused = path.at(-1)[2] - t1 > 250, old = path.find((p) => t1 - p[2] <= 110) ?? path[0], up = old[1] - y1, secs = Math.max(0.012, (t1 - old[2]) / 1000);
      if (up < 18 || paused || (!dx && !dy)) { rest(); g.hint = 'Let go while you’re still moving.'; draw(); return; } // not a flick
      const speed = Math.hypot(x1 - old[0], up) / innerHeight / secs, land = lands((x1 - old[0]) / up, speed);
      g.hint = Math.abs(land.y) < 0.55 && Math.abs(land.x) < 0.55 ? 'Same again!' : Math.abs(land.y) > Math.abs(land.x) ? (speed > IDEAL ? 'A bit softer.' : 'A bit quicker.') : land.x > 0 ? 'More to the left.' : 'More to the right.';
      toss(0, land);
    },
  });
  refit();
}
