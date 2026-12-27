// Lone Wolf, the sample game: everyone secretly picks 1 to 5, and the highest number that nobody
// else picked scores that many points. Small on purpose. Copy this folder to start a new game.
// It shows the parts the pigs don't: everyone playing at once, secrets, and rounds on a timer.
const NUMBERS = [1, 2, 3, 4, 5];
export const PICK_MS = 20_000;
const REVEAL_MS = 5_000;

export const settings = (mode, length) => ({ target: { short: 8, medium: 15, long: 25 }[length] });

const deal = (g) => ({ ...g, phase: 'picking', round: g.round + 1, picks: Object.fromEntries(g.order.map((id) => [id, null])), scored: null });

export const createGame = (ids, { mode, length }) => deal({
  mode, ...settings(mode, length), order: ids, scores: Object.fromEntries(ids.map((id) => [id, 0])), round: 0, winner: null,
});

const reveal = (g) => {
  const lone = NUMBERS.filter((n) => Object.values(g.picks).filter((pick) => pick === n).length === 1).at(-1);
  const id = g.order.find((player) => g.picks[player] === lone && lone);
  const scores = id ? { ...g.scores, [id]: g.scores[id] + lone } : g.scores;
  const won = id && scores[id] >= g.target;
  return { ...g, scores, scored: id ? { id, points: lone } : null, phase: won ? 'over' : 'reveal', winner: won ? id : null };
};

export function act(g, player, action, at) {
  const [verb, number] = String(action).split(':');
  if (g.phase !== 'picking' || at !== g.round || verb !== 'pick') return g;
  if (g.picks[player] !== null || !NUMBERS.includes(Number(number))) return g; // not playing, already picked, or junk
  const next = { ...g, picks: { ...g.picks, [player]: Number(number) } };
  return Object.values(next.picks).includes(null) ? next : reveal(next);
}

export const skip = (g) => ({ picking: reveal, reveal: deal })[g.phase]?.(g) ?? g;

export function remove(g, player) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const order = g.order.filter((id) => id !== player);
  const { [player]: gone, ...picks } = g.picks;
  const next = { ...g, order, picks };
  if (order.length === 1) return { ...next, phase: 'over', winner: order[0] };
  return g.phase === 'picking' && !Object.values(picks).includes(null) ? reveal(next) : next;
}

export const waitingOn = () => []; // the timer covers anyone who doesn't pick
export const visible = (g, player) => (g.phase !== 'picking' ? g : {
  ...g, picks: Object.fromEntries(Object.entries(g.picks).map(([id, pick]) => [id, id === player || pick === null ? pick : 'in'])),
});
export const deadline = (g) => (g.phase === 'over' ? null
  : { key: `${g.phase}${g.round}`, ms: g.phase === 'picking' ? PICK_MS : REVEAL_MS, then: skip });
