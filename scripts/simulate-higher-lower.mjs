// Plays Higher / Lower by its own rules and its own questions: docs/games/higher-lower.md
// Run: node scripts/simulate-higher-lower.mjs [games]. The players are guesses at how people behave.
import { SUBJECTS } from '../src/games/higher-lower/facts.js';
import { act, apart, arrange, createGame, deal, goesOn, isRunOver, MOST_TILES, SIZES, skip, truth, voters, voteMs, worth } from '../src/games/higher-lower/rules.js';

const GAMES = Number(process.argv[2] ?? 1000), R = Math.random, GROUPS = [2, 3, 4, 5, 6, 7, 8];
const normal = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const at = (list, p) => [...list].sort((a, b) => a - b)[Math.floor(p * (list.length - 1))];
const row = (name, values) => console.log(`  ${name.padEnd(52)}${values.map((v) => String(v).padStart(8)).join('')}`);
const pc = (x) => `${Math.round(x * 100)}%`;
const pick = (list) => list[Math.floor(R() * list.length)];
const answer = () => pick(pick(SUBJECTS).facts).value;

/** Every way of making a number with these tiles would be slow to try, so people try the numbers they'd think of. */
const FORMS = (() => {
  const heads = [''], out = [];
  for (let n = 0; n < 1000; n++) heads.push(String(n));
  const tails = [[]]; for (const [a] of SIZES) { tails.push([a]); for (const [b] of SIZES) if (b !== a) tails.push([a, b]); }
  for (const h of heads) for (const t of tails) { const tiles = [...h, ...t]; if (tiles.length && tiles.length <= MOST_TILES && !(h.length > 1 && h[0] === '0')) out.push([worth(tiles), tiles]); }
  return out.sort((a, b) => a[0] - b[0]);
})();
const has = (pool, tiles) => tiles.every((t) => pool[t] >= tiles.filter((x) => x === t).length);
const bestFor = (want, pool) => {
  let best = null, cost = Infinity, low = 0, high = FORMS.length;
  while (low < high) { const mid = (low + high) >> 1; if (FORMS[mid][0] < want / 30) low = mid + 1; else high = mid; }
  for (let i = low; i < FORMS.length; i++) {
    const [value, tiles] = FORMS[i];
    if (best && value > want * 30) break;
    const c = Math.abs(Math.log((value + 1) / (want + 1))) + tiles.length * 0.04; // shorter is easier to think of
    if (c < cost && (!pool || has(pool, tiles))) { best = tiles; cost = c; }
  }
  return best;
};

/** One go at building. Everyone wants something, and picks up a tile every second or three. delay is each phone's, in ms. */
function build(n, { perPlayer, share, delay = () => 0, slow = false, pool: given, target = answer() } = {}) {
  const pool = given ? { ...given } : deal(n, R, perPlayer, share), full = { ...pool };
  const people = Array.from({ length: n }, (_, id) => { const want = target * Math.exp(normal() * 1.1); return { id, want, tiles: [], next: 3000 + R() * 6000, first: bestFor(want), late: delay(id), done: false }; });
  let robbed = 0;
  /** What someone reaches for next. */
  const reach = (p) => {
    const mine = { ...pool }; for (const t of p.tiles) mine[t]++;
    const plan = bestFor(p.want, mine), need = plan && [...plan], back = [];
    for (const t of p.tiles) { const i = need?.indexOf(t) ?? -1; if (i >= 0) need.splice(i, 1); else if (need) back.push(t); }
    return { back, tile: need?.sort((a, b) => pool[a] - pool[b])[0] }; // the one that's running out
  };
  for (let guard = 0; guard < 400; guard++) {
    const p = people.filter((x) => !x.done).sort((a, b) => a.next + a.late - b.next - b.late)[0];
    if (!p || p.next > 30_000) break;
    const { back, tile } = reach(p);
    for (const t of back) { pool[t]++; p.tiles.splice(p.tiles.indexOf(t), 1); }
    if (!tile) { p.done = true; continue; }
    // The last one goes to p, but the slow phone pressed it first and its press is still on the way
    if (pool[tile] === 1 && slow && people.some((o) => o !== p && o.late > p.late && !o.done && o.next < p.next && reach(o).tile === tile)) robbed++;
    pool[tile]--; p.tiles.push(tile);
    p.next += 900 + R() * 2200;
  }
  const guesses = Object.fromEntries(people.map((p) => [p.id, p.tiles]));
  return { target, guesses, robbed, got: mean(people.map((p) => +(p.first.length === p.tiles.length && has(Object.fromEntries(p.tiles.map((t) => [t, p.tiles.filter((x) => x === t).length])), p.first)))), sizeGot: people.filter((p) => p.first.some((t) => t in { hundred: 1, thousand: 1, million: 1, billion: 1 })).map((p) => +p.first.filter((t) => t.length > 1).every((t) => p.tiles.includes(t))), off: mean(people.map((p) => Math.abs(Math.log((worth(p.tiles) + 1) / (p.want + 1))))), missing: Object.values(full).filter((c) => !c).length };
}

/** How likely someone is to get a vote right. The further apart two things are, the easier, and everyone finds the same ones hard.
 * About 6 in 10 when they're a quarter apart, 7 in 10 at three times and 9 in 10 at thirty times. 4% don't vote in time. */
const chance = (a, b, hard, skill) => 0.96 / (1 + Math.exp(-(0.2 + 0.7 * Math.min(4, Math.log(apart(a, b))) + hard + skill)));
const skills = (n) => Array.from({ length: n }, () => normal() * 0.5);
/** Thinking, then the result. People who are sure press early, and the last one in ends it. */
const voteTime = (step) => Math.min(voteMs(step), 3000 + voteMs(step) * 0.5) + 3500;

/** One run, for comparing ways to end it. */
function run(n, skill, goes) {
  const items = arrange(pick(SUBJECTS).facts, R), last = items.length - 1;
  for (let step = 0; step < last; step++) {
    const hard = normal() * 0.8, right = skill.filter((s) => R() < chance(items[step].value, items[step + 1].value, hard, s)).length;
    if (!goes(right, n)) return { step: step + 1, cleared: false };
  }
  return { step: last, cleared: true };
}

/** A whole game, through the game's own rules. */
function whole(n, length) {
  const ids = Array.from({ length: n }, (_, i) => `p${i}`), skill = skills(n), points = { built: forAll(ids), vote: forAll(ids) };
  let g = createGame(ids, { mode: 'classic', length, random: R }), ms = 0, third, runs = [], decided = 0;
  while (g.phase !== 'over') {
    const before = g;
    if (g.phase === 'build') {
      if (g.round === g.rounds) third = { ...g.scores };
      const { guesses } = build(n, { pool: g.pool, target: g.items[0].value });
      // The tiles are free to take in any order here, because build() has already settled who got what
      ids.forEach((id, i) => guesses[i].forEach((tile, k) => { g = act(g, id, `take:${tile}:${k + 1}`, before.beat, R); }));
      g = skip(g, R); ms += 27_000 + 9000;
      for (const id in g.gained) points.built[id] += g.gained[id];
    } else if (g.phase === 'vote') {
      const [a, b] = g.items.slice(g.step).map((f) => f.value), hard = normal() * 0.8, right = truth(g), wrong = right === 'higher' ? 'lower' : 'higher';
      for (const id of voters(before)) if (g.phase === 'vote' && R() > 0.04) g = act(g, id, `vote:${R() < chance(a, b, hard, skill[ids.indexOf(id)]) / 0.96 ? right : wrong}`, before.beat, R);
      if (g.phase === 'vote') g = skip(g, R);
      ms += voteTime(before.step);
      if (g.level) decided++; else { for (const id in g.gained) points.vote[id] += g.gained[id]; if (isRunOver(g)) { runs.push(g.step + 1); ms += 5000; } }
    } else g = skip(g, R);
  }
  const sum = ids.map((id) => g.scores[id]), top = Math.max(...sum), w = g.winner, max = (r) => Math.max(...Object.values(r));
  return { min: ms / 60000, runs, a: mean(Object.values(points.built)), b: mean(Object.values(points.vote)), top, gap: top - Math.min(...sum), best: skill.indexOf(Math.max(...skill)) === ids.indexOf(w), bestBuild: points.built[w] === max(points.built), bestVote: points.vote[w] === max(points.vote), late: third[w] < max(third), last: third[w] === Math.min(...Object.values(third)), tie: decided > 0, decided };
}
const forAll = (ids) => Object.fromEntries(ids.map((id) => [id, 0]));

console.log(`Building a number, ${GAMES} goes`.padEnd(54) + GROUPS.map((n) => `${n}p`.padStart(8)).join(''));
for (const [name, set] of [['Half enough size words, 2 numbers each (chosen)', {}], ['  a third enough', { share: 1 / 3 }], ['  three quarters', { share: 0.75 }], ['  3 numbers each', { perPlayer: 3 }]]) {
  const all = GROUPS.map((n) => Array.from({ length: GAMES / 8 }, () => build(n, set)));
  console.log(name);
  row('Got exactly the tiles they first wanted', all.map((l) => pc(mean(l.map((x) => x.got)))));
  row('Got the size word they wanted', all.map((l) => pc(mean(l.flatMap((x) => x.sizeGot)))));
  row('Typical distance from what they meant', all.map((l) => `x${Math.exp(at(l.map((x) => x.off), 0.5)).toFixed(1)}`));
}
console.log('One phone 300ms slower than the rest');
row('Goes where that cost it the last of a tile', GROUPS.map((n) => pc(mean(Array.from({ length: GAMES / 4 }, () => +(build(n, { slow: true, delay: (id) => (id ? 60 : 360) }).robbed > 0))))));

console.log('\nThe run of votes'.padEnd(55) + GROUPS.map((n) => `${n}p`.padStart(8)).join(''));
const RULES = { 'Ends when more than half are wrong (chosen)': goesOn, 'Ends when half or more are wrong': (r, n) => r * 2 > n, 'Ends when everyone is wrong': (r) => r > 0 };
for (const [name, goes] of Object.entries(RULES)) {
  const all = GROUPS.map((n) => Array.from({ length: GAMES }, () => run(n, skills(n), goes)));
  console.log(name);
  row('Votes in a run', all.map((l) => mean(l.map((x) => x.step)).toFixed(1)));
  row('  8 in 10 runs', all.map((l) => `${at(l.map((x) => x.step), 0.1)}-${at(l.map((x) => x.step), 0.9)}`));
  row('Over after one vote', all.map((l) => pc(mean(l.map((x) => +(x.step === 1))))));
  row('Got through all 9', all.map((l) => pc(mean(l.map((x) => +x.cleared)))));
}

for (const length of ['medium', 'short', 'long']) {
  console.log(`\nWhole games, ${length}`.padEnd(55) + GROUPS.map((n) => `${n}p`.padStart(8)).join(''));
  const games = GROUPS.map((n) => Array.from({ length: GAMES / 2 }, () => whole(n, length)));
  row('Minutes', games.map((l) => mean(l.map((x) => x.min)).toFixed(1)));
  row('  8 in 10 games', games.map((l) => `${at(l.map((x) => x.min), 0.1).toFixed(0)}-${at(l.map((x) => x.min), 0.9).toFixed(0)}`));
  row('Votes in a run', games.map((l) => mean(l.flatMap((x) => x.runs)).toFixed(1)));
  for (const [name, key] of [['Points from building, each', 'a'], ['Points from voting, each', 'b'], ['Winning score', 'top'], ['First to last', 'gap']]) row(name, games.map((l) => mean(l.map((x) => x[key])).toFixed(0)));
  for (const [name, key] of [['Winner built best', 'bestBuild'], ['Winner voted best', 'bestVote'], ['Winner knows the most', 'best'], ['Winner was behind before the last round', 'late'], ['Winner was last before the last round', 'last'], ['Level at the top', 'tie']]) row(name, games.map((l) => pc(mean(l.map((x) => +x[key])))));
  row('Extra votes to settle it, when level', games.map((l) => { const t = l.filter((x) => x.tie); return t.length ? mean(t.map((x) => x.decided)).toFixed(1) : '-'; }));
}
