// Spoof: everyone hides a few coins under a cup, then guesses how many there are in all.
// Pure functions. The rules, and why the numbers are what they are: docs/games/spoof.md
//
// The state:
//   round, rounds     which one this is, and how many there are. An extra round goes past the end
//   beat              goes up at every step. Actions carry it, so late or double taps do nothing
//   order             everyone, in guessing order
//   line, turn        who guesses this round, and how many of them have had their go
//   coins             what each person hid. null until they have
//   cups              how many cups there were when the guessing started, including anyone who has since gone
//   stray             coins left behind by someone removed. They still count
//   guesses           what each person said. null if they ran out of time
//   target, reads     the first guesser, and how many coins everyone else says they hid
//   opened            the beat the guessing started on, so a read can arrive a step late
//   dealt             who had their coins hidden for them, because they ran out of time
//   slow              who missed their last guess. They get less time until they make one
//   result            { total, off, best, readers, won } once the cups are up
//   level             the players who are level at the top, once the last round is over
// In All at Once:
//   shown             the leader, whose coins everyone sees before guessing. null if nobody's are
// In Old School, where being spot on gets rid of one of your coins:
//   start, hand       how many coins everyone starts with, and how many each has left
//   limit             the most there could be under all the cups
export const MOST = 3; // coins under one cup
export const HIDE_MS = 10_000;
export const GUESS_MS = 15_000;
export const SLOW_MS = 5_000;
export const LIFT_MS = 700; // each cup
const RESULT_MS = 20_000; // then the next round starts by itself

export const SPOT_ON = 5;
export const CLOSEST = 2;
export const READ = 1;

// The numbers in each list are for 2 to 4 players, 5 or 6, and 7 or 8. last: how many times over the last round pays.
export const MODES = {
  classic: { name: 'Classic', last: 2, rounds: { short: [5, 4, 3], medium: [8, 7, 5], long: [12, 10, 8] } },
  together: { name: 'All at Once', last: 3, rounds: { short: [5, 5, 5], medium: [8, 8, 8], long: [12, 12, 12] } },
  old: { name: 'Old School', last: 1, rounds: { short: [6, 5, 4], medium: [10, 8, 6], long: [15, 12, 9] }, start: { short: [2, 2, 2], medium: [3, 3, 3], long: [4, 4, 3] } },
};
export const settings = (mode, length, players = 2) => {
  const { rounds, start } = MODES[mode], size = players < 5 ? 0 : players < 7 ? 1 : 2;
  return { rounds: rounds[length][size], ...(start && { start: start[length][size] }) };
};
export const isTogether = (g) => g.mode === 'together';
export const isOld = (g) => g.mode === 'old';
export const pays = (g) => (g.round === g.rounds ? MODES[g.mode].last : 1);
export const isExtra = (g) => g.round > g.rounds;
/** Whose guess it is. */
export const guesser = (g) => (g.phase === 'guessing' && !isTogether(g) ? g.line[g.turn] : undefined);
/** Who hasn't guessed yet, when everyone guesses at once. */
export const guessing = (g) => g.line.filter((id) => !(id in g.guesses));
/** The most coins someone can hide, and the most there could be in all. */
export const most = (g, id) => g.hand?.[id] ?? MOST;
export const limit = (g) => g.limit ?? MOST * g.cups;
/** The lowest and highest total there could be, for someone who knows their own coins, and the leader's if they're shown. */
export const range = (g, id) => {
  const known = g.shown && g.shown !== id ? [id, g.shown] : [id];
  const low = sum(known.map((one) => g.coins[one]));
  return [low, low + limit(g) - sum(known.map((one) => most(g, one)))];
};

const forAll = (ids, value) => Object.fromEntries(ids.map((id) => [id, value]));
const without = (record, id) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));
const sum = (list) => list.reduce((a, b) => a + b, 0);

function shuffle(ids, random) {
  const list = [...ids];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function createGame(ids, { mode, length, first = 0 }) {
  const start = first % ids.length;
  const set = settings(mode, length, ids.length);
  return hide({
    mode, ...set, ...(set.start && { hand: forAll(ids, set.start) }), scores: forAll(ids, 0), round: 0, beat: 0, slow: [], level: [], winner: null,
  }, [...ids.slice(start), ...ids.slice(0, start)]);
}

/** A new round. `line` is who guesses, if it isn't everyone. With 2 players, showing one's coins would give the total away. */
const hide = (g, order, line = order) => ({
  ...g, ...(isTogether(g) && { shown: line === order && order.length > 2 && leaders({ ...g, order }).length < order.length ? order[0] : null }), phase: 'hiding', round: g.round + 1, beat: g.beat + 1, order, line, turn: 0,
  coins: forAll(order, null), cups: order.length, stray: 0, guesses: {}, target: null, reads: {}, opened: 0, dealt: [], result: null, ready: [],
});

/** Everyone has hidden their coins, or run out of time. */
function open(g, random) {
  const dealt = g.order.filter((id) => g.coins[id] === null);
  return {
    ...g, phase: 'guessing', beat: g.beat + 1, opened: g.beat + 1, cups: g.order.length, dealt,
    ...(g.hand && { limit: sum(g.order.map((id) => g.hand[id])) }),
    coins: { ...g.coins, ...Object.fromEntries(dealt.map((id) => [id, Math.floor(random() * (most(g, id) + 1))])) },
    target: g.mode === 'classic' && g.order.length > 2 && !isExtra(g) ? g.line[0] : null, // with 2 it would be the same question as the total
  };
}

/** When everyone guesses at once. */
const saidAll = (g) => (guessing(g).length ? g : count(g));

function say(g, id, guess) {
  const slow = g.slow.filter((other) => other !== id);
  const next = { ...g, beat: g.beat + 1, turn: g.turn + 1, guesses: { ...g.guesses, [id]: guess }, slow: guess === null ? [...slow, id] : slow };
  return next.turn < next.line.length ? next : count(next);
}

function count(g) {
  const total = sum(Object.values(g.coins)) + g.stray;
  const guessed = g.line.filter((id) => Number.isInteger(g.guesses[id]));
  const off = guessed.length ? Math.min(...guessed.map((id) => Math.abs(g.guesses[id] - total))) : null;
  const best = guessed.filter((id) => Math.abs(g.guesses[id] - total) === off);
  const readers = g.order.filter((id) => g.target && g.reads[id] === g.coins[g.target]);
  const won = {};
  if (isOld(g) && !isExtra(g)) {
    if (off === 0) won[best[0]] = 1; // only spot on counts, and no two can say the same
  } else if (!isExtra(g)) { // an extra round is only for who wins
    for (const id of best) won[id] = (off ? CLOSEST : SPOT_ON) * pays(g);
    for (const id of readers) won[id] = (won[id] ?? 0) + READ * pays(g);
  }
  const scores = Object.fromEntries(Object.entries(g.scores).map(([id, score]) => [id, score + (won[id] ?? 0)]));
  const next = { ...g, phase: 'result', beat: g.beat + 1, scores, result: { total, off, best, readers, won }, ready: [] };
  if (g.hand) next.hand = Object.fromEntries(Object.entries(g.hand).map(([id, n]) => [id, n - (won[id] ?? 0)]));
  // If nobody guesses in an extra round, luck decides: the line is in a random order. Otherwise it could go on for ever.
  if (isDone(next) || g.round >= g.rounds) next.level = isExtra(g) ? (best.length ? best : g.line.slice(0, 1)) : leaders(next);
  return next;
}

const leaders = ({ order, scores }) => {
  const top = Math.max(...order.map((id) => scores[id]));
  return order.filter((id) => scores[id] === top);
};
/** Old School: someone has got rid of all their coins. */
export const isDone = (g) => isOld(g) && g.order.some((id) => g.hand[id] === 0);
/** After this round: another 'round', an 'extra' one because the lead is shared, or it's 'over'. */
export const upNext = (g) => (g.round < g.rounds && !isDone(g) ? 'round' : g.level.length > 1 ? 'extra' : 'over');

function goOn(g, random) {
  const next = upNext(g);
  if (next === 'over') return { ...g, phase: 'over', beat: g.beat + 1, winner: g.level[0] };
  const mixed = shuffle(g.order, random);
  if (next === 'round') return hide(g, mixed.sort((a, b) => g.scores[b] - g.scores[a])); // the leader guesses first
  const line = mixed.filter((id) => g.level.includes(id));
  return hide(g, [...line, ...mixed.filter((id) => !line.includes(id))], line);
}

const everyoneHid = (g) => g.order.every((id) => g.coins[id] !== null);

export function act(g, player, action, at, random = Math.random) {
  const [, verb, digits] = /^(hide|guess|read):(\d{1,2})$/.exec(typeof action === 'string' ? action : '') ?? [];
  const n = Number(digits);
  if (!g.order.includes(player)) return g;

  if (verb === 'read') { // open from the first guess until the last, and free to change
    if (g.phase !== 'guessing' || !g.target || player === g.target || g.turn < 1 || n > MOST) return g;
    if (!(at > g.opened && at <= g.beat) || g.reads[player] === n) return g;
    return { ...g, reads: { ...g.reads, [player]: n } };
  }
  if (at !== g.beat) return g;
  if (verb === 'hide' && g.phase === 'hiding' && g.coins[player] === null && n <= most(g, player)) {
    const next = { ...g, coins: { ...g.coins, [player]: n } };
    return everyoneHid(next) ? open(next, random) : next;
  }
  if (verb === 'guess' && isTogether(g) && g.phase === 'guessing' && guessing(g).includes(player)) {
    const [low, high] = range(g, player);
    return n < low || n > high ? g : saidAll({ ...g, guesses: { ...g.guesses, [player]: n } });
  }
  if (verb === 'guess' && guesser(g) === player) {
    const [low, high] = range(g, player);
    return n < low || n > high || Object.values(g.guesses).includes(n) ? g : say(g, player, n);
  }
  if (action === 'next' && g.phase === 'result' && !g.ready.includes(player)) {
    const next = { ...g, ready: [...g.ready, player] };
    return next.ready.length === g.order.length ? goOn(next, random) : next;
  }
  return g;
}

export function skip(g, random = Math.random) {
  if (g.phase === 'hiding') return open(g, random);
  if (g.phase === 'guessing') return isTogether(g) ? saidAll({ ...g, guesses: { ...g.guesses, ...forAll(guessing(g), null) } }) : say(g, guesser(g), null);
  return g.phase === 'result' ? goOn(g, random) : g;
}

export function remove(g, player, random = Math.random) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const not = (id) => id !== player;
  const place = g.line.indexOf(player);
  const next = {
    ...g, order: g.order.filter(not), line: g.line.filter(not), slow: g.slow.filter(not), ready: g.ready.filter(not), dealt: g.dealt.filter(not),
    level: g.level.filter(not), scores: without(g.scores, player), coins: without(g.coins, player), guesses: without(g.guesses, player), reads: without(g.reads, player),
    target: g.target === player ? null : g.target, // so nobody can read them any more
    ...(g.hand && { hand: without(g.hand, player) }), ...(g.shown === player && { shown: null }),
    turn: place >= 0 && place < g.turn ? g.turn - 1 : g.turn,
  };
  if (next.order.length === 1) return { ...next, phase: 'over', winner: next.order[0] };
  if (g.phase === 'hiding') {
    if (next.line.length === 1) return { ...next, phase: 'over', winner: next.line[0] };
    return everyoneHid(next) ? open(next, random) : next;
  }
  if (g.phase === 'guessing') {
    if (isExtra(g) && next.line.length === 1) return { ...next, phase: 'over', winner: next.line[0] };
    next.stray += g.coins[player]; // nobody's guess is spoilt
    if (isTogether(g)) return saidAll(next);
    if (next.turn >= next.line.length) return count(next);
    return place === g.turn ? { ...next, beat: g.beat + 1 } : next;
  }
  const { best, readers, won } = g.result;
  next.result = { ...g.result, best: best.filter(not), readers: readers.filter(not), won: without(won, player) };
  if (g.round >= g.rounds && !next.level.length) next.level = leaders(next);
  return next.order.every((id) => next.ready.includes(id)) ? goOn(next, random) : next;
}

export const waitingOn = () => []; // every step has a deadline

/** Until the cups are up, hides what anyone else has hidden or read, and the coins left behind. */
export function visible(g, player) {
  if (g.phase !== 'hiding' && g.phase !== 'guessing') return g;
  const { stray, ...shown } = g;
  const mask = (record) => Object.fromEntries(Object.entries(record).map(([id, n]) => [id, id === player || n === null ? n : 'in']));
  const coins = mask(g.coins);
  if (g.phase === 'guessing' && g.shown) coins[g.shown] = g.coins[g.shown];
  return { ...shown, coins, reads: mask(g.reads), ...(isTogether(g) && { guesses: mask(g.guesses) }) };
}

export const deadline = (g) => (g.phase === 'over' ? null : {
  key: `${g.phase}${g.beat}`, then: skip,
  ms: g.phase === 'hiding' ? HIDE_MS : g.phase === 'guessing' ? (g.slow.includes(guesser(g)) ? SLOW_MS : GUESS_MS) : g.cups * LIFT_MS + RESULT_MS,
});
