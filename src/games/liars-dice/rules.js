// Liar's Dice: everyone rolls in secret, then takes turns to say how many there are of a number, going higher
// each time, until someone says "Liar!" and whoever is wrong loses a die. The last one with dice wins.
// Pure functions. The rules, and why the numbers are what they are: docs/games/liars-dice.md
//
// The state:
//   each              how many dice everyone starts with
//   round             which one this is
//   beat              goes up at every step. Actions carry it, so late or double taps do nothing
//   order             everyone, in the order they sit. People who are out keep their seat
//   hand              how many dice each person has left. 0 is out
//   dice              what each person rolled this round. Empty for anyone who was out
//   stray             the dice of anyone removed this round. They still count until it ends
//   total             how many dice there are in this round
//   turn              whose go it is
//   said              the last thing said: { id, count, face, late }. late means their time ran out. null on the first go
//   liar              who said "Liar!"
//   picks             who each person winning their way back thinks is right: 'true', 'lie', or null until they pick
//   back              who has won their way back. It works once each
//   slow              who missed their last go. They get less time until they press something
//   scores            the last round each person had dice in, which puts them in order at the end
//   result            { count, truth, loser, right, returned } once the dice are up. loser is null if they've gone
//   from              who goes first next round, or whoever is next along with dice
export const PIG = 1; // the side with a pig on it, which counts as any number
export const FACES = [2, 3, 4, 5, 6];
export const TURN_MS = 20_000;
export const SLOW_MS = 5_000;
export const PICK_MS = 8_000;
export const SHOW_MS = 700; // each person's dice
const RESULT_MS = 20_000; // then the next round starts by itself

export const MODES = { classic: { name: 'Classic' } };
const DICE = { short: [4, 3, 2], medium: [6, 4, 3], long: [7, 5, 4] }; // each, for 3, 4 and 5 players
export const settings = (mode, length, players = 3) => ({ each: DICE[length][Math.min(5, Math.max(3, players)) - 3] });

const forAll = (ids, value) => Object.fromEntries(ids.map((id) => [id, value]));
const without = (record, id) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));

/** Everyone who has dice. */
export const holding = (g) => g.order.filter((id) => g.hand[id] > 0);
/** Everyone who had dice this round, including whoever has just lost their last one. */
export const rolled = (g) => g.order.filter((id) => g.dice[id]?.length !== 0);
/** Out a second time, which is for good. They see everyone's dice. */
export const isGone = (g, id) => g.hand[id] === 0 && g.back.includes(id);
/** How many the first person says. They only pick the number. */
export const opening = (total) => Math.max(1, Math.round(total / 5));
/** Everything the next person could say, lowest first, as [count, face]. Empty at the very top. */
export const raises = ({ said, total }) => {
  if (!said) return FACES.map((face) => [opening(total), face]);
  return [...FACES.filter((face) => face > said.face).map((face) => [said.count, face]), ...(said.count < total ? FACES.map((face) => [said.count + 1, face]) : [])];
};
export const counts = (die, face) => die === face || die === PIG;

/** The first person with dice, from this seat on. */
const along = (g, id) => {
  const seat = g.order.indexOf(id);
  return [...g.order.slice(seat), ...g.order.slice(0, seat)].find((other) => g.hand[other] > 0);
};
const after = (g, id) => along(g, g.order[(g.order.indexOf(id) + 1) % g.order.length]);

export function createGame(ids, { mode, length, random = Math.random }) {
  const set = settings(mode, length, ids.length);
  return roll({
    mode, ...set, round: 0, beat: 0, order: ids, hand: forAll(ids, set.each), back: [], slow: [], scores: forAll(ids, 0), winner: null, from: ids[Math.floor(random() * ids.length)],
  }, random);
}

/** A new round. */
function roll(g, random) {
  const throwDice = (n) => Array.from({ length: n }, () => 1 + Math.floor(random() * 6)).sort((a, b) => a - b);
  return {
    ...g, phase: 'saying', round: g.round + 1, beat: g.beat + 1, dice: Object.fromEntries(g.order.map((id) => [id, throwDice(g.hand[id])])), stray: [],
    total: g.order.reduce((sum, id) => sum + g.hand[id], 0), turn: along(g, g.from), said: null, liar: null, picks: {}, result: null, ready: [],
    scores: { ...g.scores, ...forAll(holding(g), g.round + 1) },
  };
}

const awake = (g, id) => ({ ...g, slow: g.slow.filter((other) => other !== id) });

function say(g, [count, face], late = false) {
  return { ...g, beat: g.beat + 1, said: { id: g.turn, count, face, late }, turn: after(g, g.turn) };
}

/** Someone said "Liar!". Anyone who's out for the first time picks who's right, unless this has to end the game. */
function doubt(g, late = false) {
  const left = holding(g);
  const ends = left.length === 2 && left.every((id) => g.hand[id] === 1);
  const picking = ends ? [] : g.order.filter((id) => g.hand[id] === 0 && !g.back.includes(id));
  const next = { ...g, beat: g.beat + 1, liar: g.turn, late, picks: forAll(picking, null) };
  return picking.length ? { ...next, phase: 'backing' } : settle(next);
}

/** The dice go up, and whoever is wrong loses one. */
function settle(g) {
  const count = [...Object.values(g.dice).flat(), ...g.stray].filter((die) => counts(die, g.said.face)).length;
  const truth = count >= g.said.count;
  const wrong = truth ? g.liar : g.said.id, other = truth ? g.said.id : g.liar;
  const loser = g.order.includes(wrong) ? wrong : null;
  const next = { ...g, phase: 'result', beat: g.beat + 1, hand: { ...g.hand }, ready: [], from: loser ?? (g.order.includes(other) ? other : g.turn) };
  if (loser) next.hand[loser]--;
  const right = Object.keys(g.picks).filter((id) => g.picks[id] === (truth ? 'true' : 'lie'));
  const returned = holding(next).length > 1 ? right : []; // nobody comes back once it's won
  for (const id of returned) next.hand[id] = 1;
  return { ...next, back: [...g.back, ...returned], result: { count, truth, loser, right, returned } };
}

const allPicked = (g) => Object.values(g.picks).every((pick) => pick !== null);
const allReady = (g) => rolled(g).every((id) => g.ready.includes(id));
/** The last one with dice. If they've just left too, whoever lasted longest. */
const finish = (g) => ({ ...g, phase: 'over', beat: g.beat + 1, winner: holding(g)[0] ?? [...g.order].sort((a, b) => g.scores[b] - g.scores[a])[0] });
export const isWon = (g) => holding(g).length < 2;
const goOn = (g, random) => (isWon(g) ? finish(g) : roll(g, random));

export function act(g, player, action, at, random = Math.random) {
  if (typeof action !== 'string' || at !== g.beat || !g.order.includes(player)) return g;
  const [, count, face] = /^say:(\d{1,2}):([2-6])$/.exec(action) ?? [];
  if (g.phase === 'saying' && g.turn === player) {
    if (action === 'liar' && g.said) return doubt(awake(g, player));
    const step = raises(g).find(([c, f]) => c === Number(count) && f === Number(face));
    return step ? say(awake(g, player), step) : g;
  }
  if (g.phase === 'backing' && g.picks[player] === null && (action === 'pick:true' || action === 'pick:lie')) {
    const next = { ...g, picks: { ...g.picks, [player]: action.slice(5) } };
    return allPicked(next) ? settle(next) : next;
  }
  if (g.phase === 'result' && action === 'next' && rolled(g).includes(player) && !g.ready.includes(player)) {
    const next = { ...g, ready: [...g.ready, player] };
    return allReady(next) ? goOn(next, random) : next;
  }
  return g;
}

/** Out of time. The lowest step up is said for them, or "Liar!" if there isn't one. */
export function skip(g, random = Math.random) {
  if (g.phase === 'saying') {
    const steps = raises(g), late = { ...awake(g, g.turn) };
    late.slow = [...late.slow, g.turn];
    return steps.length ? say(late, steps[g.said ? 0 : Math.floor(random() * steps.length)], true) : doubt(late, true);
  }
  if (g.phase === 'backing') return settle(g);
  return g.phase === 'result' ? goOn(g, random) : g;
}

export function remove(g, player, random = Math.random) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const not = (id) => id !== player;
  const next = {
    ...g, order: g.order.filter(not), hand: without(g.hand, player), dice: without(g.dice, player), scores: without(g.scores, player), picks: without(g.picks, player),
    back: g.back.filter(not), slow: g.slow.filter(not), ready: g.ready.filter(not), stray: [...g.stray, ...g.dice[player]],
  };
  // Whoever is next along, worked out while they still have a seat
  const following = g.order[(g.order.indexOf(player) + 1) % g.order.length];
  if (g.from === player) next.from = following;
  if (isWon(next)) return finish(next);
  if (g.phase === 'saying') return g.turn === player ? { ...next, beat: g.beat + 1, turn: along(next, following) } : next;
  if (g.turn === player) next.turn = along(next, following);
  if (g.phase === 'backing') return allPicked(next) ? settle(next) : next;
  const { loser, right, returned } = g.result;
  next.result = { ...g.result, loser: loser === player ? null : loser, right: right.filter(not), returned: returned.filter(not) };
  return allReady(next) ? goOn(next, random) : next;
}

export const waitingOn = () => []; // every step has a deadline

/** Until the dice are up, hides everyone else's and who they think is right. Someone who's out for good sees all the dice. */
export function visible(g, player) {
  if (g.phase !== 'saying' && g.phase !== 'backing') return g;
  const mask = (record, hidden) => Object.fromEntries(Object.entries(record).map(([id, value]) => [id, id === player || value === null || value.length === 0 ? value : hidden]));
  const { stray, ...shown } = g;
  const all = isGone(g, player);
  return { ...shown, ...(all && { stray }), dice: all ? g.dice : mask(g.dice, null), picks: mask(g.picks, 'in') };
}

export const deadline = (g) => (g.phase === 'over' ? null : {
  key: `${g.phase}${g.beat}`, then: skip,
  ms: g.phase === 'saying' ? (g.slow.includes(g.turn) ? SLOW_MS : TURN_MS) : g.phase === 'backing' ? PICK_MS : rolled(g).length * SHOW_MS + RESULT_MS,
});
