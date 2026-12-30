import { describe, expect, it } from 'vitest';
import { facing, pose } from '../src/games/pigs-on-ice/replay.js';
import { act, climbOut, closest, createGame, deadline, FULL, HOME, PIG, remove, RINK, seat, skip, TURN, visible, worth } from '../src/games/pigs-on-ice/rules.js';
import { along, knotAt, slide } from '../src/games/pigs-on-ice/slide.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const game = (ids = ['a', 'b', 'c'], more = {}) => ({ ...createGame(ids, { mode: 'classic', length: 'short' }), ...more });
const all = (g, actions) => Object.entries(actions).reduce((s, [id, action]) => act(s, id, action, g.beat), g);
const everyone = (g, action) => all(g, Object.fromEntries(Object.keys(g.flings).map((id) => [id, action])));
/** A fling from where someone is to the middle, or part of the way. */
const middle = (g, id, power = 650) => { const { x, z } = g.spots[id], a = Math.atan2(-z, -x) / (2 * Math.PI); return `fling:${Math.round(((a + 1) % 1) * TURN) % TURN}:${power}`; };
const far = ({ x, z }) => Math.hypot(x, z);

describe('the slide', () => {
  const how = { r: 1, edge: 50, lively: 1 };
  it('slows evenly and stops where the sums say', () => {
    const { ends, bumps } = slide([{ x: 0, z: 0, vx: 7, vz: 0 }], how);
    expect(ends[0].x).toBeCloseTo(3.5, 1); // speed squared over twice the slowing
    expect(bumps).toEqual([]);
  });
  it('passes the push on when pigs bump, and never leaves two in one place', () => {
    const { ends, bumps, paths } = slide([{ x: 0, z: 0, vx: 10, vz: 0 }, { x: 4, z: 0, vx: 0, vz: 0 }], how);
    expect(bumps).toHaveLength(1);
    expect(ends[1].x).toBeGreaterThan(6);
    expect(Math.abs(ends[1].x - ends[0].x)).toBeGreaterThan(1.99);
    for (let t = 0; t < 3; t += 0.05) { const [a, b] = paths.map((path) => along(knotAt(path, t), t)); expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(1.9); }
  });
  it('notes when a pig goes over the edge', () => {
    const { ends } = slide([{ x: 0, z: 0, vx: 14, vz: 0 }], { ...how, edge: 5 });
    expect(ends[0].off).toBeGreaterThan(0);
    expect(ends[0].x).toBeCloseTo(5, 0);
  });
});

describe('a go', () => {
  it('starts everyone on the edge, spread out', () => {
    const g = game(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    for (const id of g.order) { expect(far(g.spots[id])).toBeCloseTo(HOME); for (const other of g.order) if (other !== id) expect(Math.hypot(g.spots[id].x - g.spots[other].x, g.spots[id].z - g.spots[other].z)).toBeGreaterThan(2 * PIG); }
  });
  it('waits for everyone, then goes, and scores where they stop', () => {
    let g = game(['a', 'b']);
    g = act(g, 'a', middle(g, 'a'), g.beat);
    expect(g.phase).toBe('aim');
    g = act(g, 'b', 'stay', g.beat);
    expect(g).toMatchObject({ phase: 'slide', gained: { a: 5, b: 0 }, scores: { a: 5, b: 0 } });
    expect(far(g.shot.ends.a)).toBeLessThan(1.5);
    g = skip(g);
    expect(g).toMatchObject({ phase: 'aim', go: 2, flings: { a: null, b: null } });
    expect(far(g.spots.a)).toBeLessThan(1.5); // it stays where it stopped
  });
  it('has rings worth 5, 3 and 1, and nothing in the water', () => {
    expect([0, 1.5, 1.6, 3.2, 4.9, 5.1].map((x) => worth({ x, z: 0 }))).toEqual([5, 5, 3, 3, 1, 0]);
    expect(worth({ x: 0, z: 0, off: 1.2 })).toBe(0);
  });
  it('counts double on the last go', () => {
    const g = game(['a', 'b'], { go: 6 });
    expect(all(g, { a: middle(g, 'a'), b: 'stay' }).gained).toEqual({ a: 10, b: 0 });
  });
  it('leaves anyone who doesn’t fling where they are', () => {
    const g = game(), next = skip(g);
    for (const id of g.order) expect(far(next.shot.ends[id])).toBeCloseTo(HOME, 2);
    expect(deadline(g).ms).toBe(12_500);
    expect(deadline(next).ms).toBeGreaterThan(3000);
  });
  it('helps whoever fell in back out, near their own place and on nobody else', () => {
    for (const taken of [[], [['b', 0, HOME]], [['b', 0.5, HOME - 0.3], ['c', -2, HOME - 0.8]]]) {
      const g = { ...game(), shot: { ends: { a: { x: 0, z: 9, off: 1 }, b: { x: 3, z: 0, off: 0 }, c: { x: -3, z: 0, off: 0 }, ...Object.fromEntries(taken.map(([id, x, z]) => [id, { x, z, off: 0 }])) } } };
      const out = climbOut(g);
      expect(far(out.a)).toBeCloseTo(HOME);
      expect(Math.hypot(out.a.x, out.a.z - HOME)).toBeLessThan(4);
      for (const id of ['b', 'c']) expect(Math.hypot(out.a.x - out[id].x, out.a.z - out[id].z)).toBeGreaterThan(2 * PIG);
    }
  });
  it('takes one fling each, only for this go, and only a real one', () => {
    const g = game(), done = act(g, 'a', 'fling:0:500', g.beat);
    expect(done.flings.a).toEqual([0, 500]);
    expect(act(done, 'a', 'stay', g.beat)).toBe(done);
    for (const action of ['fling:3600:500', 'fling:10:1001', 'fling:-1:5', 'fling:1.5:5', 'fling:1:5:9', 'fling:1', 'fling::', 'fling:NaN:1', 'STAY', 'fling:1e3:5', ['stay']]) expect(act(g, 'a', action, g.beat)).toBe(g);
    expect(act(g, 'a', 'stay', g.beat - 1)).toBe(g);
    expect(act(g, 'late', 'stay', g.beat)).toBe(g);
    expect(act(g, 'constructor', 'stay', g.beat)).toBe(g);
  });
  it('says who is in, but not which way', () => {
    const g = act(game(), 'a', 'fling:900:500', 1);
    expect(visible(g, 'a').flings).toEqual({ a: [900, 500], b: null, c: null });
    for (const id of ['b', 'late']) expect(visible(g, id).flings).toEqual({ a: 'in', b: null, c: null });
  });
});

describe('the end', () => {
  const last = (scores, ids = Object.keys(scores)) => game(ids, { go: 6, scores });
  it('goes to whoever has the most points', () => expect(skip(everyone(last({ a: 9, b: 12, c: 3 }), 'stay'))).toMatchObject({ phase: 'over', winner: 'b' }));
  it('settles a tie with one more go, closest to the middle, for no points', () => {
    let g = skip(everyone(last({ a: 12, b: 12, c: 3 }), 'stay'));
    expect(g).toMatchObject({ phase: 'aim', level: ['a', 'b'], flings: { a: null, b: null } });
    expect(Object.keys(g.spots)).toEqual(['a', 'b']);
    expect(act(g, 'c', 'stay', g.beat)).toBe(g);
    g = all(g, { a: 'stay', b: middle(g, 'b') });
    expect(closest(g)).toEqual(['b']);
    expect(g).toMatchObject({ gained: null, scores: { a: 12, b: 12, c: 3 } });
    expect(skip(g)).toMatchObject({ phase: 'over', winner: 'b' });
  });
  it('tries three times, and then it’s luck', () => {
    let g = skip(everyone(last({ a: 12, b: 12 }), 'stay'));
    for (let i = 0; i < 3; i++) { expect(g).toMatchObject({ phase: 'aim', tries: i + 1 }); g = skip(everyone(g, 'stay')); }
    expect(g).toMatchObject({ phase: 'over' });
    expect(['a', 'b']).toContain(g.winner);
  });
  it('never gives a tie-break to someone who fell in, unless they all did', () => {
    const ends = (a, b) => ({ level: ['a', 'b'], shot: { ends: { a, b } } });
    expect(closest(ends({ x: 0, z: 0, off: 1 }, { x: 6, z: 0, off: 0 }))).toEqual(['b']);
    expect(closest(ends({ x: 0, z: 8, off: 1 }, { x: 8, z: 0, off: 2 }))).toEqual(['a', 'b']);
  });
});

describe('someone leaving', () => {
  it('doesn’t hold up the others', () => {
    const g = all(game(), { a: 'stay', b: 'stay' }), left = remove(g, 'c');
    expect(left).toMatchObject({ phase: 'slide', order: ['a', 'b'] });
    expect(Object.keys(left.shot.ends)).toEqual(['a', 'b']);
  });
  it('is taken out of a slide that’s on, and nobody else’s place moves', () => {
    const g = skip(game()), left = remove(g, 'a');
    expect(Object.keys(left.shot.paths)).toEqual(['b', 'c']);
    expect(seat(left, 'c')).toBe(seat(g, 'c'));
    expect(skip(left)).toMatchObject({ phase: 'aim', order: ['b', 'c'], flings: { b: null, c: null } });
  });
  it('ends a tie-break that has one left', () => {
    const g = skip(everyone(game(['a', 'b', 'c'], { go: 6, scores: { a: 12, b: 12, c: 3 } }), 'stay'));
    expect(remove(g, 'b')).toMatchObject({ phase: 'over', winner: 'a' });
    expect(remove(g, 'c')).toMatchObject({ phase: 'aim', order: ['a', 'b'] });
  });
});

describe('whole games', () => {
  it('always finish, stay small enough to send, and every phone draws the host’s result', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const random = seeded(seed), ids = 'abcdefgh'.slice(0, 2 + (seed % 7)).split('');
      let g = game(ids), steps = 0;
      while (g.phase !== 'over' && steps++ < 40) {
        for (const id of Object.keys(g.flings)) if (g.phase === 'aim') g = act(g, id, random() < 0.1 ? 'stay' : `fling:${Math.floor(random() * TURN)}:${Math.floor(random() * FULL)}`, g.beat);
        expect(g.phase).toBe('slide');
        expect(JSON.parse(JSON.stringify(g))).toEqual(g);
        expect(JSON.stringify(g).length).toBeLessThan(6000);
        for (const [i, id] of Object.keys(g.shot.ends).entries()) {
          const end = g.shot.ends[id], p = pose(g.shot, id, i, g.shot.time + 0.75);
          if (end.off) { expect(p.ouch).toBe(true); expect(Math.hypot(end.x, end.z)).toBeGreaterThan(RINK - 0.1); } else { expect(p).toMatchObject({ gone: false, y: -0 }); expect(Math.hypot(p.x - end.x, p.z - end.z)).toBeLessThan(0.05); }
          for (let t = 0; t <= g.shot.time; t += 0.1) { const q = pose(g.shot, id, i, t); expect([q.x, q.y, q.z, q.turn, q.tilt, q.squash].every(Number.isFinite)).toBe(true); }
        }
        g = skip(g, random);
      }
      expect(g.phase).toBe('over');
      expect(ids).toContain(g.winner);
    }
  });
  it('faces the way it’s going until it’s knocked', () => {
    const g = game(['a', 'b']), done = all(g, { a: middle(g, 'a'), b: 'stay' }), [, , , vx, vz] = done.shot.paths.a[0];
    expect(pose(done.shot, 'a', 0, 0.2).turn).toBeCloseTo(facing(vx, vz));
  });
});
