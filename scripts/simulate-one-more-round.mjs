// Plays thousands of games of One More Round with the real rules, to check the balance.
// The players are guesses at how people behave: each has a nerve level that wobbles from choice to
// choice. Run: node scripts/simulate-one-more-round.mjs <games per line> <short|medium|long> <game type>
import { act, COPIES, createGame, MODES, pays, skip } from '../src/games/one-more-round/rules.js';

const GAMES = Number(process.argv[2]) || 2000;
const length = process.argv[3] ?? 'medium';
const only = process.argv[4];
const R = Math.random;
const pct = (x) => `${Math.round(100 * x)}%`;

/** Would this player go home? They weigh what they hold against the chance and size of the next card. */
function goes(g, id, nerve) {
  const { first, step, tips, alone, warnings } = MODES[g.mode];
  const drawn = g.seen.length + g.prizes; // near enough: what the table has seen
  const deck = (warnings + 5) * COPIES;
  const risk = (g.seen.length * (COPIES - 1)) / Math.max(1, deck - drawn);
  const others = g.inn.length - 1;
  const share = g.jar / (1 + others * 0.35);
  const now = g.pocket + share;
  const plus = first + step * g.prizes;
  const more = pays(g) * ((15 / deck) * plus + tips(plus) * 0.6);
  const kept = g.cab.includes(id) ? g.pocket / 2 : 0;
  const before = (p) => g.scores[p] - (g.home[p] ?? 0); // people look at the scores when a night starts
  const behind = Math.min(0.35, (Math.max(...g.order.map(before)) - before(id)) / pays(g) / 80);
  return now > ((1 - risk) * (now + more) + risk * kept) * (nerve + behind + (R() - 0.5) * 0.35);
}

function play(mode, n, tally) {
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const nerve = Object.fromEntries(ids.map((id) => [id, 0.55 + R() * 0.6]));
  let g = createGame(ids, { mode, length });
  let before;
  while (g.phase !== 'over') {
    const was = g;
    if (g.phase === 'reveal') for (const id of g.callers) {
      const call = R() < 0.5 ? 'barred' : 'home';
      g = act(g, id, `call:${call}`, g.beat);
      tally.calls++;
    }
    if (g.phase === 'picking') for (const id of g.inn) g = act(g, id, goes(was, id, nerve[id]) ? 'go' : 'stay', was.beat);
    else {
      if (g.phase === 'barred' || g.phase === 'home') {
        tally.nights++;
        tally.barred += g.phase === 'barred';
        tally.cards += g.prizes + g.seen.length + (g.phase === 'barred');
        for (const id of g.order) tally.nothing += !g.home[id];
        const made = Object.keys(g.calls).length;
        tally.ends += made;
        tally.endBarred += g.phase === 'barred' ? made : 0;
        if (g.night === g.nights - 1) before = { ...g.scores };
        if (g.night > g.nights) tally.extra++;
      }
      g = skip(g);
    }
  }
  const sorted = Object.values(before).sort((a, b) => a - b);
  const w = g.winner;
  tally.top += g.scores[w];
  tally.last += before[w] === sorted[0];
  tally.bottom += before[w] <= sorted[Math.ceil(n / 2) - 1];
  tally.led += before[w] === sorted.at(-1);
  tally.timid += nerve[w] < 0.75;
  tally.bold += nerve[w] > 0.95;
}

export function report(modes = Object.keys(MODES), sizes = [2, 3, 5, 8]) {
  console.log(`${GAMES} games each, ${length} length.`);
  for (const mode of modes) for (const n of sizes) {
    const t = Object.fromEntries(['nights', 'barred', 'cards', 'nothing', 'ends', 'endBarred', 'calls', 'extra', 'top', 'last', 'bottom', 'led', 'timid', 'bold'].map((k) => [k, 0]));
    for (let i = 0; i < GAMES; i++) play(mode, n, t);
    const fair = Math.ceil(n / 2) / n; // how often the bottom half would win if every player were level
    console.log([
      `${MODES[mode].name} ${n}p`.padEnd(14), `cards ${(t.cards / t.nights).toFixed(1)}`, `barred ${pct(t.barred / t.nights)}`, `nothing ${pct(t.nothing / t.nights / n)}`,
      `top ${Math.round(t.top / GAMES)}`, `won from bottom half ${pct(t.bottom / GAMES)} (of an even ${pct(fair)})`, `from last ${pct(t.last / GAMES)}`, `led ${pct(t.led / GAMES)}`,
      `timid third ${pct(t.timid / GAMES)}`, `bold third ${pct(t.bold / GAMES)}`, `after leaving, rest barred ${pct(t.endBarred / t.ends)}`, `extra nights ${(t.extra / GAMES).toFixed(2)}`,
    ].join(' | '));
  }
}
if (process.argv[1].endsWith("one-more-round.mjs")) report(only ? [only] : undefined);
