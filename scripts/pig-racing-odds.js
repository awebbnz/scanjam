// Pig Racing's proposed numbers, and the odds behind its prizes. Used by the simulation and the mock-ups.
// When the game is built, this becomes part of src/games/pig-racing/rules.js.
export const TRACK = 20, TROUGH = 10; // steps to the finish, and to the halfway stop
export const STARTS = [0, 2, 3, 5]; // the head starts, shuffled between the pigs every race
export const AVERAGE = 6; // coins an average bet wins
export const COST = { double: 8, switch: 3 };
export const START_COINS = 10, LAST = 3; // the last race: every prize and price, times this
export const RACES = { short: 4, medium: 7, long: 10 };

// ---- the odds ----
// One pig at a time moves 1 to 3 steps, and every pig is as likely as any other. That's the same as each pig
// moving by itself at random moments, which makes the chances exact instead of a guess from trial races.
const TICK = 0.1, TICKS = 700;
const finished = new Map();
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
/** Each pig's chances of coming first and second, from where they all are now. */
export function chances(places) {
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
export const worth = ({ first, second }) => first + second / 2; // second pays half
/** What each pig pays for winning: always even, so half of it is whole. */
export const prizeFor = (c) => 2 * Math.round(AVERAGE / worth(c) / 2);
