// Pigs on Ice. Everyone aims in secret, then every pig goes at once, and you score for the ring you stop in.
import { slide } from './slide.js';

export const RINK = 7.4, PIG = 0.95, HOME = 6.4; // the ice, a pig, and how far out pigs start
export const FASTEST = 14.5, LIVELY = 1.15; // a little more bounce than real life, so bumps matter
export const RINGS = [[1.5, 5], [3.2, 3], [5, 1]]; // how far from the middle, and the points
export const GOES = { short: 6, medium: 10, long: 15 };
export const AIM_MS = 12_000, GRACE_MS = 500; // grace is for a fling still on its way
export const LAND_MS = 750, POINTS_MS = 2600; // after the last pig stops, then to read the points
const TRIES = 3; // tie-breaks before it's luck
export const TURN = 3600, FULL = 1000; // a fling is sent as tenths of a degree, and thousandths of full power

export const settings = (mode, length) => ({ goes: GOES[length] });
export const worth = ({ x, z, off }) => (off ? 0 : RINGS.find(([far]) => Math.hypot(x, z) <= far)?.[1] ?? 0);
/** Which way someone's place on the edge is. It stays theirs all game, whoever leaves. */
export const seat = (g, id) => Math.PI / 2 + (g.seats.indexOf(id) / g.seats.length) * 2 * Math.PI;
const onEdge = (a) => ({ x: Math.cos(a) * HOME, z: Math.sin(a) * HOME });
export const playing = (g) => g.level ?? g.order;
export const isLast = (g) => g.go === g.goes;
const pick = (ids, value) => Object.fromEntries(ids.map((id) => [id, value(id)]));

const aim = (g, spots, more = {}) => {
  const next = { ...g, phase: 'aim', beat: g.beat + 1, shot: null, gained: null, ...more };
  return { ...next, spots, flings: pick(playing(next), () => null) };
};

export function createGame(ids, { mode, length }) {
  const g = { mode, ...settings(mode, length), order: ids, seats: ids, scores: pick(ids, () => 0), go: 1, beat: 0, level: null, tries: 0, winner: null };
  return aim(g, pick(ids, (id) => onEdge(seat(g, id))));
}

/** Whoever fell in climbs out at their own place on the edge, or the nearest free spot to it. */
export function climbOut(g) {
  const spots = {};
  for (const id of playing(g)) if (!g.shot.ends[id].off) spots[id] = { x: g.shot.ends[id].x, z: g.shot.ends[id].z };
  for (const id of playing(g)) {
    if (spots[id]) continue;
    const free = (at) => Object.values(spots).every((o) => Math.hypot(o.x - at.x, o.z - at.z) > 2 * PIG + 0.05);
    const tries = Array.from({ length: 63 }, (_, k) => onEdge(seat(g, id) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.1));
    spots[id] = tries.find(free) ?? tries[0];
  }
  return spots;
}

/** What a go does, in full: from where everyone is and how they flung. Also used by the simulation. */
export const run = (spots, flings, step) => slide(spots.map((s, i) => { const [a, p] = flings[i] ?? [0, 0], v = p * FASTEST; return { x: s.x, z: s.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v }; }), { r: PIG, lively: LIVELY, edge: RINK, step });

const short = (n) => Math.round(n * 1000) / 1000 + 0; // fewer digits to send, and never -0
/** Only the hard bumps get a word, and not two at once. */
const loud = (bumps) => bumps.filter((b) => b[3] > 5).reduce((list, b) => (list.length < 5 && (!list.length || b[0] - list.at(-1)[0] > 0.22) ? [...list, b] : list), []);

function letGo(g) {
  const ids = playing(g), done = run(ids.map((id) => g.spots[id]), ids.map((id) => (Array.isArray(g.flings[id]) ? [(g.flings[id][0] / TURN) * 2 * Math.PI, g.flings[id][1] / FULL] : null)));
  const of = (list, change) => Object.fromEntries(ids.map((id, i) => [id, change(list[i])]));
  const shot = {
    time: short(done.time), bumps: loud(done.bumps).map((b) => b.map(short)), paths: of(done.paths, (path) => path.map((knot) => knot.map(short))),
    ends: of(done.ends, (e) => ({ x: short(e.x), z: short(e.z), off: short(e.off) })),
  };
  const gained = g.level ? null : pick(ids, (id) => worth(shot.ends[id]) * (isLast(g) ? 2 : 1));
  return { ...g, phase: 'slide', beat: g.beat + 1, shot, gained, scores: gained ? pick(g.order, (id) => g.scores[id] + gained[id]) : g.scores };
}

const over = (g, winner) => ({ ...g, phase: 'over', winner, shot: null, flings: {} });
const top = (g) => { const most = Math.max(...g.order.map((id) => g.scores[id])); return g.order.filter((id) => g.scores[id] === most); };
/** In a tie-break, whoever stopped closest to the middle. More than one if it settled nothing. */
export function closest(g) {
  const far = (id) => { const e = g.shot.ends[id]; return e.off ? Infinity : Math.hypot(e.x, e.z); }, least = Math.min(...g.level.map(far));
  return g.level.filter((id) => far(id) === least || far(id) - least < 0.01);
}

function moveOn(g, random) {
  if (!g.level && !isLast(g)) return aim(g, climbOut(g), { go: g.go + 1 });
  const best = g.level ? closest(g) : top(g);
  if (best.length === 1) return over(g, best[0]);
  if (g.tries === TRIES) return over(g, best[Math.floor(random() * best.length)]);
  return aim(g, pick(best, (id) => onEdge(seat(g, id))), { level: best, tries: g.tries + 1 });
}

const allIn = (g) => Object.values(g.flings).every((f) => f !== null);

export function act(g, player, action, at) {
  if (g.phase !== 'aim' || at !== g.beat || typeof action !== 'string' || !Object.hasOwn(g.flings, player) || g.flings[player] !== null) return g;
  let fling = 'stay';
  if (action !== 'stay') {
    const [, way, power] = action.match(/^fling:(\d{1,4}):(\d{1,4})$/) ?? [];
    if (way === undefined || +way >= TURN || +power > FULL) return g;
    fling = [+way, +power];
  }
  const next = { ...g, flings: { ...g.flings, [player]: fling } };
  return allIn(next) ? letGo(next) : next;
}

export const skip = (g, random = () => 0) => ({ aim: letGo, slide: moveOn })[g.phase]?.(g, random) ?? g;

const without = (all, id) => { const { [id]: gone, ...rest } = all; return rest; };
export function remove(g, player) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const order = g.order.filter((id) => id !== player), level = g.level?.filter((id) => id !== player) ?? null;
  const next = { ...g, order, level, scores: without(g.scores, player), spots: without(g.spots, player), flings: without(g.flings, player), gained: g.gained && without(g.gained, player),
    shot: g.shot && { ...g.shot, paths: without(g.shot.paths, player), ends: without(g.shot.ends, player) } };
  if (order.length === 1) return over(next, order[0]);
  if (level?.length === 1) return over(next, level[0]);
  return g.phase === 'aim' && allIn(next) ? letGo(next) : next;
}

export const waitingOn = () => []; // the timer covers anyone who doesn't fling
/** While people aim, you're told who has gone but not which way. */
export const visible = (g, player) => (g.phase !== 'aim' ? g : { ...g, flings: Object.fromEntries(Object.entries(g.flings).map(([id, f]) => [id, id === player || f === null ? f : 'in'])) });
export const deadline = (g) => (g.phase === 'over' ? null
  : { key: `${g.phase}${g.beat}`, ms: g.phase === 'aim' ? AIM_MS + GRACE_MS : Math.round(g.shot.time * 1000) + LAND_MS + POINTS_MS, then: skip });
