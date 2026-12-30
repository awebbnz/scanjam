// Plays the three draft games with pretend people. Their aim is a guess, so this finds bad numbers, not real lengths.
// Run: node docs/mockups/pigs-3d/simulate.mjs [games] [ice, golf or fly]
import * as ice from './ice-rules.js';
import * as golf from './golf-rules.js';
import * as fly from './fly-rules.js';

const GAMES = +(process.argv[2] ?? 300), mean = (a) => a.reduce((s, n) => s + n, 0) / a.length, pc = (a) => `${Math.round(100 * mean(a.map(Number)))}%`;
const only = process.argv[3];
const SKILL = (i) => (i === 0 ? 0.06 : 0.17); // one sharp player, the rest middling
const best = (s) => Math.max(...s), lead = (s) => s.filter((n) => n === best(s)).length === 1;

for (const kind of ['sharp', 'thinking']) {
if (only && only !== 'ice') break;
const row = {};
for (const n of [2, 3, 5, 8]) {
  const log = { min: [], level: [], sharp: [], behind: [], each: [], off: [], bumps: [], bytes: [], mid: [], spread: [], double: [] };
  for (let g = 0; g < GAMES; g++) {
    let spots = Array.from({ length: n }, (_, i) => ice.home(i, n)), scores = Array(n).fill(0), secs = 0;
    for (let k = 0; k < ice.GOES.medium; k++) {
      const flings = spots.map((_, i) => (kind === 'thinking' && i === 0 ? ice.thinker(spots, i, 0.17) : ice.pretend(spots, i, kind === 'sharp' ? SKILL(i) : 0.17))), r = ice.go(spots, flings), last = k === ice.GOES.medium - 1;
      if (last) { log.before = [...scores]; }
      scores = scores.map((s, i) => s + r.points[i] * (last ? 2 : 1));
      secs += Math.min(12, 3 + Math.max(...spots.map(() => Math.random() * Math.random() * 11))) + r.time + 2.2; // the slowest person, the slide, the points
      log.off.push(r.ends.filter((e) => e.off).length); log.bumps.push(r.bumps.length); log.mid.push(r.points.filter((p) => p === 5).length > 0);
      log.bytes.push(JSON.stringify(r.paths.map((p) => p.map((q) => q.slice(0, 5).map((v) => +v.toFixed(3))))).length);
      spots = ice.climbOut(r.ends);
    }
    log.min.push(secs / 60); log.level.push(!lead(scores)); log.sharp.push(scores[0] === best(scores)); log.each.push(mean(scores)); log.spread.push(best(scores) - Math.min(...scores));
    log.behind.push(log.before[scores.indexOf(best(scores))] < best(log.before));
  }
  row[n] = { minutes: mean(log.min).toFixed(1), 'points each': mean(log.each).toFixed(0), 'first to last': mean(log.spread).toFixed(0), 'level at top': pc(log.level), 'that player wins': pc(log.sharp), 'by luck alone': `${Math.round(100 / n)}%`, 'won from behind on last go': pc(log.behind), 'fell in a go': mean(log.off).toFixed(1), 'bumps a go': mean(log.bumps).toFixed(1), 'middle taken': pc(log.mid), 'most bytes a go': Math.max(...log.bytes) };
}
console.log(`Pigs on Ice, 10 goes, last one double. One ${kind} player, the rest middling`); console.table(row);
}

const few = Math.max(20, Math.round(GAMES / 10)), g2 = {};
if (!only || only === 'golf') { for (const n of [2, 5, 8]) {
  const log = { min: [], level: [], sharp: [], hits: [], one: [], six: [], done: [] };
  for (let g = 0; g < few; g++) {
    const totals = Array(n).fill(0); let secs = 0;
    for (let h = 0; h < golf.HOLES.medium; h++) {
      const hole = golf.COURSE[h % golf.COURSE.length]; let slowest = 0; const times = [];
      for (let i = 0; i < n; i++) {
        let spot = { x: hole.tee[0], z: hole.tee[1] }, hits = 0, t = 0, sunk = false;
        while (hits < golf.MOST && t < golf.HOLE_MS / 1000 && !sunk) { hits++; const s = golf.hit(hole, spot, golf.pretend(hole, spot, SKILL(i) * 0.6, Math.random)); t += 2 + Math.random() * 4 + s.time; spot = s.end; sunk = !!s.end.sunk; }
        if (!sunk) hits = golf.MOST + 1;
        totals[i] -= golf.points(hits); slowest = Math.max(slowest, t); times.push(t); log.hits.push(hits); log.one.push(hits === 1); log.six.push(!sunk);
      }
      log.done.push(slowest - mean(times)); secs += Math.min(45, slowest) + 5;
    }
    const low = Math.min(...totals); log.min.push(secs / 60); log.level.push(totals.filter((t) => t === low).length > 1); log.sharp.push(totals[0] === low);
  }
  g2[n] = { minutes: mean(log.min).toFixed(1), 'hits a hole': mean(log.hits).toFixed(1), 'in one': pc(log.one), 'never got in': pc(log.six), 'usual wait at the end of a hole, seconds': mean(log.done).toFixed(0), 'level at top': pc(log.level), 'sharp player wins': pc(log.sharp) };
}
console.log('Hog in One, 6 holes'); console.table(g2); }

const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15, g3 = {};
if (!only || only === 'fly') { for (const n of [2, 5, 8]) {
  const log = { min: [], level: [], sharp: [], each: [], miss: [], ten: [] };
  for (let g = 0; g < GAMES; g++) {
    const scores = Array(n).fill(0); let secs = 0;
    for (let r = 0; r < fly.ROUNDS.medium; r++) { let slowest = 0; for (let i = 0; i < n; i++) { let t = 0; for (let k = 0; k < fly.THROWS; k++) { const w = SKILL(i) * 7, p = fly.worth(bell() * w, bell() * w); scores[i] += p * (r === fly.ROUNDS.medium - 1 ? 2 : 1); log.miss.push(!p); log.ten.push(p === 10); t += 1.5 + Math.random() * 3; } slowest = Math.max(slowest, t); } secs += slowest + 5; }
    log.min.push(secs / 60); log.level.push(!lead(scores)); log.sharp.push(scores[0] === best(scores)); log.each.push(mean(scores));
  }
  g3[n] = { minutes: mean(log.min).toFixed(1), 'points each': mean(log.each).toFixed(0), 'missed the board': pc(log.miss), 'middle': pc(log.ten), 'level at top': pc(log.level), 'sharp player wins': pc(log.sharp) };
}
console.log('Pigs Might Fly, 5 rounds of 3, last one double'); console.table(g3); }
