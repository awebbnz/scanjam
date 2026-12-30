// Hog in One, draft rules. Everyone plays the same hole at the same time and passes through each other. Fewer hits is more points.
import { slide } from './slide.js';

export const PIG = 0.62, FASTEST = 17, SLOW = 6, CUP = 0.95, MOST = 7, HOLE_MS = 45000;
export const HOLES = { short: 3, medium: 6, long: 9 };
/** Points for getting in, by how many hits it took. High scores win, as in every other game here. */
export const points = (hits) => [0, 10, 7, 5, 4, 3, 2, 1][hits] ?? 0;
const loop = (...at) => at.map((p, i) => [...p, ...at[(i + 1) % at.length]]);
const box = (x, z, w, d) => loop([x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]);
/** Each hole: its outline, blocks [x, z, width, depth], bouncy posts, mud, where you start and the cup. */
export const COURSE = [
  { name: 'The Trough', outline: [[-3.6, 9], [-3.6, -9], [3.6, -9], [3.6, 9]], blocks: [[0, 0.5, 3, 1]], posts: [], mud: [[-2, -4.5, 1.2]], tee: [0, 7.2], cup: [0, -7] },
  { name: 'Round the Barn', outline: [[-4.5, 9], [-4.5, -9], [4.5, -9], [4.5, -3.4], [-0.6, -3.4], [-0.6, 9]], blocks: [], posts: [[-2.5, -1, 0.7]], mud: [[0.6, -4.7, 1.1]], tee: [-2.5, 7.3], cup: [3, -6.4] },
  { name: 'Pinball Pen', outline: [[-4.2, 9], [-4.2, -9], [4.2, -9], [4.2, 9]], blocks: [], posts: [[-2, 2.4, 0.8], [2, 2.4, 0.8], [0, -1.2, 0.8], [-2.4, -4.4, 0.7], [2.4, -4.4, 0.7]], mud: [], tee: [0, 7.2], cup: [0, -6.6] },
];
const built = new Map();
export const wallsOf = (hole) => { if (!built.has(hole)) built.set(hole, [...loop(...hole.outline), ...hole.blocks.flatMap((b) => box(...b))]); return built.get(hole); };
export function hit(hole, spot, [a, p], step) {
  const v = p * FASTEST, shot = slide([{ ...spot, vx: Math.cos(a) * v, vz: Math.sin(a) * v }], { r: PIG, slow: SLOW, walls: wallsOf(hole), posts: hole.posts, mud: hole.mud, cup: [...hole.cup, CUP], cupSpeed: 10.5, step });
  return { path: shot.paths[0], bumps: shot.bumps, time: shot.time, end: shot.ends[0] };
}
/** How far it is to the cup from anywhere, going round the walls. Only the pretend people need it. */
const maps = new Map();
export function toGo(hole, { x, z }) {
  const S = 0.5, key = (i, j) => i * 100 + j;
  if (!maps.has(hole)) {
    const walls = wallsOf(hole), far = new Map(), clear = (a, b) => !walls.some(([x1, z1, x2, z2]) => { const c = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return c(x1, z1, x2, z2, ...a) * c(x1, z1, x2, z2, ...b) < 0 && c(...a, ...b, x1, z1) * c(...a, ...b, x2, z2) < 0; });
    const at = (i, j) => [i * S - 10.01, j * S - 10.01], start = [Math.round((hole.cup[0] + 10) / S), Math.round((hole.cup[1] + 10) / S)];
    const queue = [[...start, 0]]; far.set(key(...start), 0);
    while (queue.length) { const [i, j, d] = queue.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = key(i + di, j + dj), e = d + Math.hypot(di, dj) * S; if (i + di < 0 || j + dj < 0 || i + di > 40 || j + dj > 40 || (far.get(k) ?? 1e9) <= e || !clear(at(i, j), at(i + di, j + dj))) continue; far.set(k, e); queue.push([i + di, j + dj, e]); } }
    maps.set(hole, far);
  }
  return maps.get(hole).get(key(Math.round((x + 10) / S), Math.round((z + 10) / S))) ?? 40;
}
export function pretend(hole, spot, wobble, random = Math.random, tries = 50) {
  let best = null, least = 1e9;
  for (let k = 0; k < tries; k++) {
    const shot = [random() * 2 * Math.PI, 0.2 + random() * 0.8], { end } = hit(hole, spot, shot, 1 / 90), far = end.sunk ? -1 : toGo(hole, end);
    if (far < least) { least = far; best = shot; }
  }
  const bell = () => (random() + random() + random() - 1.5) * 1.15;
  return [best[0] + bell() * wobble, Math.max(0.08, Math.min(1, best[1] * (1 + bell() * wobble)))];
}
