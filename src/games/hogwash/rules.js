// Hogwash rules. Pure functions only: no DOM, no network, so every rule is unit tested.
// The host runs these; other phones only see the resulting state.

// Per-pig landing odds, from the table of observed rolls on Wikipedia's "Pass the Pigs" page.
export const POSE_ODDS = [
  ['sidePlain', 0.35],
  ['sideSpot', 0.302],
  ['back', 0.224],
  ['feet', 0.088],
  ['nose', 0.03],
  ['cheek', 0.006],
];
export const PILE_CHANCE = 0.01; // our choice: no published figure found
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;

// Every type shares the rolling and scoring. `target` ends the game when banked; `turns` gives
// everyone that many turns instead; `climb` multiplies each roll by its place in the turn.
export const MODES = {
  classic: { name: 'Classic', target: 100 },
  half: { name: 'Swift Half', target: 50 },
  orders: { name: 'Last Orders', turns: 5 },
  wild: { name: 'Hog Wild', target: 200, climb: true },
};

export const POSES = {
  sidePlain: { name: 'Side', points: 0 },
  sideSpot: { name: 'Side', points: 0 },
  back: { name: 'Back Flop', points: 5 },
  feet: { name: 'On Its Feet', points: 5 },
  nose: { name: 'Nose Dive', points: 10 },
  cheek: { name: 'Cheeky Lean', points: 15 },
};

const isSide = (pose) => pose === 'sidePlain' || pose === 'sideSpot';

function pickPose(random) {
  const total = POSE_ODDS.reduce((sum, [, odds]) => sum + odds, 0);
  let r = random() * total;
  for (const [pose, odds] of POSE_ODDS) {
    if (r < odds) return pose;
    r -= odds;
  }
  return POSE_ODDS[0][0];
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

export function rollPigs(random) {
  const touching = random() < PILE_CHANCE;
  const pigs = [pickPose(random), pickPose(random)];
  return { pigs, touching, ...scoreRoll(...pigs, touching) };
}

export function createGame(playerIds, { mode = 'classic', first = 0 } = {}) {
  if (!Object.hasOwn(MODES, mode)) throw new Error(`No such game type: ${mode}`);
  if (playerIds.length < MIN_PLAYERS || playerIds.length > MAX_PLAYERS) {
    throw new Error(`Hogwash needs ${MIN_PLAYERS} to ${MAX_PLAYERS} players`);
  }
  const start = first % playerIds.length;
  return {
    mode,
    order: [...playerIds.slice(start), ...playerIds.slice(0, start)],
    scores: Object.fromEntries(playerIds.map((id) => [id, 0])),
    turn: 0,
    taken: Object.fromEntries(playerIds.map((id) => [id, 0])), // turns finished
    allowed: MODES[mode].turns ?? null, // turns each, if limited
    level: null, // who is still playing, once a tie needs extra turns
    streak: 0, // scoring rolls so far this turn
    phase: 'rolling', // 'rolling' | 'half' (one pig tossed) | 'lost' | 'over'
    pot: 0, // points this turn, not banked yet
    lost: 0, // points just lost, for the message
    last: null, // latest roll
    held: null, // the whole roll, while only its first pig has been tossed
    first: null, // that first pig's pose
    rollId: 0, // changes on every toss, so phones know when to animate
    winner: null,
  };
}

export const currentPlayer = (g) => g.order[g.turn];

const fresh = { phase: 'rolling', pot: 0, lost: 0, last: null, streak: 0, held: null, first: null };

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

/** Apply a finished roll to the current player's turn. */
function land(g, roll) {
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

/** What phones may see: not the second pig while it is still in hand. */
export const visible = ({ held, ...g }) => g;

/**
 * Apply one player's action. Anything out of turn or invalid returns the same state.
 * `at` is the rollId the player was looking at, so a double tap can't roll twice.
 */
export function act(g, playerId, action, at, random) {
  if (g.phase === 'over' || playerId !== currentPlayer(g) || at !== g.rollId) return g;

  if (action === 'roll' && g.phase === 'rolling') return land(g, rollPigs(random));

  // One pig at a time. Both are decided now, just as for 'roll'; the second toss only shows it.
  if (action === 'toss' && g.phase === 'rolling') {
    const held = rollPigs(random);
    return { ...g, phase: 'half', held, first: held.pigs[0], last: null, rollId: g.rollId + 1 };
  }
  if ((action === 'toss' || action === 'roll') && g.phase === 'half') return land(g, g.held);

  if (action === 'bank' && g.phase === 'rolling' && g.pot > 0) {
    const total = g.scores[playerId] + g.pot;
    const banked = { ...g, scores: { ...g.scores, [playerId]: total } };
    return total >= (MODES[g.mode].target ?? Infinity)
      ? { ...banked, pot: 0, phase: 'over', winner: playerId }
      : nextTurn(banked);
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
  const left = { ...g, order, scores, level };
  const last = order.length === 1 ? order[0] : level?.length === 1 ? level[0] : null;
  if (last) return { ...left, ...fresh, turn: 0, phase: 'over', winner: last };
  if (at === g.turn) return seatFrom(left, at);
  return { ...left, turn: at < g.turn ? g.turn - 1 : g.turn };
}
