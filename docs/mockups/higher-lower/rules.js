// Draft rules for Higher / Lower, shared by the playable mock-up and the simulation. Not a real game yet.
export const SIZES = [['hundred', 100], ['thousand', 1e3], ['million', 1e6], ['billion', 1e9]];
export const MOST_TILES = 4;
export const BUILD_MS = 30_000;
export const voteMs = (step) => Math.max(4, 10 - step) * 1000; // step 0 is the first item after the question
export const CLOSEST = [10, 6, 3]; // points for first, second and third
export const HOT = 5; // from this many in a row, a right vote is worth 2

/** The tiles in the middle, as { tile: how many }. Numbers are drawn at random, so some are missing. Every size word
 * has enough for half the group, whatever the answer is, so the tiles never hint at it. */
export function deal(players, random = Math.random, perPlayer = 2, share = 0.5) {
  const pool = Object.fromEntries([...'0123456789'].map((d) => [d, 0]));
  for (let i = 0; i < players * perPlayer; i++) pool[Math.floor(random() * 10)]++;
  for (const [word] of SIZES) pool[word] = Math.max(1, Math.ceil(players * share));
  return pool;
}
const size = (tile) => SIZES.find(([word]) => word === tile)?.[1];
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
/** The run goes on unless more than half of the group got it wrong. Not voting is wrong. */
export const goesOn = (right, players) => (players - right) * 2 <= players;
