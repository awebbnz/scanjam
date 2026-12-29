// Works out Hot to Trot's prizes, then plays thousands of games by the real rules to check them.
// Run: node scripts/simulate-hot-to-trot.mjs [games]
// The players are guesses at how people behave, so this checks that nothing is badly wrong. It isn't a forecast.
import { act, after, chances, costOf, createGame, pays, pricesFrom, RACES, skip, STARTS, worth } from '../src/games/hot-to-trot/rules.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---- players ----
// back(prizes) picks a pig. half(...) says 'stick', 'double' or [the pig to switch to].
const favourite = (prize) => prize.indexOf(Math.min(...prize)), outsider = (prize) => prize.indexOf(Math.max(...prize));
const anyPig = (prize) => Math.floor(Math.random() * prize.length);
const front = (places) => places.indexOf(Math.max(...places));
/** Weighs up all three choices. blur is how far out their judgement is: 0 is perfect. */
const judge = (blur) => ({ now, prize, places, pig, pays }) => {
  const feel = () => 1 + blur * (Math.random() + Math.random() - 1) * 2;
  const stick = prize * worth(now[pig]) * feel();
  const others = [...now.keys()].filter((i) => i !== pig);
  const to = pick(others);
  const value = { stick, double: 2 * stick - pays.double, switch: pays.prizes[to] * worth(now[to]) * feel() - pays.switch };
  const best = Object.keys(value).sort((a, b) => value[b] - value[a])[0];
  return best === 'switch' ? [to] : best;
};
const PLAYERS = {
  'Sensible, but not exact': { back: anyPig, half: judge(0.3) },
  'Perfect judgement': { back: anyPig, half: judge(0) },
  'Any pig, always stick': { back: anyPig, half: () => 'stick' },
  'Favourite, always stick': { back: favourite, half: () => 'stick' },
  'Outsider, always stick': { back: outsider, half: () => 'stick' },
  'Any pig, always double': { back: anyPig, half: () => 'double' },
  'Favourite, always double': { back: favourite, half: () => 'double' },
  'Outsider, always double': { back: outsider, half: () => 'double' },
  'Always end up on the leader': { back: anyPig, half: ({ places, pig }) => (front(places) === pig ? 'stick' : [front(places)]) },
  'Leader, and double if on it': { back: anyPig, half: ({ places, pig }) => (front(places) === pig ? 'double' : [front(places)]) },
  'Any choice at random': { back: anyPig, half: ({ places, pig }) => pick(['stick', 'double', [pick([...places.keys()].filter((i) => i !== pig))]]) },
};
const sensible = PLAYERS['Sensible, but not exact'];

/** Plays a whole game up to its last race. note.seen hears about every bet, and note.race about every race. */
function game(players, races, note = {}) {
  let g = { ...createGame(players.map((_, i) => i), { mode: 'classic', length: 'medium' }), races };
  const coins = () => players.map((_, i) => g.scores[i]);
  for (;;) {
    const times = pays(g), early = g.prices.map((p) => p / times);
    if (g.race === races) note.before = coins();
    players.forEach((p, i) => { g = act(g, i, `back:${p.back(early)}`, g.phase === 'backing' ? g.beat : -1); });
    const { places } = after(g.leg), now = chances(places), prizes = g.late.map((p) => p / times), first = g.leg.moves.length, half = g;
    players.forEach((p, i) => {
      const choice = p.half({ now, prize: early[half.picks[i]], places, pig: half.picks[i], pays: { double: costOf(half, i, 'double') / times, switch: costOf(half, i, 'switch') / times, prizes } });
      g = act(g, i, Array.isArray(choice) ? `switch:${choice[0]}` : choice, half.beat);
    });
    players.forEach((_, i) => note.seen?.({ player: i, choice: g.bets[i].kind, won: g.won[i], cost: g.bets[i].cost, race: g.race }));
    note.race?.({ moves: [first, g.leg.moves.length], turned: front(places) !== after(g.leg).home[0] });
    if (g.race === races) return coins();
    g = skip(g);
  }
}

function report(games) {
  const pc = (x) => `${Math.round(x * 100)}%`.padStart(6);
  console.log('Head start, chance of 1st and 2nd, prize, and coins an average bet wins:');
  const now = chances(STARTS), pay = pricesFrom(STARTS);
  STARTS.forEach((s, i) => console.log(`  ${s} steps  ${pc(now[i].first)}${pc(now[i].second)}  pays ${pay[i]}  ${(pay[i] * worth(now[i])).toFixed(2)}`));

  console.log('\nOne player of each kind among sensible ones, at The usual. An even share of wins is 50%, 20% and 13%.');
  console.log(`${'Coins a race'.padStart(41)}  Wins: 2 players, 5, 8`);
  for (const [name, who] of Object.entries(PLAYERS)) {
    let net = 0, count = 0;
    const wins = [2, 5, 8].map((size) => {
      let share = 0;
      for (let g = 0; g < games; g++) {
        const players = [who, ...Array(size - 1).fill(sensible)];
        const coins = game(players, RACES.medium, { seen: ({ player, won, cost, race }) => { if (player === 0 && race < RACES.medium) { net += won - cost; count++; } } });
        const top = Math.max(...coins);
        if (coins[0] === top) share += 1 / coins.filter((c) => c === top).length;
      }
      return share / games;
    });
    console.log(`  ${name.padEnd(30)}${(net / count).toFixed(2).padStart(9)}  ${wins.map(pc).join('')}`);
  }

  for (const [length, races] of Object.entries(RACES)) {
    console.log(`\nEveryone sensible, ${races} races (${length}):`);
    for (const size of [2, 3, 5, 8]) {
      const t = { level: 0, top: 0, led: 0, last: 0, blank: 0, nothing: 0, bets: 0, stick: 0, double: 0, switch: 0, first: 0, second: 0, turned: 0, races: 0, down: 0 };
      for (let g = 0; g < games; g++) {
        const right = Array(size).fill(0), note = {
          seen: ({ player, choice, won, cost }) => { t.bets++; t[choice]++; if (won) right[player]++; else t.nothing++; if (won < cost) t.down++; },
          race: ({ moves, turned }) => { t.races++; t.first += moves[0]; t.second += moves[1]; t.turned += turned; },
        };
        const coins = game(Array(size).fill(sensible), races, note), top = Math.max(...coins);
        const winners = coins.map((c, i) => [c, i]).filter(([c]) => c === top).map(([, i]) => i), who = pick(winners);
        t.level += winners.length > 1; t.top += top;
        t.led += note.before[who] === Math.max(...note.before); t.last += note.before[who] === Math.min(...note.before);
        t.blank += right.filter((n) => n === 0).length / size;
      }
      console.log(`  ${size} players: typical winning score ${Math.round(t.top / games)}, level at the end ${pc(t.level / games)}, winner led before the last race ${pc(t.led / games)}, was last ${pc(t.last / games)}, never won a prize ${pc(t.blank / games)}`);
      if (length === 'medium' && size === 5) console.log(`    a bet pays nothing ${pc(t.nothing / t.bets)}, loses coins ${pc(t.down / t.bets)}; stick ${pc(t.stick / t.bets)}, double ${pc(t.double / t.bets)}, switch ${pc(t.switch / t.bets)}; the halfway leader loses ${pc(t.turned / t.races)}; moves ${(t.first / t.races).toFixed(1)} then ${(t.second / t.races).toFixed(1)}`);
    }
  }
}
report(Number(process.argv[2] ?? 2000));
