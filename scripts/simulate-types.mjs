// Plays thousands of games of the newer game types with the real rules, and measures what should make them fun with friends:
// how often the lead changes, whether last place can still win, how long it takes, and whether one lazy habit beats thinking.
// The players are guesses at how people behave, so this checks that nothing is badly wrong. It isn't a forecast.
// Run: node scripts/simulate-types.mjs [spoof|trot] [games] [type] [length]
import * as spoof from '../src/games/spoof/rules.js';
import * as trot from '../src/games/hot-to-trot/rules.js';

const [which = 'spoof', many = 2000, only, length = 'medium'] = process.argv.slice(2);
const GAMES = Number(many), R = Math.random, dice = (n) => Math.floor(R() * n), pick = (list) => list[dice(list.length)];
const pc = (x) => `${Math.round(100 * x)}%`.padStart(4);
const top = (scores) => { const best = Math.max(...Object.values(scores)); return Object.keys(scores).filter((id) => scores[id] === best); };
const bottom = (scores) => { const least = Math.min(...Object.values(scores)); return Object.keys(scores).filter((id) => scores[id] === least); };

// ---- Spoof ----
function spoofGame(mode, habits, t) {
  const ids = habits.map((_, i) => `p${i}`), habit = Object.fromEntries(ids.map((id, i) => [id, habits[i]]));
  let g = spoof.createGame(ids, { mode, length }), before = g.scores, front = null, said = {};
  while (g.phase !== 'over') {
    if (g.phase === 'hiding') {
      said = {}; before = g.scores;
      for (const id of g.order) g = spoof.act(g, id, `hide:${dice(spoof.most(g, id) + 1)}`, g.beat);
    } else if (g.phase === 'guessing') {
      const id = spoof.guesser(g) ?? spoof.guessing(g)[0], [low, high] = spoof.range(g, id);
      const others = g.order.filter((one) => one !== id && one !== g.shown), seem = (one) => { const usual = spoof.most(g, one) / 2; return usual + 0.6 * ((said[one] ?? usual) - usual); };
      const seen = g.coins[id] + (g.shown && g.shown !== id ? g.coins[g.shown] : 0), rest = others.reduce((sum, one) => sum + seem(one), 0);
      const aim = { any: low + R() * (high - low), exact: seen + rest, odd: seen + rest + pick([-2, 2]) }[habit[id]] ?? (R() < 0.25 ? dice(spoof.most(g, id) + 1) : g.coins[id]) + seen - g.coins[id] + rest + (R() - 0.5) * 2;
      const taken = spoof.isTogether(g) ? [] : Object.values(g.guesses);
      const free = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((n) => !taken.includes(n));
      const guess = free.sort((a, b) => Math.abs(a - aim) - Math.abs(b - aim))[0];
      said[id] = Math.max(0, Math.min(spoof.most(g, id), guess - rest));
      g = spoof.act(g, id, `guess:${guess}`, g.beat);
    } else {
      if (g.round <= g.rounds) {
        t.rounds++; t.spot += g.result.off === 0; t.paid += Object.keys(g.result.won).length / ids.length;
        t.seconds += 18 + (spoof.isTogether(g) ? 9 : 6 * g.line.length);
        const lead = top(g.scores); if (lead.length === 1) { t.changes += front !== null && front !== lead[0]; front = lead[0]; }
      } else t.extra++;
      g = spoof.skip(g);
    }
  }
  t.capped += mode === 'old' && !spoof.isDone(g);
  return { winner: g.winner, before, scores: g.scores };
}

// ---- Hot to Trot ----
const blurred = (by) => 1 + by * (R() + R() - 1) * 2;
const others = (mine) => [0, 1, 2, 3].filter((pig) => pig !== mine);
const inFront = (places, skip) => places.reduce((best, p, i) => (i !== skip && (best < 0 || p > places[best]) ? i : best), -1);
function choose(g, id, habit) {
  const { move, split } = trot.MODES[g.mode], mine = g.picks[id], { places } = trot.after(g.leg), lead = inFront(places, -1), n = g.order.length;
  if (habit === 'stick' || habit === 'double') return habit;
  if (habit === 'move') return move === 'trip' ? `trip:${inFront(places, mine)}` : lead === mine ? 'stick' : `switch:${lead}`;
  if (habit === 'any') return pick(['stick', 'double', `${move}:${pick(others(mine))}`]);
  const by = habit === 'exact' ? 0 : 0.3, now = trot.chances(places).map(trot.worth);
  const back = (pig) => places.map((p, i) => (i === pig ? Math.max(0, p - trot.TRIP) : p));
  const on = (pig) => g.order.filter((one) => one !== id && g.picks[one] === pig).length;
  // Expect about a third of the others to move, and mostly to the front. Expect the front pig to be tripped by some of those not on it.
  const crowd = (pig) => (split ? 1 + on(pig) * 0.75 + (n - 1 - on(pig)) * (pig === lead ? 0.2 : 0.06) : 1);
  const hit = 1 - 0.65 ** (n - 1 - on(lead)), feel = blurred(by);
  const value = (from, prize, pig) => trot.worth(trot.chances(from)[pig]) * prize / crowd(pig) * feel;
  const usual = move === 'trip' ? (from) => (lead === mine ? hit : hit * 0.9) * value(from.map((p, i) => (i === lead ? Math.max(0, p - trot.TRIP) : p)), g.prices[mine], mine) + (1 - (lead === mine ? hit : hit * 0.9)) * value(from, g.prices[mine], mine) : () => value(places, g.prices[mine], mine);
  const stick = usual(places), options = [['stick', stick], ['double', 2 * stick - trot.costOf(g, id, 'double')]];
  for (const pig of others(mine)) options.push([`${move}:${pig}`, (move === 'trip' ? value(back(pig), g.prices[mine], mine) * 0.8 + usual(places) * 0.2 : now[pig] * g.late[pig] / crowd(pig) * blurred(by)) - trot.costOf(g, id, move)]);
  return options.sort((a, b) => b[1] - a[1])[0][0];
}
function trotGame(mode, habits, t) {
  const ids = habits.map((_, i) => `p${i}`);
  let g = trot.createGame(ids, { mode, length }), before = g.scores, front = null;
  while (g.phase !== 'over') {
    if (g.phase === 'backing') {
      before = g.scores;
      for (const id of ids) g = trot.act(g, id, `back:${dice(4)}`, g.beat);
    } else if (g.phase === 'half') {
      const now = g, lead = inFront(trot.after(g.leg).places, -1);
      ids.forEach((id, i) => { g = trot.act(g, id, choose(now, id, habits[i]), now.beat); });
      for (const id of ids) { t[g.bets[id].kind]++; t.bets++; t.paid += g.won[id] > 0; }
      t.rounds++; t.turned += trot.after(g.leg).home[0] !== lead; t.seconds += 35 + trot.MOVE_MS / 1000 * (now.leg.moves.length + g.leg.moves.length + 4);
      const first = top(g.scores); if (first.length === 1) { t.changes += front !== null && front !== first[0]; front = first[0]; }
    } else { t.extra += g.phase === 'decider'; g = trot.skip(g); }
  }
  return { winner: g.winner, before, scores: g.scores };
}

const [play, types, habits] = which === 'trot' ? [trotGame, trot.MODES, { stick: 'Always stick', double: 'Always double', move: 'Always the front pig', any: 'Any choice at random', exact: 'Perfect judgement' }]
  : [spoofGame, spoof.MODES, { any: 'Any number', odd: 'Odd on purpose', exact: 'Perfect judgement' }];
for (const mode of only ? only.split(',') : Object.keys(types)) {
  console.log(`\n${types[mode].name}, ${length}, ${GAMES} games each`);
  const sizes = [2, 3, 5, 8];
  const rows = sizes.map((n) => {
    const t = { rounds: 0, spot: 0, paid: 0, seconds: 0, changes: 0, extra: 0, capped: 0, turned: 0, stick: 0, double: 0, switch: 0, trip: 0, bets: 0 };
    let led = 0, last = 0, score = 0;
    for (let i = 0; i < GAMES; i++) {
      const { winner, before, scores } = play(mode, Array(n).fill('usual'), t);
      led += top(before).includes(winner); last += bottom(before).includes(winner); score += scores[winner];
    }
    const cut = Object.fromEntries(Object.keys(habits).map((habit) => {
      let wins = 0;
      const none = { ...t };
      for (let i = 0; i < GAMES; i++) wins += play(mode, [habit, ...Array(n - 1).fill('usual')], none).winner === 'p0';
      return [habit, pc(wins / GAMES)];
    }));
    return {
      'Rounds': (t.rounds / GAMES).toFixed(1), 'Minutes, a guess': (t.seconds / GAMES / 60).toFixed(1), 'Winning score': Math.round(score / GAMES),
      'Lead changes': (t.changes / GAMES).toFixed(1), 'Winner led before the last round': pc(led / GAMES), 'Winner was last before it': pc(last / GAMES), 'Extra rounds a game': (t.extra / GAMES).toFixed(2),
      'A round pays someone': pc(t.paid / t.rounds / (which === 'trot' ? n : 1)),
      ...(which === 'trot' ? { 'Stick, double, switch or trip': [t.stick, t.double, t.switch + t.trip].map((x) => pc(x / t.bets)).join(''), 'Front pig at halfway loses': pc(t.turned / t.rounds) } : { 'Spot on': pc(t.spot / t.rounds), 'Ran out of rounds': pc(t.capped / GAMES) }),
      'Even share of wins': pc(1 / n), ...Object.fromEntries(Object.entries(habits).map(([habit, name]) => [`  ${name}`, cut[habit]])),
    };
  });
  for (const key of Object.keys(rows[0])) console.log(`  ${key.padEnd(34)}${rows.map((r) => String(r[key]).padStart(14)).join('')}`);
}
