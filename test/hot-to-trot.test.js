import { describe, expect, it } from 'vitest';
import { act, after, asleep, BACK_MS, chances, costOf, COST, createGame, deadline, deciding, HALF_MS, inFront, LAST, legMs, leadIn, MODES, MOVE_MS, pricesFrom, remove, skip, START_COINS, STARTS, TRACK, TRIP, TRIP_MS, TROUGH, upNext, visible, worth } from '../src/games/hot-to-trot/rules.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const game = (ids = ['a', 'b', 'c'], more = {}, seed = 3) => ({ ...createGame(ids, { mode: more.mode ?? 'classic', length: 'medium', random: seeded(seed) }), ...more });
const all = (g, actions, seed = 5) => { const random = seeded(seed); return Object.entries(actions).reduce((s, [id, action]) => act(s, id, action, g.beat, random), g); };
const back = (g, picks) => all(g, Object.fromEntries(Object.entries(picks).map(([id, pig]) => [id, `back:${pig}`])));
const next = (g) => all(g, Object.fromEntries(g.order.map((id) => [id, 'next'])));
const race = (g, half = {}) => all(back(g, Object.fromEntries(g.order.map((id, i) => [id, i % 4]))), { ...Object.fromEntries(g.order.map((id) => [id, 'stick'])), ...half });
/** At the end of the last race, with these coins. */
const ending = (scores, seed = 3) => { const g = game(Object.keys(scores), { race: 7 }, seed); return { ...race(g), scores }; };

describe('the prices', () => {
  it('are fair, even numbers, and lower for a pig further on', () => {
    expect(pricesFrom(STARTS)).toEqual([26, 18, 16, 12]);
    for (const places of [STARTS, [10, 7, 2, 9], [12, 0, 0, 0]]) {
      const now = chances(places), prices = pricesFrom(places);
      expect(now.reduce((sum, c) => sum + c.first, 0)).toBeCloseTo(1, 1);
      expect(now.reduce((sum, c) => sum + c.second, 0)).toBeCloseTo(1, 1);
      prices.forEach((p, i) => { expect(p % 2).toBe(0); if (p > 8) expect(Math.abs(p * worth(now[i]) - 6)).toBeLessThan(0.75); });
    }
  });
  it('follow the pig, whichever lane it’s in', () => expect(pricesFrom([5, 0, 3, 2])).toEqual([12, 26, 16, 18]));
});

describe('a race', () => {
  it('stops at halfway, then runs until two pigs are home', () => {
    for (let seed = 1; seed < 60; seed++) {
      let g = game(['a', 'b'], {}, seed);
      expect([...g.starts].sort()).toEqual(STARTS);
      g = back(g, { a: 0, b: 1 });
      const half = after(g.leg);
      expect(g).toMatchObject({ phase: 'half', leg: { from: g.starts } });
      expect(half.home).toEqual([]);
      expect(Math.max(...half.places)).toBeGreaterThanOrEqual(TROUGH);
      expect(Math.max(...after(g.leg, g.leg.moves.length - 1).places)).toBeLessThan(TROUGH);
      g = all(g, { a: 'stick', b: 'stick' });
      const end = after(g.leg);
      expect(g).toMatchObject({ phase: 'finish', leg: { from: half.places } });
      expect(end.home).toHaveLength(2);
      expect(end.places.filter((p) => p === TRACK)).toHaveLength(2);
      expect(Math.max(...end.places)).toBe(TRACK);
    }
  });
  it('pays first in full, second half and the rest nothing', () => {
    const g = race(game(['a', 'b', 'c', 'd'])), [first, second] = after(g.leg).home;
    g.order.forEach((id, pig) => {
      const won = pig === first ? g.prices[pig] : pig === second ? g.prices[pig] / 2 : 0;
      expect(g.won[id]).toBe(won);
      expect(g.scores[id]).toBe(START_COINS + won);
    });
    expect(g.best.coins).toBe(Math.max(...Object.values(g.won)));
  });
  it('takes the price of doubling or switching, and pays by it', () => {
    const half = back(game(), { a: 0, b: 0, c: 0 });
    const g = all(half, { a: 'double', b: 'switch:2', c: 'stick' }), { home } = after(g.leg);
    expect(g.bets.a).toEqual({ pig: 0, prize: half.prices[0] * 2, cost: COST.double, kind: 'double' });
    expect(g.bets.b).toEqual({ pig: 2, prize: half.late[2], cost: COST.switch, kind: 'switch' });
    const paid = ({ pig, prize }) => (pig === home[0] ? prize : pig === home[1] ? prize / 2 : 0);
    for (const id of g.order) expect(g.scores[id]).toBe(START_COINS - g.bets[id].cost + paid(g.bets[id]));
  });
  it('takes what someone has if they’re short', () => {
    const half = { ...back(game(), { a: 0, b: 1, c: 2 }), scores: { a: 5, b: 0, c: 10 } };
    expect([costOf(half, 'a', 'double'), costOf(half, 'a', 'switch'), costOf(half, 'b', 'switch')]).toEqual([5, 3, 0]);
    const g = all(half, { a: 'double', b: 'double', c: 'stick' });
    for (const id of g.order) expect(g.scores[id] - g.won[id]).toBe({ a: 0, b: 0, c: 10 }[id]);
  });
  it('refuses a pig that isn’t there, their own pig again, a second go and an old tap', () => {
    const g = game();
    for (const a of ['back:4', 'back:-1', 'back:', 'stick', 'double', 'switch:1', 'next', 'here']) expect(act(g, 'a', a, g.beat)).toBe(g);
    const one = act(g, 'a', 'back:1', g.beat);
    expect(act(one, 'a', 'back:2', g.beat)).toBe(one);
    const half = back(one, { b: 0, c: 0 });
    for (const a of ['switch:1', 'switch:4', 'back:0', 'next']) expect(act(half, 'a', a, half.beat)).toBe(half);
    expect(act(half, 'a', 'stick', g.beat)).toBe(half);
  });
});

describe('ways back', () => {
  it('lets last place choose for nothing, from the second race and unless everyone is level', () => {
    const line = (scores, n = 1) => next({ ...race(game()), scores, race: n });
    expect(game().free).toEqual([]);
    expect(line({ a: 4, b: 9, c: 4 }).free).toEqual(['a', 'c']);
    expect(line({ a: 9, b: 9, c: 9 }).free).toEqual([]);
    expect(costOf(line({ a: 9, b: 30, c: 30 }), 'a', 'double')).toBe(0);
  });
  it('makes the last race pay three times over, and cost it', () => {
    const g = next({ ...race(game()), race: 6, scores: { a: 100, b: 90, c: 80 } });
    expect(g.race).toBe(7);
    expect([...g.prices].sort((a, b) => a - b)).toEqual([36, 48, 54, 78]);
    const half = back(g, { a: 0, b: 1, c: 2 });
    expect(half.late).toEqual(pricesFrom(after(half.leg).places).map((p) => p * LAST));
    expect(['a', 'b', 'c'].map((id) => costOf(half, id, 'double'))).toEqual([24, 24, 0]);
  });
});

describe('the end', () => {
  it('is won by whoever has most', () => {
    const g = ending({ a: 20, b: 40, c: 30 });
    expect(upNext(g)).toBe('over');
    expect(next(g)).toMatchObject({ phase: 'over', winner: 'b' });
  });
  it('races off a shared lead until one is left', () => {
    let again = 0;
    for (let seed = 1; seed < 40; seed++) {
      let g = ending({ a: 40, b: 40, c: 30 }, seed);
      const random = seeded(seed);
      expect(upNext(g)).toBe('decider');
      for (let i = 0; i < 40 && g.phase !== 'over'; i++) {
        g = skip(g, random);
        if (g.phase !== 'decider') continue;
        expect(g.leg.from).toEqual([0, 0, 0, 0]);
        expect(after(g.leg).home).toHaveLength(1);
        expect(new Set(g.level.map((id) => g.bets[id].pig)).size).toBe(2);
        expect(g.scores).toEqual({ a: 40, b: 40, c: 30 });
        again += inFront(g).length > 1;
      }
      expect(['a', 'b']).toContain(g.winner);
    }
    expect(again).toBeGreaterThan(5); // nobody had the winning pig
  });
  it('keeps only those who share the winning pig', () => {
    const ids = [...'abcdefgh'];
    const g = skip(ending(Object.fromEntries(ids.map((id) => [id, 40]))), seeded(9)), [first] = after(g.leg).home;
    expect(inFront(g)).toEqual(g.level.filter((id) => g.bets[id].pig === first));
    expect(inFront(g)).toHaveLength(2);
    expect(skip(g)).toMatchObject({ phase: 'decider', level: inFront(g) });
  });
  it('is over if only one of the level players stays', () => {
    const g = skip(ending({ a: 40, b: 40, c: 30 }), seeded(4));
    expect(skip(remove(g, 'a')).winner).toBe('b');
    expect(skip(remove({ ...g, level: ['a'] }, 'a')).winner).toBe('b');
  });
});

describe('time, secrets and leaving', () => {
  it('gives a pig to anyone who runs out of time, and they stick at halfway', () => {
    const g = skip(act(game(), 'a', 'back:2', 1), seeded(2));
    expect(g).toMatchObject({ phase: 'half', dealt: ['b', 'c'], picks: { a: 2 }, missed: { a: 0, b: 1, c: 1 } });
    for (const id of ['b', 'c']) expect(g.picks[id]).toBeGreaterThanOrEqual(0);
    expect(skip(act(g, 'b', 'double', g.beat))).toMatchObject({ phase: 'finish', bets: { a: { kind: 'stick', cost: 0 }, b: { kind: 'double' } }, missed: { a: 1, b: 0, c: 2 } });
  });
  it('stops waiting for someone after two misses, until they tap', () => {
    let g = skip(skip(act(game(), 'a', 'back:2', 1)));
    expect(['a', 'b', 'c'].filter((id) => asleep(g, id))).toEqual(['b', 'c']);
    g = act(g, 'a', 'next', g.beat); // nobody else is waited for
    expect(g).toMatchObject({ race: 2, phase: 'backing' });
    expect(deciding(g)).toEqual(['a']);
    const on = act(g, 'a', 'back:0', g.beat);
    expect(on).toMatchObject({ phase: 'half', picks: { a: 0, b: null, c: null }, dealt: [] });
    expect(act(on, 'b', 'stick', on.beat)).toBe(on);
    const awake = act(on, 'b', 'here', on.beat);
    expect(asleep(awake, 'b')).toBe(false);
    const end = act(awake, 'a', 'stick', on.beat);
    expect(end).toMatchObject({ phase: 'finish', scores: { b: g.scores.b } });
    expect(end.bets.b).toBeUndefined();
    expect(act(act(end, 'a', 'next', end.beat), 'b', 'next', end.beat).phase).toBe('backing');
    expect(act(g, 'c', 'back:3', g.beat)).toMatchObject({ missed: { c: 0 }, picks: { c: 3 } }); // or just by picking
  });
  it('finishes by itself if everyone has gone', () => {
    let g = game();
    for (let i = 0; i < 60 && g.phase !== 'over'; i++) g = skip(g, seeded(i + 1));
    expect(g.phase).toBe('over');
  });
  it('hides what others chose until everyone has', () => {
    const g = act(game(), 'a', 'back:2', 1);
    expect(visible(g, 'b').picks).toEqual({ a: 'in', b: null, c: null });
    expect(visible(g, 'a').picks.a).toBe(2);
    const half = act(back(g, { b: 0, c: 1 }), 'a', 'switch:3', 2);
    expect(visible(half, 'b')).toMatchObject({ picks: { a: 2 }, choices: { a: 'in', b: null } });
    expect(visible(half, 'late').choices.a).toBe('in');
  });
  it('waits for the race to be shown before the time starts', () => {
    const g = game(), half = back(g, { a: 0, b: 1, c: 2 });
    expect(deadline(g).ms).toBe(BACK_MS);
    expect(deadline(half).ms).toBe(legMs(half) + HALF_MS);
    expect(deadline(skip(half)).ms).toBeGreaterThan(legMs(skip(half)));
  });
  it('goes on when someone is removed', () => {
    const g = game(), two = act(act(g, 'a', 'back:0', 1), 'b', 'back:1', 1);
    expect(remove(two, 'c').phase).toBe('half');
    const half = back(g, { a: 0, b: 1, c: 2 }), waiting = all(half, { a: 'stick', b: 'double' });
    const end = remove(waiting, 'c');
    expect(end).toMatchObject({ phase: 'finish', order: ['a', 'b'], bets: { b: { kind: 'double' } } });
    expect(end.bets.c).toBeUndefined();
    expect(remove(act(act(end, 'a', 'next', end.beat), 'z', 'next', end.beat), 'b')).toMatchObject({ phase: 'over', winner: 'a' });
    expect(remove(g, 'z')).toBe(g);
  });
});

describe('Dirty Tricks', () => {
  const half = (seed = 3) => back(game(undefined, { mode: 'tricks' }, seed), { a: 0, b: 1, c: 2 });
  it('sends a tripped pig back once, before the run home', () => {
    for (let seed = 1; seed < 40; seed++) {
      const g = half(seed), { places } = after(g.leg), end = all(g, { a: 'trip:3', b: 'trip:3', c: 'stick' });
      const back = Math.min(TRIP, places[3]);
      expect(end.leg.from).toEqual(places);
      expect(end.leg.moves.filter(([, steps]) => steps < 0)).toEqual(back ? [[3, -back]] : []);
      if (back) expect(after(end.leg, 1).places[3]).toBe(places[3] - back);
      expect(after(end.leg).home).toHaveLength(2);
      expect(end.bets.a).toEqual({ pig: 0, prize: g.prices[0], cost: MODES.tricks.cost.trip, kind: 'trip', trip: 3 });
      expect(legMs(end)).toBe((leadIn(end) + end.leg.moves.length - (back ? 1 : 0)) * MOVE_MS + (back ? TRIP_MS : 0));
    }
  });
  it('has no switching, and nobody can trip their own pig', () => {
    const g = half();
    for (const action of ['switch:3', 'trip:0', 'trip:4']) expect(act(g, 'a', action, g.beat)).toBe(g);
    const classic = back(game(), { a: 0, b: 1, c: 2 });
    expect(act(classic, 'a', 'trip:3', classic.beat)).toBe(classic);
    expect(visible(act(g, 'a', 'trip:3', g.beat), 'b').choices.a).toBe('in');
  });
});

describe('Share the Prize', () => {
  it('splits a prize between everyone on the pig, rounding up, and doubles only your share', () => {
    let seen = 0;
    for (let seed = 1; seed < 60; seed++) {
      const g = back(game(['a', 'b', 'c', 'd'], { mode: 'share' }, seed), { a: 0, b: 0, c: 0, d: 1 });
      const end = all(g, { a: 'stick', b: 'double', c: 'stick', d: 'stick' }, seed), { home } = after(end.leg);
      const pot = home[0] === 0 ? g.prices[0] : home[1] === 0 ? g.prices[0] / 2 : 0;
      expect(end.bets.a.split).toBe(3);
      expect([end.won.a, end.won.b, end.won.c]).toEqual([Math.ceil(pot / 3), Math.ceil(pot * 2 / 3), Math.ceil(pot / 3)]);
      seen += pot > 0;
    }
    expect(seen).toBeGreaterThan(10);
  });
  it('counts who is on it after switching, and starts with bigger prizes in bigger groups', () => {
    const g = back(game(['a', 'b'], { mode: 'share' }), { a: 0, b: 1 });
    expect(all(g, { a: 'switch:1', b: 'stick' }).bets).toMatchObject({ a: { pig: 1, split: 2 }, b: { pig: 1, split: 2 } });
    const total = (n) => createGame([...'abcdefgh'].slice(0, n), { mode: 'share', length: 'medium' }).prices.reduce((sum, p) => sum + p, 0);
    expect(total(8)).toBeGreaterThan(total(2));
  });
});
