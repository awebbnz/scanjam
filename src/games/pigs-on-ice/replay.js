// What the pigs look like at any moment of a slide, worked out from the host's knots. The 3D and the flat picture both draw this.
import { along, knotAt } from './slide.js';

export const facing = (x, z) => Math.atan2(x, z);
/** Pigs wait looking at the middle, unless they're on it. */
export const inward = ({ x, z }) => (Math.hypot(x, z) < 0.6 ? 0 : facing(-x, -z));
const settle = (since) => 1 - Math.exp(-2.2 * since); // a knocked pig spins, less and less
const FALL = 0.7;

/** One pig, t seconds in: where it is, which way it faces, and how it's taking it. Gone once it's under the water. */
export function pose(shot, id, i, t) {
  const path = shot.paths[id], { off } = shot.ends[id], fell = off && t > off ? t - off : 0, p = along(knotAt(path, t), off ? Math.min(t, off) : t);
  const knocks = path.slice(1).filter((k) => k[0] <= t), way = i % 2 ? 1 : -1, last = knocks.at(-1);
  let turn = Math.hypot(path[0][3], path[0][4]) > 0.3 ? facing(path[0][3], path[0][4]) : inward({ x: path[0][1], z: path[0][2] });
  knocks.forEach((k, n) => { turn += way * Math.hypot(k[3], k[4]) * 0.5 * settle((knocks[n + 1]?.[0] ?? (off ? Math.min(t, off) : t)) - k[0]); });
  const since = last ? t - last[0] : Infinity, resting = Math.hypot(p.vx, p.vz) < 0.1 && since > 0.5;
  return {
    id, x: p.x + p.vx * fell * 0.6, z: p.z + p.vz * fell * 0.6, y: -5.5 * fell * fell - fell * 0.5, turn, tilt: fell * 4,
    squash: Math.max(0, 1 - since * 5) * 0.28, ouch: Boolean(fell || (last && !resting)), afloat: !fell, gone: fell > FALL,
  };
}
