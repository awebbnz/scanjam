// Pigs Might Fly, draft rules. Three flying pigs each a round, all at the same board. Nearer the middle is worth more.
export const RINGS = [[0.55, 10], [1.25, 5], [2.1, 3], [3, 1]], THROWS = 3, THROW_MS = 20000;
export const ROUNDS = { short: 3, medium: 5, long: 8 };
export const FLIGHT = 0.55; // seconds in the air
/** How far to the side the board has moved, by round and time. It stands still for the first round. */
export const sway = (round, t) => (round % 3 === 0 ? 0 : Math.sin(t * (round % 3 === 1 ? 1.5 : 2.4)) * 1.1);
export const worth = (x, y) => RINGS.find(([far]) => Math.hypot(x, y) <= far)?.[1] ?? 0;
/** A flick, as the slope of the line drawn and its speed in screens a second, to where it lands on a still board. */
export const IDEAL = 2.4;
export const lands = (slope, speed) => ({ x: slope * 7.5, y: Math.max(-4.5, Math.min(4.5, Math.log2(Math.max(0.1, speed) / IDEAL) * 2.6)) });
