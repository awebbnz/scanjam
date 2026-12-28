// Works out Pig Racing's prizes, then plays thousands of games to check them. The game isn't built yet, so its
// proposed rules are here and in pig-racing-odds.js. When it is, import them from src/games/pig-racing/rules.js.
// Run: node scripts/simulate-pig-racing.mjs [games]
// The players are guesses at how people behave, so this checks that nothing is badly wrong. It isn't a forecast.
import { fileURLToPath } from 'node:url';
import { chances, COST, LAST, prizeFor, RACES, START_COINS, STARTS, TRACK, TROUGH, worth } from './pig-racing-odds.js';

// ---- a race ----
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffled = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
const step = () => 1 + Math.floor(Math.random() * 3);
/** Runs on from these places: to the trough, or until two pigs are home. Gives back every move too. */
export function run(from, toTrough) {
  const places = [...from], home = [], moves = [];
  while (toTrough ? Math.max(...places) < TROUGH : home.length < 2) {
    const pig = pick([...places.keys()].filter((i) => places[i] < TRACK));
    const steps = Math.min(step(), TRACK - places[pig]);
    places[pig] += steps;
    moves.push([pig, steps]);
    if (places[pig] === TRACK) home.push(pig);
  }
  return { places, home, moves };
}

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

const known = new Map(); // the same places come up again and again
const look = (places) => {
  const key = places.join();
  if (known.has(key)) return known.get(key);
  const sorted = [...places].sort((a, b) => a - b), name = `sorted ${sorted}`; // the chances don't depend on which pig is which
  if (!known.has(name)) known.set(name, chances(sorted));
  const now = places.map((place) => known.get(name)[sorted.indexOf(place)]);
  known.set(key, { now, prizes: now.map(prizeFor) });
  return known.get(key);
};

export function game(players, races, note = {}) {
  const coins = players.map(() => START_COINS);
  for (let race = 1; race <= races; race++) {
    const times = race === races ? LAST : 1;
    if (race === races) note.before = [...coins];
    const start = shuffled(STARTS), { prizes: early } = look(start);
    const backed = players.map((p) => p.back(early));
    const low = Math.min(...coins), high = Math.max(...coins);
    const free = coins.map((c) => race > 1 && c === low && c < high); // last place chooses for nothing at halfway
    const { places, moves } = run(start, true), { now, prizes: late } = look(places);
    const bets = players.map((p, i) => {
      const cost = (kind) => (free[i] ? 0 : Math.min(COST[kind] * times, coins[i])); // short of coins: pay what you have
      const choice = p.half({ now, prize: early[backed[i]], places, pig: backed[i], pays: { double: cost('double') / times, switch: cost('switch') / times, prizes: late } });
      if (choice === 'stick') return { choice, pig: backed[i], prize: early[backed[i]], cost: 0 };
      if (choice === 'double') return { choice, pig: backed[i], prize: early[backed[i]] * 2, cost: cost('double') };
      return { choice: 'switch', pig: choice[0], prize: late[choice[0]], cost: cost('switch') };
    });
    const { home, moves: more } = run(places, false);
    bets.forEach(({ pig, prize, cost, choice }, i) => {
      const won = pig === home[0] ? prize * times : pig === home[1] ? (prize / 2) * times : 0;
      coins[i] += won - cost;
      note.seen?.({ player: i, choice, won, cost, race });
    });
    note.race?.({ moves: [moves.length, more.length], turned: front(places) !== home[0] });
  }
  return coins;
}

function report(games) {
  const pc = (x) => `${Math.round(x * 100)}%`.padStart(6);
  console.log('Head start, chance of 1st and 2nd, prize, and coins an average bet wins:');
  const { now, prizes: pay } = look(STARTS);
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
if (process.argv[1] === fileURLToPath(import.meta.url)) report(Number(process.argv[2] ?? 5000));
