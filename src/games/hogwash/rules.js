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

export function createGame(playerIds, { target = 100, first = 0 } = {}) {
  if (playerIds.length < MIN_PLAYERS || playerIds.length > MAX_PLAYERS) {
    throw new Error(`Hogwash needs ${MIN_PLAYERS} to ${MAX_PLAYERS} players`);
  }
  return {
    target,
    order: [...playerIds],
    scores: Object.fromEntries(playerIds.map((id) => [id, 0])),
    turn: first % playerIds.length,
    phase: 'rolling', // 'rolling' | 'lost' | 'over'
    pot: 0, // points this turn, not banked yet
    lost: 0, // points just lost, for the message
    last: null, // latest roll
    rollId: 0, // changes on every roll, so phones know when to animate
    winner: null,
  };
}

export const currentPlayer = (g) => g.order[g.turn];

const nextTurn = (g) => ({
  ...g, turn: (g.turn + 1) % g.order.length, phase: 'rolling', pot: 0, lost: 0, last: null,
});

/**
 * Apply one player's action. Anything out of turn or invalid returns the same state.
 * `at` is the rollId the player was looking at, so a double tap can't roll twice.
 */
export function act(g, playerId, action, at, random) {
  if (g.phase === 'over' || playerId !== currentPlayer(g) || at !== g.rollId) return g;

  if (action === 'roll' && g.phase === 'rolling') {
    const last = rollPigs(random);
    const next = { ...g, last, rollId: g.rollId + 1 };
    if (last.kind === 'score') return { ...next, pot: g.pot + last.points };
    if (last.kind === 'split') return { ...next, phase: 'lost', lost: g.pot, pot: 0 };
    return {
      ...next, phase: 'lost', lost: g.pot + g.scores[playerId], pot: 0,
      scores: { ...g.scores, [playerId]: 0 },
    };
  }

  if (action === 'bank' && g.phase === 'rolling' && g.pot > 0) {
    const total = g.scores[playerId] + g.pot;
    const banked = { ...g, scores: { ...g.scores, [playerId]: total } };
    return total >= g.target
      ? { ...banked, pot: 0, phase: 'over', winner: playerId }
      : nextTurn(banked);
  }

  if (action === 'pass' && g.phase === 'lost') return nextTurn(g);
  return g;
}

/** Move on without the current player. Their unbanked points are lost. */
export const skipTurn = (g) => (g.phase === 'over' ? g : nextTurn(g));

/** Take someone out mid-game. The last player left wins. */
export function removePlayer(g, playerId) {
  const at = g.order.indexOf(playerId);
  if (at < 0 || g.phase === 'over') return g;
  const order = g.order.filter((id) => id !== playerId);
  const scores = { ...g.scores };
  delete scores[playerId];
  if (order.length === 1) return { ...g, order, scores, turn: 0, pot: 0, phase: 'over', winner: order[0] };
  if (at === g.turn) {
    return { ...g, order, scores, turn: at % order.length, phase: 'rolling', pot: 0, lost: 0, last: null };
  }
  return { ...g, order, scores, turn: at < g.turn ? g.turn - 1 : g.turn };
}
