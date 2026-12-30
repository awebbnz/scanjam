// Pigs on Ice, draft rules. Everyone flings at once, everything bumps, and you score for where you stop.
import { slide } from './slide.js';

export const RINK = 7.4, PIG = 0.95, HOME = 6.4, FASTEST = 14.5, SLOW = 7, LIVELY = 1.15; // a little more bounce than real life, so bumps matter
export const RINGS = [[1.5, 5], [3.2, 3], [5, 1]]; // how far from the middle, and the points
export const GOES = { short: 6, medium: 10, long: 15 };
export const FLING_MS = 12000;
export const worth = ({ x, z, off }) => (off ? 0 : RINGS.find(([far]) => Math.hypot(x, z) <= far)?.[1] ?? 0);
export const home = (i, n) => { const a = Math.PI / 2 + (i / n) * 2 * Math.PI; return { x: Math.cos(a) * HOME, z: Math.sin(a) * HOME }; };
/** One go: spots is where everyone is, flings is [direction, power 0 to 1] each, or null to stay put. */
export function go(spots, flings, step) {
  const shot = slide(spots.map((s, i) => { const [a, p] = flings[i] ?? [0, 0], v = p * FASTEST; return { ...s, vx: Math.cos(a) * v, vz: Math.sin(a) * v }; }), { r: PIG, slow: SLOW, lively: LIVELY, edge: RINK, step });
  return { ...shot, points: shot.ends.map(worth) };
}
/** Whoever fell in climbs out at their own place on the edge, or the nearest free spot to it. */
export function climbOut(ends) {
  const n = ends.length, next = ends.map((e) => (e.off ? null : { x: e.x, z: e.z }));
  ends.forEach((e, i) => {
    if (!e.off) return;
    const h = home(i, n), a0 = Math.atan2(h.z, h.x);
    for (let k = 0; k < 60; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.1, at = { x: Math.cos(a) * HOME, z: Math.sin(a) * HOME };
      if (next.every((o) => !o || Math.hypot(o.x - at.x, o.z - at.z) > 2 * PIG + 0.05)) { next[i] = at; return; }
    }
    next[i] = h;
  });
  return next;
}
/** A pretend person. `wobble` is how far off their aim is: 0.05 is sharp, 0.25 is wild. */
export function pretend(spots, i, wobble, random = Math.random) {
  const me = spots[i], far = Math.hypot(me.x, me.z), near = spots.map((s, j) => [j, Math.hypot(s.x, s.z)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1])[0];
  if (far < RINGS[0][0] && random() < 0.6) return null;
  const bash = near && near[1] < 3 && random() < 0.6, aim = bash ? spots[near[0]] : { x: 0, z: 0 };
  const dx = aim.x - me.x, dz = aim.z - me.z, reach = Math.hypot(dx, dz) + (bash ? 1 + random() * 6 : 0);
  const bell = () => (random() + random() + random() - 1.5) * 1.15;
  return [Math.atan2(dz, dx) + bell() * wobble * 1.2, Math.max(0.1, Math.min(1, (Math.sqrt(2 * SLOW * reach) / FASTEST) * (1 + bell() * wobble)))];
}
/** A pretend person who thinks ahead: tries some flings, guessing that the rest head for the middle. For the simulation only. */
export function thinker(spots, i, wobble, random = Math.random) {
  const rest = spots.map((s, j) => { const d = Math.hypot(s.x, s.z); return j === i || d < RINGS[0][0] ? null : [Math.atan2(-s.z, -s.x), Math.sqrt(2 * SLOW * d) / FASTEST]; });
  let best = null, most = -1;
  for (let k = 0; k < 14; k++) {
    const mine = k ? [Math.atan2(-spots[i].z, -spots[i].x) + (random() - 0.5) * 2, 0.15 + random() * 0.85] : null, r = go(spots, rest.map((f, j) => (j === i ? mine : f)), 1 / 60);
    const gain = r.points[i] - r.points.reduce((s, n) => s + n, 0) / (2 * spots.length);
    if (gain > most) { most = gain; best = mine; }
  }
  return best && [best[0] + (random() - 0.5) * wobble, Math.min(1, best[1] * (1 + (random() - 0.5) * wobble))];
}
