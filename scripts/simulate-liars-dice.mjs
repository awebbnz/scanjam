// Plays Liar's Dice again and again with simulated players: docs/games/liars-dice.md
// The players are guesses at how people behave: they work out rough odds, trust what others say a little, and bluff one time in five.
// So this checks that nothing is badly wrong. It isn't a forecast.
// Run: node scripts/simulate-liars-dice.mjs [games]            the game as built, at each length, using its own rules.js
//      node scripts/simulate-liars-dice.mjs [games] versions   the other knockouts that were tried. This and the rest use a copy of the
//                                                              rules below, because the real ones have no settings for them
//      node scripts/simulate-liars-dice.mjs [games] sizes      for 2 and 6 players, which were ruled out
//      node scripts/simulate-liars-dice.mjs [games] points     a game of points that lasts as long
import { act, createGame, FACES, isWon, opening, raises, settings } from '../src/games/liars-dice/rules.js';

const GAMES = Number(process.argv[2]) || 1000, what = process.argv[3] ?? 'built';
const R = Math.random, dice = (n) => Math.floor(R() * n), pick = (list) => list[dice(list.length)];

// ---- the copy of the rules, for versions that weren't built ----
// The knockout: whoever is wrong loses a die, and you're out when you have none.
const PROPOSED = {
  open: opening, // how many the first player says, out of all the dice in play. They only pick the number
  wild: true, // pigs count as every number
  back: 1, // times that someone who's out can win one die back, by picking who's right
};
const VERSIONS = {
  'the first player always says one': { open: () => 1, back: 0 }, // the traditional game
  'no way back': { back: 0 },
  'back up to twice': { back: 2 },
  'back any number of times': { back: Infinity },
  'no pigs': { wild: false, open: (all) => Math.max(1, Math.round(all / 8)) },
};
// The other idea: points over a set number of rounds, with nobody out.
const POINTS = {
  dice: () => 5, rounds: () => 20,
  open: (n) => Math.ceil(n / 2), wild: true,
  pot: 4, // for whoever is right when someone is called a liar
  pass: 1, // each time someone goes higher than you
  vote: 1, // for everyone else who backs the right one
  last: 3, // the last round pays this many times over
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

const roughly = (p, by) => Math.min(1, Math.max(0, p + (R() - 0.5) * by));
/** What someone does on their turn: say one of the things they could, or "Liar!". */
function decide({ how, blur, bid, could, faces, each, all, theirs, chance, isTrue, knockout, rules, n }) {
  const bluff = how === 'bluff' || (how === 'usual' && R() < 0.2) ? pick(faces) : null;
  const value = (one) => { // what a bid is worth: it gets raised, or it's called and turns out true or not
    const true_ = roughly(isTrue(one, one[1] === bluff ? 1 : 0), blur);
    const called = 1 / (1 + Math.exp((atLeast(one[0] - theirs * each, all - theirs, chance(one[1], 1)) - 0.45) / 0.1));
    if (knockout) return -called * (1 - true_) - (1 - called) * 0.12;
    return called * (true_ * rules.pot - (1 - true_) * 0.35 * rules.pot / (n - 1)) + (1 - called) * (0.25 * rules.pot / n + rules.pass);
  };
  const rated = could.map((one) => [value(one) + R() * 0.02, one]).sort((a, b) => b[0] - a[0]);
  const raise = { lowest: could[0], safest: [...could].sort((a, b) => isTrue(b) - isTrue(a))[0], random: could.length ? pick(could) : undefined }[how] ?? rated[0]?.[1];
  const doubt = bid && 1 - roughly(isTrue(bid), blur);
  return { raise, call: bid && (!raise || how === 'caller' || (how === 'random' ? R() < 0.3 : how !== 'lowest' && (knockout ? doubt - 1 : doubt * rules.pot) > rated[0][0])) };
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
  let bid = null, bidder = null, bids = 0;
  for (let turn = 0; ; turn = (turn + 1) % n) {
    const id = ids[turn], next = ids[(turn + 1) % n], how = habit(id), blur = how === 'exact' ? 0 : 0.24;
    const count = bid ? bid[0] : rules.open(knockout ? all : n);
    const could = (bid ? [...faces.filter((f) => f > bid[1]).map((f) => [count, f]), ...faces.map((f) => [count + 1, f])] : faces.map((f) => [count, f])).filter(([c]) => c <= all);
    const { call, raise } = decide({ how, blur, bid, could, faces, each, all, theirs: hands[next], chance, isTrue: (one, spare) => isTrue(id, one, spare), knockout, rules, n });
    if (!call) { if (bid) passed[bidder] = (passed[bidder] ?? 0) + 1; bid = raise; bidder = id; said[bid[1]] = (said[bid[1]] ?? 0) + 1; bids++; continue; }
    const truth = ids.reduce((sum, one) => sum + has(one, bid[1]), 0) >= bid[0];
    const voters = ids.filter((one) => one !== id && one !== bidder);
    const right = voters.filter((one) => (habit(one) === 'random' ? R() < 0.5 : roughly(isTrue(one, bid), 0.3) > 0.5) === truth);
    const outside = () => (roughly(atLeast(bid[0], all, chance(bid[1])), 0.3) > 0.5) === truth; // the pick of someone who's out, who has no dice to go on
    return { outside, winner: truth ? bidder : id, loser: truth ? id : bidder, truth, bids, passed, right, voters };
  }
}
/** A guess: 34 seconds to roll, look, vote and see the dice, and 7 for each bid. */
const seconds = ({ bids }, turn = 7) => 34 + turn * bids;

// ---- whole games ----
function playGame(rules, n, habit, t) {
  const ids = Array.from({ length: n }, (_, i) => i), scores = ids.map(() => 0), rounds = rules.rounds(n), first = dice(n), duels = ids.map(() => 0);
  let before, front = null;
  for (let round = 1; round <= rounds; round++) {
    const times = round === rounds ? rules.last : 1;
    if (round === rounds) before = [...scores];
    const hands = ids.map(() => rules.dice(n));
    const from = (first + round) % n, r = playRound(rules, [...ids.slice(from), ...ids.slice(0, from)], hands, habit);
    scores[r.winner] += rules.pot * times;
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
const SIZES = [3, 4, 5];
function points() {
  const rules = POINTS;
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
  console.log(`Points (${GAMES} games)`.padEnd(36) + SIZES.map((n) => `${n} players`.padStart(12)).join(''));
  for (const key of Object.keys(columns[0])) console.log(`  ${key.padEnd(34)}${columns.map((c) => String(c[key]).padStart(12)).join('')}`);
}
// ---- the knockout ----
function knockoutGame(n, each, rules, habit, t) {
  const hands = Array.from({ length: n }, () => each), ids = hands.map((_, i) => i), used = ids.map(() => 0), out = ids.map(() => 0), spell = ids.map(() => 0);
  const left = () => ids.filter((id) => hands[id]);
  let from = dice(n), time = 0, slow = 0, rounds = 0, bids = 0, longest = 0, half = null;
  while (left().length > 1) {
    const turn = [...ids.slice(from), ...ids.slice(0, from)].filter((id) => hands[id]);
    if (!half && turn.reduce((sum, id) => sum + hands[id], 0) <= n * each / 2) half = [...hands];
    const r = playRound(rules, turn, hands, habit, true), s = seconds(r), outs = ids.filter((id) => !hands[id]);
    time += s; slow += seconds(r, 11); rounds++; bids += r.bids;
    for (const id of outs) { out[id] += s; spell[id] += s; longest = Math.max(longest, spell[id]); }
    from = r.loser;
    hands[r.loser]--;
    if (left().length > 1) for (const id of outs) if (used[id] < rules.back) {
      const right = r.outside();
      if (t) { t.picks++; t.right += right; }
      if (right) { hands[id] = 1; used[id]++; spell[id] = 0; }
    }
  }
  const [winner] = left();
  half ??= hands; // a one-sided game for two can end before half the dice have gone
  if (t) {
    t.times.push(time / 60); t.slow += slow / 60; t.rounds += rounds; t.bids += bids; t.out += Math.max(...out) / 60; t.longest += longest / 60;
    t.returns += used.reduce((a, b) => a + b, 0); t.back += used[winner] > 0; t.led += half[winner] === Math.max(...half); t.low += half[winner] === Math.min(...half);
  }
  return winner === 0;
}
/** The same with the real rules. each is only for the table's heading. */
function builtGame(length, n, habit, t) {
  const ids = Array.from({ length: n }, (_, i) => `p${i}`), index = (id) => ids.indexOf(id), each = 1 / 3;
  let g = createGame(ids, { mode: 'classic', length, random: R });
  const start = g.total, out = ids.map(() => 0), spell = ids.map(() => 0);
  let time = 0, slow = 0, bids = 0, longest = 0, half = null, said = {};
  const chance = (face, more = 0) => each + Math.min(0.12, ((said[face] ?? 0) + more) * 0.05);
  while (g.phase !== 'over') {
    if (!half && g.total <= start / 2) half = { ...g.hand };
    let turns = 0; said = {};
    while (g.phase === 'saying') {
      const id = g.turn, how = habit(index(id)), seats = [...g.order, ...g.order], next = seats.slice(g.order.indexOf(id) + 1).find((one) => g.hand[one]);
      const has = (face) => g.dice[id].filter((d) => d === face || d === 1).length;
      const isTrue = ([count, face], spare = 0) => atLeast(count - has(face) - spare, g.total - g.hand[id], chance(face));
      const { call, raise } = decide({ how, blur: how === 'exact' ? 0 : 0.24, bid: g.said && [g.said.count, g.said.face], could: raises(g), faces: FACES, each, all: g.total, theirs: g.hand[next], chance, isTrue, knockout: true });
      if (!call) { said[raise[1]] = (said[raise[1]] ?? 0) + 1; turns++; }
      const after = act(g, id, call ? 'liar' : `say:${raise.join(':')}`, g.beat, R);
      if (after === g) throw new Error('The rules refused a turn');
      g = after;
    }
    const { count, face } = g.said, outs = ids.filter((id) => !g.dice[id].length);
    while (g.phase === 'backing') { const id = Object.keys(g.picks).find((one) => g.picks[one] === null); g = act(g, id, roughly(atLeast(count, g.total, chance(face)), 0.3) > 0.5 ? 'pick:true' : 'pick:lie', g.beat, R); }
    const s = seconds({ bids: turns });
    time += s; slow += seconds({ bids: turns }, 11); bids += turns;
    for (const id of outs) { const i = index(id); out[i] += s; spell[i] += s; longest = Math.max(longest, spell[i]); if (g.hand[id]) spell[i] = 0; }
    if (t && !isWon(g)) { t.picks += Object.keys(g.picks).length; t.right += g.result.right.length; }
    const { beat } = g;
    for (const id of g.order) g = act(g, id, 'next', beat, R);
  }
  if (t) {
    half ??= g.hand;
    const most = Math.max(...Object.values(half)), least = Math.min(...Object.values(half));
    t.times.push(time / 60); t.slow += slow / 60; t.rounds += g.round; t.bids += bids; t.out += Math.max(...out) / 60; t.longest += longest / 60;
    t.returns += g.back.length; t.back += g.back.includes(g.winner); t.led += half[g.winner] === most; t.low += half[g.winner] === least;
  }
  return g.winner === 'p0';
}
function knockout(name, rules, tables, habits = false) {
  const play = typeof rules === 'string' ? (n, each, habit, t) => builtGame(rules, n, habit, t) : (n, each, habit, t) => knockoutGame(n, each, rules, habit, t);
  const columns = tables.map(([n, each]) => {
    const t = { times: [], slow: 0, rounds: 0, bids: 0, out: 0, longest: 0, returns: 0, picks: 0, right: 0, back: 0, led: 0, low: 0 };
    for (let g = 0; g < GAMES; g++) play(n, each, () => 'usual', t);
    t.times.sort((a, b) => a - b);
    const at = (q) => Math.round(t.times[Math.floor(q * GAMES)]), mean = (k) => (t[k] / GAMES).toFixed(1);
    const wins = !habits ? [] : [['Even share of wins', pc(1 / n)], ...Object.entries(HABITS).map(([how, label]) => {
      let won = 0;
      for (let g = 0; g < GAMES; g++) won += play(n, each, (id) => (id ? 'usual' : how));
      return [`  ${label}`, pc(won / GAMES)];
    })];
    return { 'Minutes, 7 seconds a turn': at(0.5), '  8 in 10 games': `${at(0.1)} to ${at(0.9)}`, 'Minutes, 11 seconds a turn': Math.round(t.slow / GAMES), Rounds: mean('rounds'), 'Turns before "Liar!"': (t.bids / t.rounds).toFixed(1),
      'Minutes out, for whoever is out most': mean('out'), '  longest stretch': mean('longest'), 'People who come back': mean('returns'), 'Picks that are right': t.picks ? pc(t.right / t.picks) : '-', 'Winner had come back': pc(t.back / GAMES),
      'Winner had most dice at halfway': pc(t.led / GAMES), 'Winner had fewest': pc(t.low / GAMES), ...Object.fromEntries(wins) };
  });
  console.log(`\n${name} (${GAMES} games)`.padEnd(41) + tables.map(([n, each]) => `${n}p, ${each} dice`.padStart(12)).join(''));
  for (const key of Object.keys(columns[0])) console.log(`  ${key.padEnd(38)}${columns.map((c) => String(c[key]).padStart(12)).join('')}`);
}
const table = (length) => SIZES.map((n) => [n, settings('classic', length, n).each]);
if (what === 'points') points();
else if (what === 'versions') for (const [name, rules] of Object.entries(VERSIONS)) knockout(name, { ...PROPOSED, ...rules }, [...table('medium'), [5, 5]]);
else if (what === 'sizes') knockout('Other group sizes', PROPOSED, [[2, 5], [2, 8], [6, 2], [6, 3]]);
else {
  knockout('As built, The usual', 'medium', table('medium'), true);
  for (const length of ['short', 'long']) knockout(`As built, ${length}`, length, table(length));
}
