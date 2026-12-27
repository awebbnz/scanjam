// Play thousands of games with the real rules, to see what the odds do. Run: npm run simulate
// Optional: node scripts/simulate.mjs <games per line> <game type> <short|medium|long>
import { act, betsOn, createGame, currentPlayer, HELP, MODES, POSE_ODDS, rollPigs } from '../src/games/hogwash/rules.js';

const GAMES = Number(process.argv[2]) || 1500;
const only = process.argv[3];
const length = process.argv[4] ?? 'medium';
const HOLDS = [15, 20, 25, 30]; // players bank at different points, like real ones
const pct = (x) => `${(100 * x).toFixed(1)}%`;

function play(mode, n) {
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const hold = Object.fromEntries(ids.map((id) => [id, HOLDS[Math.floor(Math.random() * 4)] * (mode === 'wild' ? 2 : 1)]));
  let g = createGame(ids, { mode, length });
  const stop = g.target ?? Infinity;
  let rolls = 0;
  let splits = 0;
  let lost = 0;
  let half = null; // who was last halfway through
  const halfway = g.target ? () => Math.max(...Object.values(g.scores)) >= stop / 2 : () => g.taken[g.order.at(-1)] >= g.turns / 2;
  while (g.phase !== 'over') {
    const id = currentPlayer(g);
    let action = 'roll';
    if (g.phase === 'lost') action = 'pass';
    if (g.phase === 'betting') {
      for (const p of Object.keys(g.bets)) { // everyone bets at random
        const options = betsOn(g.first);
        const size = g.scores[p] >= 4 && Math.random() < 0.5 ? 'pint' : 'half';
        g = act(g, p, `bet:${options[Math.floor(Math.random() * options.length)]}:${size}`, g.rollId);
      }
    }
    else if (g.phase === 'rolling' && (g.pot >= hold[id] || (g.pot && g.scores[id] + g.pot >= stop))) action = 'bank';
    if (action === 'roll' && g.phase === 'rolling') rolls += 1;
    g = act(g, id, action, g.rollId, Math.random);
    if (action === 'roll' && g.last?.kind === 'split') { splits += 1; lost += g.lost; }
    if (!half && g.phase !== 'over' && halfway()) {
      const low = Math.min(...Object.values(g.scores));
      const last = ids.filter((p) => g.scores[p] === low);
      half = last.length === 1 ? last : [];
    }
  }
  const s = Object.values(g.scores).sort((a, b) => b - a);
  const top = g.target ?? s[0];
  return {
    gap: (Math.min(s[0], top) - s.at(-1)) / top, // first to last
    behind: s.filter((x) => x < top / 4).length / n, // left with under a quarter of the winning score
    rolls, splits, lost, comeback: half?.length ? Number(half[0] === g.winner) : null,
  };
}

const ORIGINAL = [0.35, 0.302, 0.224, 0.088, 0.03, 0.006];
const now = { odds: POSE_ODDS.map(([, odds]) => odds), help: [...HELP] };
const VERSIONS = [
  { odds: ORIGINAL, help: [HELP[0], HELP[0], HELP[0]] },
  { odds: now.odds, help: [HELP[0], HELP[0], HELP[0]] },
  now,
];
function use({ odds, help }) {
  odds.forEach((o, i) => { POSE_ODDS[i][1] = o; });
  HELP.splice(0, HELP.length, ...help);
}

function average(mode, n) {
  const all = Array.from({ length: GAMES }, () => play(mode, n));
  const sum = (key) => all.reduce((a, g) => a + g[key], 0);
  const known = all.filter((g) => g.comeback !== null);
  return {
    gap: sum('gap') / GAMES, behind: sum('behind') / GAMES, rolls: sum('rolls') / GAMES,
    split: sum('splits') / sum('rolls'), lost: sum('lost') / sum('splits'),
    comeback: known.length ? known.reduce((a, g) => a + g.comeback, 0) / known.length : 0,
  };
}

if (!only) {
  for (const version of [VERSIONS[0], now]) {
    use(version);
    for (const help of new Set(version.help)) {
      const tally = { split: 0, big: 0, pile: 0, points: 0 };
      const N = 400_000;
      for (let i = 0; i < N; i++) {
        const r = rollPigs(Math.random, help);
        if (r.kind !== 'score') tally[r.kind] += 1 / N;
        if (r.points >= 15) tally.big += 1 / N;
        tally.points += r.points / N;
      }
      console.log(`${version === now ? 'now' : 'original'}, strong x${help.strong}, sides x${help.sides}: split ${pct(tally.split)}, 15+ points ${pct(tally.big)}, pile ${pct(tally.pile)}, average roll ${tally.points.toFixed(2)}`);
    }
  }
}

console.log('\nEach column: original odds > new odds > new odds with rubber banding. The gap is a share of the winning score; left behind means finishing with under a quarter of it.');
console.log(['type', 'n', 'gap first-last', 'left behind', 'last at halfway wins', 'splits', 'lost per split', 'rolls a game'].map((h, i) => h.padEnd([13, 3, 25, 25, 25, 25, 20, 0][i])).join(''));
for (const mode of only ? [only] : Object.keys(MODES)) {
  for (let n = 2; n <= 8; n++) {
    const runs = VERSIONS.map((v) => { use(v); return average(mode, n); });
    const cell = (key, f, width) => runs.map((r) => f(r[key])).join(' > ').padEnd(width);
    console.log(mode.padEnd(13) + String(n).padEnd(3) + cell('gap', pct, 25) + cell('behind', pct, 25) + cell('comeback', pct, 25)
      + cell('split', pct, 25) + cell('lost', (x) => x.toFixed(1), 20) + cell('rolls', (x) => x.toFixed(0), 0));
  }
}
use(now);
