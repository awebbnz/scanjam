// Hot to Trot: back a pig, watch it race, then at halfway stick, double your prize or switch pigs.
// Pure functions. The rules, and why the numbers are what they are: docs/games/hot-to-trot.md
//
// The state:
//   race, races       which one this is, and how many there are
//   beat              goes up at every step. Actions carry it, so late or double taps do nothing
//   phase             'backing', then 'half', then 'finish'. 'decider' is an extra race, if the lead is shared at the end
//   scores            everyone's coins
//   starts, prices    where the pigs start, and what each pays for winning
//   picks             the pig each person backed. null until they have, or if they're sitting out
//   dealt             who was given a pig, because they ran out of time
//   free              who's in last place, so chooses for nothing at halfway
//   leg               { from, moves }: where the pigs were, and every move since as [pig, steps]. The host decides a whole
//                     leg at once and each phone plays it out, so the end of it is already known while it shows
//   late, choices     what each pig pays from halfway, and what each person chose there: 'stick', 'double' or a pig
//   bets, won         { pig, prize, cost, kind } once the choices are in, and what each person was paid
//   missed            choices missed in a row. After two, they sit out until they tap something
//   level             in a decider, who is racing for the win
//   best              { id, coins, pig, race }: the biggest prize so far
export const PIGS = ['Pickle', 'Gravy', 'Biscuit', 'Crumpet'];
export const TRACK = 20, TROUGH = 10; // steps to the finish, and to the halfway stop
export const STARTS = [0, 2, 3, 5]; // the head starts, shuffled between the pigs every race
export const AVERAGE = 6; // coins an average bet wins
export const COST = { double: 8, switch: 3 };
export const START_COINS = 10;
export const LAST = 3; // the last race: every prize and price, times this
export const RACES = { short: 4, medium: 7, long: 10 };
export const BACK_MS = 15_000;
export const HALF_MS = 15_000;
export const MOVE_MS = 750; // each move of a pig
const RESULT_MS = 20_000; // then the next race starts by itself
const ASLEEP = 2; // choices missed in a row

export const settings = (mode, length) => ({ races: RACES[length] });
export const pays = (g) => (g.race === g.races ? LAST : 1);
export const asleep = (g, id) => g.missed[id] >= ASLEEP;
/** Moves' worth of waiting before a leg sets off, to see who is on what. */
export const leadIn = (g) => (g.phase === 'decider' ? 5 : 2);
export const legMs = (g) => (leadIn(g) + g.leg.moves.length) * MOVE_MS;
/** What a choice costs someone. If they haven't enough, it takes what they have. */
export const costOf = (g, id, kind) => (g.free.includes(id) ? 0 : Math.min(COST[kind] * pays(g), g.scores[id]));

// ---- the odds ----
// One pig at a time moves 1 to 3 steps, and every pig is as likely as any other. That's the same as each pig
// moving by itself at random moments, which makes the chances exact instead of a guess from trial races.
const TICK = 0.1, TICKS = 700;
const finished = new Map(), known = new Map();
/** The chance that a pig this many steps from home has finished by each tick. */
function byTick(steps) {
  if (finished.has(steps)) return finished.get(steps);
  let at = Array.from({ length: steps + 1 }, (_, s) => (s === steps ? 1 : 0));
  const after = [at[0]]; // the chance of being home after this many moves
  for (let move = 1; move <= steps; move++) {
    const next = Array(steps + 1).fill(0);
    next[0] = at[0];
    for (let s = 1; s <= steps; s++) for (const k of [1, 2, 3]) next[Math.max(0, s - k)] += at[s] / 3;
    at = next;
    after.push(at[0]);
  }
  const chances = Array.from({ length: TICKS }, (_, tick) => {
    const t = tick * TICK;
    let exactly = Math.exp(-t), home = 0, seen = 0;
    for (let moves = 0; moves <= steps; moves++) { home += exactly * after[moves]; seen += exactly; exactly *= t / (moves + 1); }
    return home + 1 - seen;
  });
  finished.set(steps, chances);
  return chances;
}
function workOut(places) {
  const pigs = places.map((place) => byTick(Math.max(0, TRACK - place)));
  return pigs.map((mine, i) => {
    let first = 0, second = 0;
    const others = pigs.filter((_, j) => j !== i);
    for (let t = 1; t < TICKS; t++) {
      const now = mine[t] - mine[t - 1];
      const home = others.map((p) => (p[t] + p[t - 1]) / 2);
      first += now * home.reduce((all, p) => all * (1 - p), 1);
      second += now * home.reduce((sum, p, j) => sum + p * home.reduce((all, q, k) => (k === j ? all : all * (1 - q)), 1), 0);
    }
    return { first, second };
  });
}
/** Each pig's chances of coming first and second, from where they all are now. */
export function chances(places) {
  const sorted = [...places].sort((a, b) => a - b), key = sorted.join(); // it doesn't matter which pig is which
  if (!known.has(key)) known.set(key, workOut(sorted));
  return places.map((place) => known.get(key)[sorted.indexOf(place)]);
}
export const worth = ({ first, second }) => first + second / 2; // second pays half
/** What each pig pays for winning, from these places: always even, so half of it is whole. */
export const pricesFrom = (places) => chances(places).map((c) => 2 * Math.round(AVERAGE / worth(c) / 2));

// ---- a leg of the race ----
/** Where the pigs are after some of a leg's moves, and who is home, in order. */
export function after({ from, moves }, count = Infinity) {
  const places = [...from], home = [];
  for (const [pig, steps] of moves.slice(0, count)) {
    places[pig] += steps;
    if (places[pig] === TRACK) home.push(pig);
  }
  return { places, home };
}
/** Moves one pig at a time until done(places, home) says to stop. */
function race(from, random, done) {
  const moves = [], places = [...from], home = [];
  while (!done(places, home)) {
    const running = [...places.keys()].filter((pig) => places[pig] < TRACK);
    const pig = running[Math.floor(random() * running.length)];
    const steps = Math.min(1 + Math.floor(random() * 3), TRACK - places[pig]);
    places[pig] += steps;
    moves.push([pig, steps]);
    if (places[pig] === TRACK) home.push(pig);
  }
  return { from, moves };
}

const forAll = (ids, value) => Object.fromEntries(ids.map((id) => [id, value]));
const without = (record, id) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));
function shuffle(items, random) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// ---- the game ----
export const createGame = (ids, { mode, length, random = Math.random }) => line({
  mode, ...settings(mode, length), order: [...ids], scores: forAll(ids, START_COINS), missed: forAll(ids, 0), race: 0, beat: 0, best: null, winner: null,
}, random);

/** The pigs line up for the next race. */
function line(g, random) {
  const starts = shuffle(STARTS, random), next = { ...g, race: g.race + 1 };
  const coins = g.order.map((id) => g.scores[id]), low = Math.min(...coins);
  return {
    ...next, phase: 'backing', beat: g.beat + 1, starts, prices: pricesFrom(starts).map((p) => p * pays(next)),
    free: next.race > 1 && low < Math.max(...coins) ? g.order.filter((id) => g.scores[id] === low) : [],
    picks: forAll(g.order, null), dealt: [], leg: null, late: null, choices: forAll(g.order, null), bets: {}, won: {}, level: [], ready: [],
  };
}

/** Who still has a choice to make, if anyone is waited for. */
export const deciding = (g) => (g.phase === 'backing' ? g.order.filter((id) => g.picks[id] === null && !asleep(g, id))
  : g.phase === 'half' ? g.order.filter((id) => g.picks[id] !== null && g.choices[id] === null) : []);
const miss = (g, ids) => ({ ...g.missed, ...Object.fromEntries(ids.map((id) => [id, g.missed[id] + 1])) });

/** Everyone has backed a pig, or run out of time. Off to halfway. */
function setOff(g, random) {
  const dealt = deciding(g);
  const leg = race(g.starts, random, (places) => Math.max(...places) >= TROUGH);
  return {
    ...g, phase: 'half', beat: g.beat + 1, dealt, missed: miss(g, dealt), leg, late: pricesFrom(after(leg).places).map((p) => p * pays(g)),
    picks: { ...g.picks, ...Object.fromEntries(dealt.map((id) => [id, Math.floor(random() * PIGS.length)])) },
  };
}

/** Everyone has chosen, or run out of time. The run home, until two pigs have finished. */
function runHome(g, random) {
  const leg = race(after(g.leg).places, random, (_, home) => home.length === 2), { home } = after(leg);
  const bets = {}, won = {}, scores = { ...g.scores };
  let best = g.best;
  for (const id of g.order.filter((one) => g.picks[one] !== null)) {
    const pig = g.picks[id], choice = g.choices[id] ?? 'stick';
    const bet = bets[id] = Number.isInteger(choice) ? { pig: choice, prize: g.late[choice], cost: costOf(g, id, 'switch'), kind: 'switch' }
      : { pig, prize: g.prices[pig] * (choice === 'double' ? 2 : 1), cost: choice === 'double' ? costOf(g, id, 'double') : 0, kind: choice };
    won[id] = bet.pig === home[0] ? bet.prize : bet.pig === home[1] ? bet.prize / 2 : 0;
    scores[id] += won[id] - bet.cost;
    if (won[id] > (best?.coins ?? 0)) best = { id, coins: won[id], pig: bet.pig, race: g.race };
  }
  return { ...g, phase: 'finish', beat: g.beat + 1, missed: miss(g, deciding(g)), leg, bets, won, scores, best, ready: [] };
}

/** The leaders are level: each is given a pig, all start together, and the first home wins the game. */
function decide(g, level, random) {
  const pigs = shuffle(PIGS.keys(), random), names = shuffle(level, random);
  return {
    ...g, phase: 'decider', beat: g.beat + 1, level, bets: Object.fromEntries(names.map((id, i) => [id, { pig: pigs[i % pigs.length] }])), won: {},
    leg: race(PIGS.map(() => 0), random, (_, home) => home.length), ready: [],
  };
}

/** Who could still win, once the races are run. */
export function inFront(g) {
  if (g.phase === 'decider' && g.level.length) {
    const [first] = after(g.leg).home, lucky = g.level.filter((id) => g.bets[id].pig === first);
    return lucky.length ? lucky : g.level;
  }
  const top = Math.max(...g.order.map((id) => g.scores[id]));
  return g.order.filter((id) => g.scores[id] === top);
}
/** After this race: another 'race', a 'decider' because the lead is shared, or it's 'over'. */
export const upNext = (g) => (g.race < g.races ? 'race' : inFront(g).length > 1 ? 'decider' : 'over');

function goOn(g, random) {
  const next = upNext(g);
  if (next === 'race') return line(g, random);
  const front = inFront(g);
  return next === 'decider' ? decide(g, front, random) : { ...g, phase: 'over', beat: g.beat + 1, winner: front[0] };
}

const everyoneReady = (g) => {
  const awake = g.order.filter((id) => !asleep(g, id));
  return awake.length > 0 && awake.every((id) => g.ready.includes(id));
};
/** Moves on if nobody is left to wait for. */
function check(g, random) {
  if (g.phase === 'backing') return !deciding(g).length && g.order.some((id) => g.picks[id] !== null) ? setOff(g, random) : g;
  if (g.phase === 'half') return deciding(g).length ? g : runHome(g, random);
  return everyoneReady(g) ? goOn(g, random) : g;
}

export function act(g, player, action, at, random = Math.random) {
  if (g.phase === 'over' || !g.order.includes(player) || at !== g.beat) return g;
  const [, verb, digit] = /^(back|switch):([0-3])$/.exec(typeof action === 'string' ? action : '') ?? [];
  const pig = Number(digit), awake = { ...g, missed: { ...g.missed, [player]: 0 } };
  if (verb === 'back' && g.phase === 'backing' && g.picks[player] === null) return check({ ...awake, picks: { ...g.picks, [player]: pig } }, random);
  if (g.phase === 'half' && deciding(g).includes(player)) {
    const choice = action === 'stick' || action === 'double' ? action : verb === 'switch' && pig !== g.picks[player] ? pig : null;
    if (choice !== null) return check({ ...awake, choices: { ...g.choices, [player]: choice } }, random);
  }
  if (action === 'next' && (g.phase === 'finish' || g.phase === 'decider') && !g.ready.includes(player)) return check({ ...awake, ready: [...g.ready, player] }, random);
  return action === 'here' && asleep(g, player) ? awake : g; // sitting out, and back again
}

export function skip(g, random = Math.random) {
  if (g.phase === 'over') return g;
  return (g.phase === 'backing' ? setOff : g.phase === 'half' ? runHome : goOn)(g, random);
}

export function remove(g, player, random = Math.random) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const not = (id) => id !== player, next = { ...g, best: g.best?.id === player ? null : g.best };
  for (const list of ['order', 'free', 'dealt', 'level', 'ready']) next[list] = g[list].filter(not);
  for (const record of ['scores', 'missed', 'picks', 'choices', 'bets', 'won']) next[record] = without(g[record], player);
  return next.order.length === 1 ? { ...next, phase: 'over', winner: next.order[0] } : check(next, random);
}

export const waitingOn = () => []; // every step has a deadline

/** Hides what anyone else has picked, until everyone has. */
export function visible(g, player) {
  const secret = { backing: 'picks', half: 'choices' }[g.phase];
  if (!secret) return g;
  return { ...g, [secret]: Object.fromEntries(Object.entries(g[secret]).map(([id, choice]) => [id, id === player || choice === null ? choice : 'in'])) };
}

export const deadline = (g) => (g.phase === 'over' ? null : {
  key: `${g.phase}${g.beat}`, then: skip,
  ms: g.phase === 'backing' ? BACK_MS : legMs(g) + (g.phase !== 'half' ? RESULT_MS : deciding(g).length ? HALF_MS : 0),
});
