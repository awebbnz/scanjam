// Tries out rules for Liar's Dice before it's built: docs/games/liars-dice.md
// The players are guesses at how people behave: they work out rough odds, trust what others say a little, and bluff one time in five.
// So this checks that nothing is badly wrong. It isn't a forecast.
// Run: node scripts/simulate-liars-dice.mjs [games] [version,...]     or: node scripts/simulate-liars-dice.mjs [games] knockout
const GAMES = Number(process.argv[2]) || 1000, wanted = process.argv[3]?.split(',');
const R = Math.random, dice = (n) => Math.floor(R() * n), pick = (list) => list[dice(list.length)], bySize = (...sizes) => (n) => sizes[n < 3 ? 0 : n < 5 ? 1 : n < 7 ? 2 : 3];

// ---- the rules ----
const PROPOSED = {
  dice: bySize(4, 4, 3, 2), // each
  rounds: () => 6,
  open: (n) => Math.ceil(n / 2), // how many the first bid says. The bidder only picks the face
  wild: true, // pigs count as every number
  pot: 4, // for whoever is right when someone is called a liar
  wrong: 0, // what the other one pays
  pass: 1, // each time your bid is raised
  vote: 1, // for everyone else who backs the right one
  extra: 0, // more dice for whoever is last
  last: 3, // the last round pays this many times over
};
const VERSIONS = {
  proposed: {},
  short: { rounds: () => 4 },
  long: { rounds: () => 9 },
  'no reward for bidding': { pass: 0 },
  'wrong costs 2': { wrong: 2 },
  'no pigs': { wild: false },
  'extra die for last': { extra: 1 },
  'last round double': { last: 2 },
  'pot of 3': { pot: 3 },
  'pot of 5': { pot: 5 },
  'five dice each': { dice: () => 5 },
};

// ---- the odds ----
const known = new Map();
/** The chance that at least `need` of `n` dice match, when each does with chance p. */
function atLeast(need, n, p) {
  if (need <= 0) return 1;
  if (need > n) return 0;
  const key = `${need},${n},${p.toFixed(3)}`;
  if (!known.has(key)) {
    let sum = 0, exactly = (1 - p) ** n;
    for (let i = 0; i <= n; i++) { if (i >= need) sum += exactly; exactly *= (n - i) / (i + 1) * p / (1 - p); }
    known.set(key, sum);
  }
  return known.get(key);
}

// ---- one round ----
/** ids in turn order. hands: how many dice each has. habit(id) names how they play. */
function playRound(rules, ids, hands, habit, knockout = false) {
  const n = ids.length, all = ids.reduce((sum, id) => sum + hands[id], 0);
  const faces = rules.wild ? [2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6], each = rules.wild ? 1 / 3 : 1 / 6;
  const rolled = Object.fromEntries(ids.map((id) => [id, Array.from({ length: hands[id] }, () => 1 + dice(6))]));
  const has = (id, face) => rolled[id].filter((d) => d === face || (rules.wild && d === 1)).length;
  const said = {}, passed = {}; // how often each face has been bid, and whose bids were raised
  const chance = (face, more = 0) => each + Math.min(0.12, ((said[face] ?? 0) + more) * 0.05); // hearing a face makes it likelier
  const isTrue = (id, [count, face], spare = 0) => atLeast(count - has(id, face) - spare, all - hands[id], chance(face));
  const roughly = (p, by) => Math.min(1, Math.max(0, p + (R() - 0.5) * by));
  let bid = null, bidder = null, bids = 0;
  for (let turn = 0; ; turn = (turn + 1) % n) {
    const id = ids[turn], next = ids[(turn + 1) % n], how = habit(id), blur = how === 'exact' ? 0 : 0.24;
    const count = bid ? bid[0] : rules.open(n);
    const could = (bid ? [...faces.filter((f) => f > bid[1]).map((f) => [count, f]), ...faces.map((f) => [count + 1, f])] : faces.map((f) => [count, f])).filter(([c]) => c <= all);
    const bluff = how === 'bluff' || (how === 'usual' && R() < 0.2) ? pick(faces) : null;
    const value = (one) => { // what a bid is worth: it gets raised, or it's called and turns out true or not
      const true_ = roughly(isTrue(id, one, one[1] === bluff ? 1 : 0), blur);
      const called = 1 / (1 + Math.exp((atLeast(one[0] - hands[next] * each, all - hands[next], chance(one[1], 1)) - 0.45) / 0.1));
      if (knockout) return -called * (1 - true_) - (1 - called) * 0.12;
      return called * (true_ * rules.pot - (1 - true_) * (rules.wrong + 0.35 * rules.pot / (n - 1))) + (1 - called) * (0.25 * rules.pot / n + rules.pass);
    };
    const rated = could.map((one) => [value(one) + R() * 0.02, one]).sort((a, b) => b[0] - a[0]);
    const lowest = could[0], safest = [...could].sort((a, b) => isTrue(id, b) - isTrue(id, a))[0];
    const raise = { lowest, safest, random: pick(could) }[how] ?? rated[0]?.[1];
    const doubt = bid && 1 - roughly(isTrue(id, bid), blur);
    const call = bid && (!raise || how === 'caller' || (how === 'random' ? R() < 0.3 : how !== 'lowest' && (knockout ? doubt - 1 : doubt * rules.pot - (1 - doubt) * rules.wrong) > rated[0][0]));
    if (!call) { if (bid) passed[bidder] = (passed[bidder] ?? 0) + 1; bid = raise; bidder = id; said[bid[1]] = (said[bid[1]] ?? 0) + 1; bids++; continue; }
    const truth = ids.reduce((sum, one) => sum + has(one, bid[1]), 0) >= bid[0];
    const voters = ids.filter((one) => one !== id && one !== bidder);
    const right = voters.filter((one) => (habit(one) === 'random' ? R() < 0.5 : roughly(isTrue(one, bid), 0.3) > 0.5) === truth);
    return { winner: truth ? bidder : id, loser: truth ? id : bidder, truth, bids, passed, right, voters };
  }
}
/** A guess: 34 seconds to roll, look, vote and see the dice, and 7 for each bid. */
const seconds = ({ bids }) => 34 + 7 * bids;

// ---- whole games ----
function playGame(rules, n, habit, t) {
  const ids = Array.from({ length: n }, (_, i) => i), scores = ids.map(() => 0), rounds = rules.rounds(n), first = dice(n), duels = ids.map(() => 0);
  let before, front = null;
  for (let round = 1; round <= rounds; round++) {
    const times = round === rounds ? rules.last : 1, low = Math.min(...scores), behind = low < Math.max(...scores);
    if (round === rounds) before = [...scores];
    const hands = ids.map((id) => rules.dice(n) + (behind && scores[id] === low ? rules.extra : 0));
    const from = (first + round) % n, r = playRound(rules, [...ids.slice(from), ...ids.slice(0, from)], hands, habit);
    scores[r.winner] += rules.pot * times;
    scores[r.loser] = Math.max(0, scores[r.loser] - rules.wrong * times);
    for (const id in r.passed) scores[id] += r.passed[id] * rules.pass * times;
    for (const id of r.right) scores[id] += rules.vote * times;
    duels[r.winner]++; duels[r.loser]++;
    t.rounds++; t.bids += r.bids; t.truth += r.truth; t.seconds += seconds(r); t.right += r.right.length; t.voters += r.voters.length;
    const lead = ids.filter((id) => scores[id] === Math.max(...scores));
    if (lead.length === 1) { t.changes += front !== null && front !== lead[0]; front = lead[0]; }
  }
  const top = Math.max(...scores), level = ids.filter((id) => scores[id] === top), winner = pick(level);
  t.games++; t.level += level.length > 1; t.top += top; t.led += before[winner] === Math.max(...before); t.lastWon += before[winner] === Math.min(...before); t.quiet += duels.filter((d) => !d).length / n;
  return level.includes(0) ? 1 / level.length : 0;
}
const pc = (x) => `${Math.round(100 * x)}%`;
const empty = () => Object.fromEntries(['rounds', 'bids', 'truth', 'seconds', 'right', 'voters', 'changes', 'games', 'level', 'top', 'led', 'lastWon', 'quiet'].map((k) => [k, 0]));
const HABITS = { exact: 'Perfect odds', caller: 'Always “Liar!”', safest: 'Safest bid', lowest: 'Never “Liar!”, lowest bid', bluff: 'Always bluffing', random: 'Anything' };
const SIZES = [2, 3, 5, 8];
function report(name) {
  const rules = { ...PROPOSED, ...VERSIONS[name] };
  const columns = SIZES.map((n) => {
    const t = empty();
    for (let g = 0; g < GAMES; g++) playGame(rules, n, () => 'usual', t);
    const wins = Object.entries(HABITS).map(([how, label]) => {
      let won = 0;
      for (let g = 0; g < GAMES; g++) won += playGame(rules, n, (id) => (id ? 'usual' : how), empty());
      return [`  ${label}`, pc(won / GAMES)];
    });
    return { 'Dice each, rounds': `${rules.dice(n)}, ${rules.rounds(n)}`, 'Minutes, a guess': (t.seconds / t.games / 60).toFixed(1), 'Bids in a round': (t.bids / t.rounds).toFixed(1), 'The bid was true': pc(t.truth / t.rounds), 'Votes that are right': t.voters ? pc(t.right / t.voters) : '-',
      'Winning score': Math.round(t.top / t.games), 'Lead changes': (t.changes / t.games).toFixed(1), 'Winner led before the last round': pc(t.led / t.games), 'Winner was last before it': pc(t.lastWon / t.games), 'Level at the end': pc(t.level / t.games), 'Never bidder or caller': pc(t.quiet / t.games),
      'Even share of wins': pc(1 / n), ...Object.fromEntries(wins) };
  });
  console.log(`\n${name} (${GAMES} games)`.padEnd(37) + SIZES.map((n) => `${n} players`.padStart(12)).join(''));
  for (const key of Object.keys(columns[0])) console.log(`  ${key.padEnd(34)}${columns.map((c) => String(c[key]).padStart(12)).join('')}`);
}
/** The traditional game: lose a die each time you're wrong, and you're out when you have none. */
function knockout(n, each) {
  const spent = [], waited = [];
  for (let g = 0; g < GAMES; g++) {
    let ids = Array.from({ length: n }, (_, i) => i), time = 0, firstOut = null;
    const hands = ids.map(() => each);
    while (ids.length > 1) {
      const r = playRound({ ...PROPOSED, open: () => 1 }, ids, hands, () => 'usual', true), at = ids.indexOf(r.loser);
      time += seconds(r);
      ids = [...ids.slice(at), ...ids.slice(0, at)]; // whoever lost goes first
      if (!--hands[r.loser]) { firstOut ??= time; ids.shift(); }
    }
    spent.push(time); waited.push(time - firstOut);
  }
  const mean = (list) => (list.reduce((a, b) => a + b, 0) / GAMES / 60).toFixed(0);
  console.log(`  ${n} players, ${each} dice each: about ${mean(spent)} minutes, and the first one out watches for ${mean(waited)}`);
}
if (wanted?.[0] === 'knockout') { console.log('The traditional knockout:'); for (const [n, each] of [[2, 5], [3, 5], [5, 5], [8, 5], [8, 2]]) knockout(n, each); } else for (const name of wanted ?? ['proposed']) report(name);
