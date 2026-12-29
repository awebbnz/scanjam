// Higher / Lower: everyone grabs number tiles from the same pool to guess an answer, then votes higher or lower on one
// thing after another, until most of the group is wrong. Pure functions.
// The rules, and why the numbers are what they are: docs/games/higher-lower.md
//
// The state:
//   rounds, round     how many there are, and which one this is
//   beat              goes up at every step. Actions carry it, so late or double taps do nothing. A grab doesn't
//                     change it, so one person's tap never makes anyone else's out of date
//   plan              the subjects still to come. Only the host's phone has them
//   subject           { name, unit, more, less } for this round
//   ask               the question that opens it
//   items             [{ item, value }] in the order they come up. The first is the answer to the question
//   pool              the tiles in the middle, as { tile: how many }
//   tiles             what each person is holding, tidied
//   tries             how many times each person has tapped a tile this round. Their phone numbers its taps, so each
//                     counts once
//   missed            { tile, n } for anyone whose last tap was too late: someone else got the last one
//   done              who has settled on their answer
//   ranked            [id, how far off] from closest to furthest, once they're shown
//   step              which vote of the run this is, from 0
//   votes, right      this step's votes, and who got it
//   on                whether the run goes on
//   gained            what each person has just won
//   scores, best      points, and the longest run of the game
//   level             who is level at the top, in the votes that settle it. null in the game itself
//   ready             who has pressed the button to go on
import { SUBJECTS } from './facts.js';

export const SIZES = [['hundred', 100], ['thousand', 1e3], ['million', 1e6], ['billion', 1e9]];
export const MOST_TILES = 4;
export const CLOSEST = [10, 6, 3]; // points for first, second and third
export const HOT = 5; // from this many in a row, a right vote is worth 2
export const CLOSE = 1.2; // nothing follows something within a fifth of it. That's too close to call
export const BUILD_MS = 30_000;
export const voteMs = (step) => Math.max(4, 10 - step) * 1000; // step 0 is the first vote of the run
const LATE_MS = 500; // for a tap on its way from another phone when the time runs out
const SEEN_MS = 2800; // each result, while the run goes on
const RESULT_MS = 20_000; // then the game goes on by itself

export const MODES = { classic: { name: 'Classic' } };
const ROUNDS = { short: 3, medium: 4, long: 5 }; // no more than there are subjects
export const settings = (mode, length) => ({ rounds: ROUNDS[length] });

const forAll = (ids, value) => Object.fromEntries(ids.map((id) => [id, value]));
const without = (record, id) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));
function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// ---- the questions ----

export const apart = (a, b) => Math.max(a, b) / Math.min(a, b);
const TRIES = 300;
/** A subject's facts in the order they come up. Any of them can open the round. After that it's the best of many random
 * orders: big gaps early, so the first votes are easy, and closer calls as it goes on. Nothing follows something too close
 * to it. Up and down come out about even, so there's no trick to it. */
export function arrange(facts, random = Math.random) {
  const [first, ...rest] = shuffle(facts, random);
  let best = null, least = Infinity;
  for (let i = 0; i < TRIES; i++) {
    const line = [first, ...shuffle(rest, random)];
    let late = 0; // how much of the gap comes late. A hundred times is as easy as it gets
    for (let step = 1; step < line.length; step++) {
      const gap = apart(line[step].value, line[step - 1].value);
      late += gap < CLOSE ? Infinity : Math.min(Math.log(100), Math.log(gap)) * Math.sqrt(step);
    }
    if (late < least) { best = line; least = late; }
  }
  return best ?? arrange(facts, random); // never needed so far: test/higher-lower.test.js checks every subject has plenty of orders
}
const prepare = ({ name, unit, more, less, facts }, random) => {
  const order = arrange(facts, random);
  return { subject: { name, unit, more, less }, ask: order[0].ask, items: order.map(({ item, value }) => ({ item, value })) };
};

// ---- the tiles ----

const size = (tile) => SIZES.find(([word]) => word === tile)?.[1];
export const isWord = (tile) => Boolean(size(tile));
/** Two numbers for each person, drawn at random, so some are missing. Every size word has enough for half the group,
 * whatever the answer is, so the tiles never hint at it. */
export function deal(players, random = Math.random, perPlayer = 2, share = 0.5) {
  const pool = forAll([...'0123456789'], 0);
  for (let i = 0; i < players * perPlayer; i++) pool[Math.floor(random() * 10)]++;
  for (const [word] of SIZES) pool[word] = Math.max(1, Math.ceil(players * share));
  return pool;
}
/** Numbers go first, side by side, then the size words multiply them. So any tiles in any order make a number. */
export const tidy = (tiles) => [...tiles.filter((t) => !size(t)), ...tiles.filter(size).sort((a, b) => size(a) - size(b))];
export function worth(tiles) {
  const digits = tiles.filter((t) => !size(t)).join('');
  return (digits === '' ? (tiles.length ? 1 : 0) : Number(digits)) * tiles.filter(size).reduce((n, t) => n * size(t), 1);
}
/** Everyone in order of how close they were, as [id, how far off]. No tiles is no guess. */
export const closest = (guesses, answer) => Object.entries(guesses).filter(([, t]) => t.length).map(([id, t]) => [id, Math.abs(worth(t) - answer)]).sort((a, b) => a[1] - b[1]);
/** Level guesses share a place. */
export const buildPoints = (ranked) => Object.fromEntries(ranked.map(([id, off]) => [id, CLOSEST[ranked.filter(([, o]) => o < off).length] ?? 0]));

// ---- the game ----

/** The run goes on unless more than half of the group got it wrong. Not voting is wrong. */
export const goesOn = (right, players) => (players - right) * 2 <= players;
/** The last round is worth double. */
export const times = (g) => (g.round === g.rounds ? 2 : 1);
/** Everyone with a vote. When the top is level, it's between them. */
export const voters = (g) => g.level ?? g.order;
/** The run got through everything there is. */
export const isCleared = (g) => g.phase === 'seen' && g.on && g.step === g.count - 2;
/** Whether this result waits for people to press a button. Otherwise the next vote comes by itself. */
export const isRunOver = (g) => g.phase === 'seen' && !g.level && (!g.on || isCleared(g));

export function createGame(ids, { mode, length, random = Math.random }) {
  const set = settings(mode, length);
  return build({
    mode, ...set, round: 0, beat: 0, order: [...ids], scores: forAll(ids, 0), best: 0, level: null, winner: null,
    plan: shuffle(SUBJECTS, random).slice(0, set.rounds).map((subject) => prepare(subject, random)),
  }, random);
}

function build({ plan, ...g }, random) {
  const [now, ...later] = plan;
  return {
    ...g, ...now, count: now.items.length, plan: later, phase: 'build', round: g.round + 1, beat: g.beat + 1, pool: deal(g.order.length, random), tiles: forAll(g.order, []), tries: forAll(g.order, 0),
    missed: {}, done: [], ranked: [], step: -1, votes: {}, right: [], on: true, gained: {}, ready: [],
  };
}

const add = (g, points) => ({ ...g, gained: points, scores: Object.fromEntries(g.order.map((id) => [id, g.scores[id] + (points[id] ?? 0)])) });

function show(g) {
  const ranked = closest(g.tiles, g.items[0].value), points = buildPoints(ranked);
  for (const id in points) points[id] *= times(g);
  return add({ ...g, phase: 'built', beat: g.beat + 1, ranked, missed: {}, ready: [] }, points);
}

const vote = (g) => ({ ...g, phase: 'vote', beat: g.beat + 1, step: g.step + 1, votes: {}, right: [], gained: {}, ready: [] });

export const truth = (g) => (g.items[g.step + 1].value > g.items[g.step].value ? 'higher' : 'lower');
function count(g) {
  const right = voters(g).filter((id) => g.votes[id] === truth(g));
  const next = { ...g, phase: 'seen', beat: g.beat + 1, right, ready: [] };
  if (g.level) return { ...next, level: right.length ? right : g.level }; // if they're all wrong, they all stay in
  const on = goesOn(right.length, g.order.length);
  return add({ ...next, on, best: Math.max(g.best, g.step + (on ? 1 : 0)) }, forAll(right, (g.step >= HOT ? 2 : 1) * times(g)));
}

const leaders = ({ order, scores }) => {
  const top = Math.max(...order.map((id) => scores[id]));
  return order.filter((id) => scores[id] === top);
};
const finish = (g, winner) => ({ ...g, phase: 'over', beat: g.beat + 1, winner });
/** After the run: another 'round', a 'decider' because the top is level, or it's 'over'. */
export const upNext = (g) => (g.round < g.rounds ? 'round' : leaders(g).length > 1 ? 'decider' : 'over');

function goOn(g, random) {
  if (g.phase === 'built') return vote(g);
  if (g.level) {
    if (g.level.length === 1) return finish(g, g.level[0]);
    return g.step < g.count - 2 ? vote(g) : finish(g, g.level[Math.floor(random() * g.level.length)]); // luck, if nothing has split them
  }
  if (!isRunOver(g)) return vote(g);
  const next = upNext(g);
  if (next === 'round') return build(g, random);
  if (next === 'over') return finish(g, leaders(g)[0]);
  const fresh = prepare(SUBJECTS[Math.floor(random() * SUBJECTS.length)], random);
  return vote({ ...g, ...fresh, count: fresh.items.length, level: leaders(g), step: -1 });
}

/** One tap on a tile. n is the number of the tap on that phone, so a repeat does nothing and none is waited for. */
function tap(g, player, verb, tile, n) {
  if (n <= g.tries[player] || n > g.tries[player] + 50 || g.done.includes(player)) return g;
  const mine = g.tiles[player], next = { ...g, tries: { ...g.tries, [player]: n }, missed: without(g.missed, player) };
  if (verb === 'drop') {
    const i = mine.lastIndexOf(tile);
    return i < 0 ? next : { ...next, pool: { ...g.pool, [tile]: g.pool[tile] + 1 }, tiles: { ...g.tiles, [player]: mine.filter((_, j) => j !== i) } };
  }
  if (mine.length >= MOST_TILES) return next;
  if (!g.pool[tile]) return { ...next, missed: { ...next.missed, [player]: { tile, n } } };
  return { ...next, pool: { ...g.pool, [tile]: g.pool[tile] - 1 }, tiles: { ...g.tiles, [player]: tidy([...mine, tile]) } };
}

const allDone = (g) => g.order.every((id) => g.done.includes(id));
const allVoted = (g) => voters(g).every((id) => g.votes[id]);
const allReady = (g) => g.order.every((id) => g.ready.includes(id));

export function act(g, player, action, at, random = Math.random) {
  if (typeof action !== 'string' || at !== g.beat || !g.order.includes(player)) return g;
  if (g.phase === 'build') {
    const [, verb, tile, n] = /^(take|drop):(\d|hundred|thousand|million|billion):(\d{1,4})$/.exec(action) ?? [];
    if (verb) return tap(g, player, verb, tile, Number(n));
    if (action !== 'done' || g.done.includes(player) || !g.tiles[player].length) return g;
    const next = { ...g, done: [...g.done, player] };
    return allDone(next) ? show(next) : next;
  }
  if (g.phase === 'vote' && (action === 'vote:higher' || action === 'vote:lower') && voters(g).includes(player) && !g.votes[player]) {
    const next = { ...g, votes: { ...g.votes, [player]: action.slice(5) } };
    return allVoted(next) ? count(next) : next;
  }
  if (action === 'next' && (g.phase === 'built' || isRunOver(g)) && !g.ready.includes(player)) {
    const next = { ...g, ready: [...g.ready, player] };
    return allReady(next) ? goOn(next, random) : next;
  }
  return g;
}

/** Out of time. Whatever people have built is their answer, and not voting is wrong. */
export function skip(g, random = Math.random) {
  if (g.phase === 'over') return g;
  if (g.phase === 'build') return show(g);
  return g.phase === 'vote' ? count(g) : goOn(g, random);
}

export function remove(g, player, random = Math.random) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const not = (id) => id !== player;
  const next = {
    ...g, order: g.order.filter(not), done: g.done.filter(not), right: g.right.filter(not), ready: g.ready.filter(not), ranked: g.ranked.filter(([id]) => not(id)), level: g.level?.filter(not) ?? null,
    scores: without(g.scores, player), tiles: without(g.tiles, player), tries: without(g.tries, player), missed: without(g.missed, player), votes: without(g.votes, player), gained: without(g.gained, player),
  };
  if (next.order.length === 1) return finish(next, next.order[0]);
  if (next.level?.length === 1) return finish(next, next.level[0]);
  if (next.level?.length === 0) return finish(next, leaders(next)[0]); // whoever had just won it has gone
  if (g.phase === 'build') {
    next.pool = { ...g.pool };
    for (const tile of g.tiles[player]) next.pool[tile]++;
    return allDone(next) ? show(next) : next;
  }
  if (g.phase === 'vote') return allVoted(next) ? count(next) : next;
  return (g.phase === 'built' || isRunOver(next)) && allReady(next) ? goOn(next, random) : next;
}

export const waitingOn = () => []; // every step has a deadline

/** Takes out the answers, everything still to come, other people's tiles while they build and their votes until time is up. */
export function visible(g, player) {
  const { plan, items, ...shown } = g;
  if (g.phase === 'over') return { ...shown, items: [] };
  const known = g.phase === 'build' ? 0 : g.step + (g.phase === 'vote' ? 1 : 2);
  const seen = items.slice(0, g.step + 2).map(({ item, value }, i) => (i < known ? { item, value } : { item }));
  if (g.phase === 'build') {
    const mine = (record) => Object.fromEntries(Object.entries(record).filter(([id]) => id === player));
    return { ...shown, items: seen, tiles: mine(g.tiles), tries: mine(g.tries), missed: mine(g.missed) };
  }
  if (g.phase !== 'vote') return { ...shown, items: seen };
  return { ...shown, items: seen, votes: Object.fromEntries(Object.entries(g.votes).map(([id, v]) => [id, id === player ? v : 'in'])) };
}

export const deadline = (g) => (g.phase === 'over' ? null : {
  key: `${g.phase}${g.beat}`, then: skip,
  ms: g.phase === 'build' ? BUILD_MS + LATE_MS : g.phase === 'vote' ? voteMs(g.step) + LATE_MS : g.phase === 'built' || isRunOver(g) ? RESULT_MS : SEEN_MS,
});
