// Plays Pigs on Ice with pretend people, by the real rules. Their aim and how long they take are guesses, so this finds bad numbers, not real lengths.
// Run: node scripts/simulate-pigs-on-ice.mjs [games] [short, medium or long]
import { act, createGame, FASTEST, FULL, LAND_MS, POINTS_MS, RINGS, run, skip, TURN, worth } from '../src/games/pigs-on-ice/rules.js';
import { SLOW } from '../src/games/pigs-on-ice/slide.js';

const GAMES = +(process.argv[2] ?? 150), length = process.argv[3] ?? 'medium';
const mean = (a) => a.reduce((s, n) => s + n, 0) / a.length, pc = (a) => `${Math.round(100 * mean(a.map(Number)))}%`;
const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
const needed = (reach) => Math.sqrt(2 * SLOW * reach) / FASTEST; // the power to slide that far

/** Heads for the middle, or bashes whoever holds it. wobble is how far off their aim is: 0.06 is sharp, 0.17 is middling. */
function person(spots, i, wobble) {
  const me = spots[i], held = spots.map((s, j) => [j, Math.hypot(s.x, s.z)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1])[0];
  if (Math.hypot(me.x, me.z) < RINGS[0][0] && Math.random() < 0.6) return null;
  const bash = held[1] < 3 && Math.random() < 0.6, aim = bash ? spots[held[0]] : { x: 0, z: 0 };
  const dx = aim.x - me.x, dz = aim.z - me.z, reach = Math.hypot(dx, dz) + (bash ? 1 + Math.random() * 6 : 0);
  return [Math.atan2(dz, dx) + bell() * wobble * 1.2, Math.max(0.1, Math.min(1, needed(reach) * (1 + bell() * wobble)))];
}
/** Tries some flings in their head, guessing that the rest go for the middle. */
function thinker(spots, i, wobble) {
  const rest = spots.map((s) => (Math.hypot(s.x, s.z) < RINGS[0][0] ? null : [Math.atan2(-s.z, -s.x), needed(Math.hypot(s.x, s.z))]));
  let best = null, most = -Infinity;
  for (let k = 0; k < 14; k++) {
    const mine = k ? [Math.atan2(-spots[i].z, -spots[i].x) + (Math.random() - 0.5) * 2, 0.15 + Math.random() * 0.85] : null;
    const points = run(spots, rest.map((f, j) => (j === i ? mine : f)), 1 / 60).ends.map(worth), gain = points[i] - points.reduce((s, n) => s + n, 0) / (2 * points.length);
    if (gain > most) { most = gain; best = mine; }
  }
  return best && [best[0] + (Math.random() - 0.5) * wobble, Math.min(1, best[1] * (1 + (Math.random() - 0.5) * wobble))];
}
const sent = (f) => (f ? `fling:${Math.round((((f[0] / (2 * Math.PI)) % 1) + 1) % 1 * TURN) % TURN}:${Math.round(f[1] * FULL)}` : 'stay');

for (const kind of ['sharp', 'thinking']) {
  const table = {};
  for (const n of [2, 3, 5, 8]) {
    const log = { min: [], each: [], spread: [], tie: [], wins: [], fell: [], middle: [], bytes: [] };
    for (let k = 0; k < GAMES; k++) {
      let g = createGame(Array.from({ length: n }, (_, i) => `p${i}`), { mode: 'classic', length }), secs = 0;
      while (g.phase !== 'over') {
        const ids = Object.keys(g.flings), spots = ids.map((id) => g.spots[id]), { beat } = g;
        const flings = ids.map((id, i) => (id === 'p0' && kind === 'thinking' ? thinker(spots, i, 0.17) : person(spots, i, id === 'p0' && kind === 'sharp' ? 0.06 : 0.17)));
        ids.forEach((id, i) => { g = act(g, id, sent(flings[i]), beat); });
        secs += Math.min(12, 3 + Math.max(...ids.map(() => Math.random() * Math.random() * 11))) + g.shot.time + (LAND_MS + POINTS_MS) / 1000;
        const ends = Object.values(g.shot.ends);
        if (!g.level) { log.fell.push(ends.filter((e) => e.off).length); log.middle.push(ends.some((e) => worth(e) === RINGS[0][1])); }
        log.bytes.push(JSON.stringify(g.shot).length);
        g = skip(g, Math.random);
      }
      const all = Object.values(g.scores);
      log.min.push(secs / 60); log.each.push(mean(all)); log.spread.push(Math.max(...all) - Math.min(...all)); log.tie.push(g.tries > 0); log.wins.push(g.winner === 'p0');
    }
    table[n] = { minutes: mean(log.min).toFixed(1), 'points each': mean(log.each).toFixed(0), 'first to last': mean(log.spread).toFixed(0), 'needs a tie-break': pc(log.tie), 'that player wins': pc(log.wins), 'by luck alone': `${Math.round(100 / n)}%`, 'fall in, each go': mean(log.fell).toFixed(1), 'middle held': pc(log.middle), 'most bytes a go': Math.max(...log.bytes) };
  }
  console.log(`One ${kind} player, the rest middling. ${GAMES} ${length} games`);
  console.table(table);
}
