// Plays thousands of games of Spoof with the real rules, to check the scoring and the guessing order.
// The players are guesses at how people behave: some bluff, some read others well, all are a bit off.
// Run: node scripts/simulate-spoof.mjs <games per line> <short|medium|long>
import { act, createGame, guesser, MOST, range, skip } from '../src/games/spoof/rules.js';

const GAMES = Number(process.argv[2]) || 4000;
const length = process.argv[3] ?? 'medium';
const R = Math.random;
const pct = (x) => `${Math.round(100 * x)}%`;
const person = () => ({ bluff: R() * 0.6, trust: 0.2 + R() * 0.8, wobble: 0.3 + R() * 1.2 });

/** What the others seem to be hiding, from what they've said. 1.5 each when there's nothing to go on. */
const rest = (g, id, implied, trust) => g.order.filter((other) => other !== id).reduce((sum, other) => sum + 1.5 + trust * ((implied[other] ?? 1.5) - 1.5), 0);

function play(n, t) {
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const people = Object.fromEntries(ids.map((id) => [id, person()]));
  let g = createGame(ids, { mode: 'classic', length });
  let before = g.scores, implied = {};
  while (g.phase !== 'over') {
    if (g.phase === 'hiding') {
      implied = {};
      if (g.round === g.rounds) before = g.scores;
      for (const id of g.order) g = act(g, id, `hide:${Math.floor(R() * (MOST + 1))}`, g.beat);
    } else if (g.phase === 'guessing') {
      const id = guesser(g), me = people[id], [low, high] = range(g, id);
      if (g.target && id !== g.target) { // read the first guesser before guessing
        const n = R() < me.trust ? Math.round(implied[g.target]) : Math.floor(R() * (MOST + 1));
        g = act(g, id, `read:${n}`, g.beat);
        t.reads++;
      }
      const aim = (R() < me.bluff ? Math.floor(R() * (MOST + 1)) : g.coins[id]) + rest(g, id, implied, me.trust) + (R() - 0.5) * 2 * me.wobble;
      const free = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((x) => !Object.values(g.guesses).includes(x));
      const guess = free.sort((a, b) => Math.abs(a - aim) - Math.abs(b - aim))[0];
      implied[id] = Math.max(0, Math.min(MOST, guess - rest(g, id, implied, 0.6)));
      g = act(g, id, `guess:${guess}`, g.beat);
    } else {
      if (g.round <= g.rounds) {
        const pays = g.round === g.rounds ? 2 : 1;
        t.rounds++; t.spot += g.result.off === 0; t.right += g.result.readers.length;
        g.order.forEach((id, i) => { t.nothing += !g.result.won[id]; t.place[i] = (t.place[i] ?? 0) + (g.result.won[id] ?? 0) / pays; });
        if (g.round === g.rounds) t.level += g.level.length > 1;
      }
      g = skip(g);
    }
  }
  const w = g.winner, sorted = Object.values(before).sort((a, b) => a - b);
  t.top += g.scores[w]; t.led += before[w] === sorted.at(-1); t.last += before[w] === sorted[0];
  t.bluff += people[w].bluff > 0.3; t.trust += people[w].trust > 0.6;
}

console.log(`${GAMES} games each, ${length} length. By luck alone: bluffers 50%, good readers 50%.`);
for (const n of [2, 3, 5, 8]) {
  const t = { place: [], ...Object.fromEntries(['rounds', 'spot', 'reads', 'right', 'nothing', 'level', 'top', 'led', 'last', 'bluff', 'trust'].map((k) => [k, 0])) };
  for (let i = 0; i < GAMES; i++) play(n, t);
  console.log([`${n} players`, `spot on ${pct(t.spot / t.rounds)}`, `score nothing ${pct(t.nothing / t.rounds / n)}`, `reads right ${t.reads ? pct(t.right / t.reads) : '-'}`, `top ${Math.round(t.top / GAMES)}`,
    `won from the lead ${pct(t.led / GAMES)}, from last ${pct(t.last / GAMES)}`, `level ${pct(t.level / GAMES)}`, `bluffers ${pct(t.bluff / GAMES)}, good readers ${pct(t.trust / GAMES)}`,
    `points by place ${t.place.map((p) => (p / t.rounds).toFixed(1)).join(' ')}`].join(' | '));
}
