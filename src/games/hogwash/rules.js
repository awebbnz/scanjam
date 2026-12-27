// Pop Pub Pigs rules (first called Hogwash, hence the folder name). Pure functions only: no DOM, no network, so every rule is unit tested.
// The host runs these; other phones only see the resulting state.

import { DEFAULT_LENGTH } from '../../lengths.js';

// Per-pig landing odds. They started from the observed rolls on Wikipedia's "Pass the Pigs" page
// (0.35, 0.302, 0.224, 0.088, 0.03, 0.006), then moved off the sides and towards the rare poses,
// so Splits are 25% rarer and the big combinations turn up more.
export const POSE_ODDS = [
  ['sidePlain', 0.303],
  ['sideSpot', 0.2615],
  ['back', 0.235],
  ['feet', 0.12],
  ['nose', 0.058],
  ['cheek', 0.0225],
];
export const PILE_CHANCE = 0.01; // our choice: no published figure found

// Rubber banding, for the top half, the bottom half and the bottom quarter of the table: how much
// likelier the strong poses are, and how much likelier a side is. Back and feet make up the
// difference, so it mostly swaps small scores for big ones. Never shown in play.
export const HELP = [
  { strong: 1, sides: 1 },
  { strong: 2, sides: 0.98 },
  { strong: 3, sides: 0.96 },
];
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;

// Every type shares the rolling and scoring. `times` scales the length's target; `turns` gives
// everyone that many turns instead of a target; `climb` multiplies each roll by its place in the
// turn; `bets` lets the others bet on the second pig of each turn's first roll; `start` is
// everyone's first score, as a share of the target.
// The score to reach. Smaller with more players, because each waits longer between turns.
const TARGETS = [
  { upTo: 4, short: 50, medium: 100, long: 150 },
  { upTo: 6, short: 30, medium: 60, long: 90 },
  { upTo: 8, short: 20, medium: 40, long: 60 },
];
export const targetFor = (length, players) => (TARGETS.find((row) => players <= row.upTo) ?? TARGETS.at(-1))[length];

export const MODES = {
  classic: { name: 'Classic' },
  orders: { name: 'Last Orders', turns: { short: 3, medium: 5, long: 7 } },
  wild: { name: 'Hog Wild', times: 2, climb: true },
  scratchings: { name: 'Pork Scratchings', start: 0.2, bets: true },
};

/** What a type comes to at this length, with this many players. */
export function settings(mode, length, players) {
  const { times = 1, turns, start = 0 } = MODES[mode];
  if (turns) return { target: null, turns: turns[length], start: 0 };
  const target = targetFor(length, players) * times;
  return { target, turns: null, start: Math.round(target * start) };
}

export const STAKES = { half: 2, pint: 4 };
export const BET_MS = 15_000; // then the roller stops waiting

// `pays` is the winnings per point staked, set close to fair for the odds above. A Pig Pile beats
// every bet. winnings() rounds to whole points.
export const BETS = {
  side: { name: 'Any side', pays: 1, wins: (first, second) => isSide(second) },
  split: { name: 'Split', pays: 2.5, wins: (first, second) => isSide(second) && second !== first },
  same: { name: 'Same Side', pays: 2.5, wins: (first, second) => second === first },
  back: { name: 'Back Flop', pays: 3.5, wins: (first, second) => second === 'back' },
  better: { name: 'Feet or better', pays: 4, wins: (first, second) => ['feet', 'nose', 'cheek'].includes(second) },
};
export const winnings = (on, stake) => Math.round(stake * BETS[on].pays);
export const betsOn = (first) => (isSide(first) ? ['split', 'same', 'back', 'better'] : ['side', 'back', 'better']);

export const POSES = {
  sidePlain: { name: 'Side', points: 0 },
  sideSpot: { name: 'Side', points: 0 },
  back: { name: 'Back Flop', points: 5 },
  feet: { name: 'On Its Feet', points: 5 },
  nose: { name: 'Nose Dive', points: 10 },
  cheek: { name: 'Cheeky Lean', points: 15 },
};

const isSide = (pose) => pose === 'sidePlain' || pose === 'sideSpot';

/** 0, 1 or 2: how far down the table someone is, by banked points. Ties count as the higher place,
 * so nobody is helped while everyone is level. */
export function helpLevel(g, playerId) {
  const n = g.order.length;
  const ahead = g.order.filter((id) => g.scores[id] > g.scores[playerId]).length;
  if (ahead >= n - Math.floor(n / 4)) return 2;
  return ahead >= n - Math.floor(n / 2) ? 1 : 0;
}

const isStrong = (pose) => POSES[pose].points >= 10;

/** The landing odds for one pig, with help applied. They always add up to 1. */
export function poseOdds(help = HELP[0]) {
  const factor = (pose) => (isSide(pose) ? help.sides : isStrong(pose) ? help.strong : null);
  const sum = (list) => list.reduce((total, odds) => total + odds, 0);
  const set = sum(POSE_ODDS.map(([pose, odds]) => odds * (factor(pose) ?? 0)));
  const rest = sum(POSE_ODDS.filter(([pose]) => factor(pose) === null).map(([, odds]) => odds));
  return POSE_ODDS.map(([pose, odds]) => [pose, odds * (factor(pose) ?? (1 - set) / rest)]);
}

function pickPose(random, odds) {
  let r = random();
  for (const [pose, chance] of odds) {
    if (r < chance) return pose;
    r -= chance;
  }
  return odds[0][0];
}

/** Score two poses. kind: 'score' | 'split' | 'pile' */
export function scoreRoll(a, b, touching = false) {
  if (touching) return { kind: 'pile', points: 0, name: 'Pig Pile' };
  if (isSide(a) && isSide(b)) {
    return a === b
      ? { kind: 'score', points: 1, name: 'Same Side' }
      : { kind: 'split', points: 0, name: 'Split' };
  }
  const [pa, pb] = [POSES[a], POSES[b]];
  if (a === b) return { kind: 'score', points: pa.points * 4, name: `Double ${pa.name}` };
  const names = [pa, pb].filter((p) => p.points).map((p) => p.name);
  return { kind: 'score', points: pa.points + pb.points, name: names.join(' + ') };
}

/** Every way two pigs can land, for the rules page. Either pig can be the one in either pose. */
export function combinations() {
  const poses = ['back', 'feet', 'nose', 'cheek'];
  const pair = (a, b, touching = false) => ({ pigs: [a, b], touching, ...scoreRoll(a, b, touching) });
  return {
    matching: [pair('sideSpot', 'sideSpot'), pair('sidePlain', 'sidePlain'), ...poses.map((pose) => pair(pose, pose))],
    oneSide: poses.map((pose) => pair('sideSpot', pose)),
    mixed: poses.flatMap((a, i) => poses.slice(i + 1).map((b) => pair(a, b))),
    bad: [pair('sideSpot', 'sidePlain'), pair('sideSpot', 'back', true)],
  };
}

export function rollPigs(random, help) {
  const odds = poseOdds(help);
  const touching = random() < PILE_CHANCE;
  const pigs = [pickPose(random, odds), pickPose(random, odds)];
  return { pigs, touching, ...scoreRoll(...pigs, touching) };
}

export function createGame(playerIds, { mode = 'classic', length = DEFAULT_LENGTH, first = 0 } = {}) {
  if (!Object.hasOwn(MODES, mode)) throw new Error(`No such game type: ${mode}`);
  if (playerIds.length < MIN_PLAYERS || playerIds.length > MAX_PLAYERS) {
    throw new Error(`Pop Pub Pigs needs ${MIN_PLAYERS} to ${MAX_PLAYERS} players`);
  }
  const seat = first % playerIds.length;
  const { target, turns, start } = settings(mode, length, playerIds.length);
  return {
    mode,
    target, // banking this many starts the last round...
    turns, // ...or everyone gets this many turns
    start, // everyone's first score
    order: [...playerIds.slice(seat), ...playerIds.slice(0, seat)],
    scores: Object.fromEntries(playerIds.map((id) => [id, start])),
    turn: 0,
    taken: Object.fromEntries(playerIds.map((id) => [id, 0])), // turns finished
    allowed: turns, // turns each, once that is known: from the last round on, or from the start
    level: null, // who is still playing, once a tie needs extra turns
    streak: 0, // scoring rolls so far this turn
    phase: 'rolling', // 'rolling' | 'betting' (one pig tossed, bets open) | 'half' (one pig tossed) | 'lost' | 'over'
    pot: 0, // points this turn, not banked yet
    lost: 0, // points just lost, for the message
    last: null, // latest roll
    held: null, // the whole roll, while only its first pig has been tossed
    first: null, // that first pig's pose
    bets: null, // on the second pig: { id: null (deciding) | { on: null (no bet) | bet, stake, free } }
    results: null, // how the bets on the latest roll went: [{ id, on, stake, change, free }]
    rollId: 0, // changes on every toss, so phones know when to animate
    winner: null,
  };
}

export const currentPlayer = (g) => g.order[g.turn];

const fresh = { phase: 'rolling', pot: 0, lost: 0, last: null, streak: 0, held: null, first: null, bets: null, results: null };

/** Start the turn at seat `from`, or the next seat with a turn left. Ends the game if none has. */
function seatFrom(g, from) {
  const n = g.order.length;
  if (g.allowed === null) return { ...g, ...fresh, turn: from % n };
  const playing = g.level ?? g.order;
  for (let i = 0; i < n; i++) {
    const turn = (from + i) % n;
    const id = g.order[turn];
    if (playing.includes(id) && g.taken[id] < g.allowed) return { ...g, ...fresh, turn };
  }
  const best = Math.max(...playing.map((id) => g.scores[id]));
  const leaders = playing.filter((id) => g.scores[id] === best);
  if (leaders.length === 1) return { ...g, ...fresh, phase: 'over', winner: leaders[0] };
  return seatFrom({ ...g, level: leaders, allowed: g.allowed + 1 }, 0);
}

const nextTurn = (g) => {
  const id = currentPlayer(g);
  return seatFrom({ ...g, taken: { ...g.taken, [id]: g.taken[id] + 1 } }, g.turn + 1);
};

/** Pay out the bets on a finished roll. */
function settleBets(g, roll) {
  if (!g.bets) return { ...g, results: null };
  const [first, second] = roll.pigs;
  const scores = { ...g.scores };
  const results = Object.entries(g.bets).filter(([, bet]) => bet?.on).map(([id, { on, stake, free }]) => {
    const won = roll.kind !== 'pile' && BETS[on].wins(first, second);
    const change = won ? winnings(on, stake) : free ? 0 : -stake;
    scores[id] += change;
    return { id, on, stake, change, free };
  });
  return { ...g, scores, bets: null, results };
}

/** Apply a finished roll to the current player's turn. */
function land(before, roll) {
  const g = settleBets(before, roll);
  const id = currentPlayer(g);
  const next = { ...g, phase: 'rolling', held: null, first: null, last: roll, rollId: g.rollId + 1 };
  if (roll.kind === 'score') {
    const times = MODES[g.mode].climb ? g.streak + 1 : 1;
    const points = roll.points * times;
    return { ...next, last: { ...roll, points, times }, streak: g.streak + 1, pot: g.pot + points };
  }
  if (roll.kind === 'split') return { ...next, phase: 'lost', lost: g.pot, pot: 0 };
  return { ...next, phase: 'lost', lost: g.pot + g.scores[id], pot: 0, scores: { ...g.scores, [id]: 0 } };
}

/** What one player's phone may see: not the second pig while it is still in hand, and of other
 * people's bets, only that they have decided. */
export function visible({ held, ...g }, playerId) {
  if (!g.bets) return g;
  const bets = Object.entries(g.bets).map(([id, bet]) => [id, bet && id !== playerId ? 'in' : bet]);
  return { ...g, bets: Object.fromEntries(bets) };
}

export const closeBets = (g) => (g.phase === 'betting' ? { ...g, phase: 'half' } : g);
const closeIfAllIn = (g) => (g.bets && Object.values(g.bets).every(Boolean) ? closeBets(g) : g);

/** Something the host must do by itself after `ms`. `key` changes when the wait starts afresh. */
export const deadline = (g) => (g.phase === 'betting' ? { key: g.rollId, ms: BET_MS, then: closeBets } : null);

/** Someone who can't cover a half bets one for nothing, so nobody is left with nothing to do. */
export const onTheHouse = (g, playerId) => g.scores[playerId] < STAKES.half;

/** `action` is 'bet:none' or, say, 'bet:split:pint'. A bet can't be changed. */
function placeBet(g, playerId, action) {
  if (g.phase !== 'betting' || !Object.hasOwn(g.bets, playerId) || g.bets[playerId]) return g;
  const [, on, size] = action.split(':');
  if (on === 'none') return closeIfAllIn({ ...g, bets: { ...g.bets, [playerId]: { on: null } } });
  if (!betsOn(g.first).includes(on) || !Object.hasOwn(STAKES, size)) return g;
  const stake = STAKES[size];
  const free = onTheHouse(g, playerId) && size === 'half';
  if (g.scores[playerId] < stake && !free) return g;
  return closeIfAllIn({ ...g, bets: { ...g.bets, [playerId]: { on, stake, free } } });
}

/**
 * Apply one player's action. Anything out of turn or invalid returns the same state.
 * `at` is the rollId the player was looking at, so a double tap can't roll twice.
 */
export function act(g, playerId, action, at, random) {
  if (g.phase === 'over' || typeof action !== 'string' || at !== g.rollId) return g;
  if (action.startsWith('bet:')) return placeBet(g, playerId, action);
  if (playerId !== currentPlayer(g)) return g;

  const { bets } = MODES[g.mode];
  // A roll that people bet on always has the normal odds, so the payouts stay fair.
  const roll = () => rollPigs(random, HELP[bets && g.streak === 0 ? 0 : helpLevel(g, playerId)]);
  if (action === 'roll' && g.phase === 'rolling' && !bets) return land(g, roll());

  // One pig at a time. Both are decided now, just as for 'roll'; the second toss only shows it.
  if ((action === 'toss' || action === 'roll') && g.phase === 'rolling') {
    const held = roll();
    const half = { ...g, phase: 'half', held, first: held.pigs[0], last: null, results: null, rollId: g.rollId + 1 };
    if (!bets || g.streak > 0) return half;
    const others = g.order.filter((id) => id !== playerId);
    return { ...half, phase: 'betting', bets: Object.fromEntries(others.map((id) => [id, null])) };
  }
  if ((action === 'toss' || action === 'roll') && g.phase === 'half') return land(g, g.held);

  if (action === 'bank' && g.phase === 'rolling' && g.pot > 0) {
    const total = g.scores[playerId] + g.pot;
    const banked = { ...g, scores: { ...g.scores, [playerId]: total } };
    // Reaching the target starts the last round: everyone else gets as many turns as this player.
    const last = g.allowed === null && total >= g.target;
    return nextTurn(last ? { ...banked, allowed: g.taken[playerId] + 1 } : banked);
  }

  if (action === 'pass' && g.phase === 'lost') return nextTurn(g);
  return g;
}

/** Move on without the current player. Their unbanked points are lost. A half-finished toss still
 * counts first, so skipping can't be used to dodge a Pig Pile. */
export const skipTurn = (g) => (g.phase === 'over' ? g : nextTurn(g.held ? land(g, g.held) : g));

/** Take someone out mid-game. The last player left wins. */
export function removePlayer(g, playerId) {
  const at = g.order.indexOf(playerId);
  if (at < 0 || g.phase === 'over') return g;
  const order = g.order.filter((id) => id !== playerId);
  const { [playerId]: _, ...scores } = g.scores;
  const level = g.level?.filter((id) => id !== playerId) ?? null;
  const { [playerId]: gone, ...bets } = g.bets ?? {};
  const left = { ...g, order, scores, level, bets: g.bets && bets };
  const last = order.length === 1 ? order[0] : level?.length === 1 ? level[0] : null;
  if (last) return { ...left, ...fresh, turn: 0, phase: 'over', winner: last };
  if (at === g.turn) return seatFrom(left, at);
  return closeIfAllIn({ ...left, turn: at < g.turn ? g.turn - 1 : g.turn });
}

/** Who the game can't go on without. Bets close by themselves, so only the roller counts. */
export const waitingOn = (g) => (g.phase === 'over' ? [] : [currentPlayer(g)]);
