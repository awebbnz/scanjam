// Tries out the draft rules for Higher / Lower before it's built: docs/games/higher-lower.md
// Run: node scripts/simulate-higher-lower.mjs [games]. The players are guesses at how people behave.
import { buildPoints, closest, deal, goesOn, HOT, MOST_TILES, SIZES, voteMs, worth } from '../docs/mockups/higher-lower/rules.js';

const GAMES = Number(process.argv[2] ?? 4000), R = Math.random, GROUPS = [2, 3, 4, 5, 6, 8];
const normal = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const at = (list, p) => [...list].sort((a, b) => a - b)[Math.floor(p * (list.length - 1))];
const row = (name, values) => console.log(`  ${name.padEnd(52)}${values.map((v) => String(v).padStart(8)).join('')}`);
const pc = (x) => `${Math.round(x * 100)}%`;
const answer = () => Math.round(10 ** (1.5 + R() * 8)); // from about 30 to 3 billion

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
  let best = null, cost = Infinity;
  for (const [value, tiles] of FORMS) {
    if (value < want / 30 || value > want * 30) { if (best && value > want * 30) break; if (value < want / 30) continue; }
    const c = Math.abs(Math.log((value + 1) / (want + 1))) + tiles.length * 0.04; // shorter is easier to think of
    if (c < cost && (!pool || has(pool, tiles))) { best = tiles; cost = c; }
  }
  return best;
};

/** One go at building. Everyone wants something, and picks up a tile every second or three. delay is each phone's, in ms. */
function build(n, { perPlayer, share, delay = () => 0, slow = false } = {}) {
  const pool = deal(n, R, perPlayer, share), target = answer(), full = { ...pool };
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

/** One run of votes. Items get closer together as it goes, so they get harder. Everyone finds the same ones hard. */
function run(n, skill, { harder = 0.22, goes = goesOn, limit = 12 } = {}) {
  const right = Array(n).fill(0), points = Array(n).fill(0); let step = 0, ms = 0;
  for (; step < limit; step++) {
    const ease = 1.9 - harder * step + normal() * 0.8;
    const ok = skill.map((s) => R() < 0.96 / (1 + Math.exp(-(ease + s)))); // 4% don't vote in time
    ok.forEach((yes, i) => { if (yes) { right[i]++; points[i] += step >= HOT ? 2 : 1; } });
    ms += Math.min(voteMs(step), 3000 + voteMs(step) * 0.5) + 3500;
    if (!goes(ok.filter(Boolean).length, n)) { step++; break; }
  }
  return { points, step, ms, cleared: step === limit };
}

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
  const all = GROUPS.map((n) => Array.from({ length: GAMES * 2 }, () => run(n, Array.from({ length: n }, () => normal() * 0.5), { goes })));
  console.log(name);
  row('Items in a run', all.map((l) => mean(l.map((x) => x.step)).toFixed(1)));
  row('  8 in 10 runs', all.map((l) => `${at(l.map((x) => x.step), 0.1)}-${at(l.map((x) => x.step), 0.9)}`));
  row('Over after one item', all.map((l) => pc(mean(l.map((x) => +(x.step === 1))))));
  row('Got through all 12', all.map((l) => pc(mean(l.map((x) => +x.cleared)))));
}

console.log('\nWhole games of 4 rounds'.padEnd(55) + GROUPS.map((n) => `${n}p`.padStart(8)).join(''));
for (const last of [1, 2]) {
console.log(last > 1 ? 'Last round worth double (chosen)' : 'Every round worth the same');
const games = GROUPS.map((n) => Array.from({ length: GAMES / 4 }, () => {
  const skill = Array.from({ length: n }, () => normal() * 0.5), a = Array(n).fill(0), b = Array(n).fill(0); let ms = 0, third;
  for (let r = 0; r < 4; r++) {
    if (r === 3) third = a.map((x, i) => x + b[i]);
    const go = build(n), points = buildPoints(closest(go.guesses, go.target)); for (const id in points) a[id] += points[id] * (r === 3 ? last : 1);
    const v = run(n, skill); v.points.forEach((x, i) => { b[i] += x * (r === 3 ? last : 1); });
    ms += 27_000 + 9000 + v.ms + 7000;
  }
  const sum = a.map((x, i) => x + b[i]), top = Math.max(...sum), who = sum.indexOf(top);
  return { min: ms / 60000, a: mean(a), b: mean(b), top, best: skill.indexOf(Math.max(...skill)) === who, bestBuild: a[who] === Math.max(...a), bestVote: b[who] === Math.max(...b), late: third[who] < Math.max(...third), tie: sum.filter((x) => x === top).length > 1, last: third[who] === Math.min(...third), gap: top - Math.min(...sum) };
}));
row('Minutes', games.map((l) => mean(l.map((x) => x.min)).toFixed(1)));
row('  8 in 10 games', games.map((l) => `${at(l.map((x) => x.min), 0.1).toFixed(0)}-${at(l.map((x) => x.min), 0.9).toFixed(0)}`));
for (const [name, key, f] of [['Points from building, each', 'a'], ['Points from voting, each', 'b'], ['Winning score', 'top'], ['First to last', 'gap']]) row(name, games.map((l) => mean(l.map((x) => x[key])).toFixed(0)));
for (const [name, key] of [['Winner built best', 'bestBuild'], ['Winner voted best', 'bestVote'], ['Winner knows the most', 'best'], ['Winner was behind before the last round', 'late'], ['Winner was last before the last round', 'last'], ['Level at the top', 'tie']]) row(name, games.map((l) => pc(mean(l.map((x) => +x[key])))));
}
