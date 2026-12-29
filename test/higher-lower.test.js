import { describe, expect, it } from 'vitest';
import { SUBJECTS } from '../src/games/higher-lower/facts.js';
import { act, apart, arrange, buildPoints, CLOSE, closest, createGame, deadline, deal, goesOn, isRunOver, remove, skip, tidy, truth, upNext, visible, voteMs, worth } from '../src/games/higher-lower/rules.js';

/** Numbers that look random and are the same each time. */
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const game = (n = 3, length = 'medium', seed = 5) => createGame(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].slice(0, n), { mode: 'classic', length, random: seeded(seed) });
const full = (g, more) => ({ ...g, pool: Object.fromEntries(Object.keys(g.pool).map((t) => [t, 9])), ...more });
const grab = (g, id, ...tiles) => tiles.reduce((s, tile) => act(s, id, `take:${tile}:${s.tries[id] + 1}`, s.beat), g);
const all = (g, action) => g.order.reduce((s, id) => act(s, id, action, g.beat), g);
const voteAll = (g, right) => { const yes = truth(g), no = yes === 'higher' ? 'lower' : 'higher'; return g.order.reduce((s, id) => act(s, id, `vote:${right.includes(id) ? yes : no}`, g.beat), g); };
const voting = (n, more = {}) => ({ ...skip(skip(game(n))), ...more });

describe('the facts', () => {
  const facts = SUBJECTS.flatMap((s) => s.facts);
  it('has enough, and none twice', () => {
    expect(facts).toHaveLength(50);
    expect(SUBJECTS.length).toBeGreaterThanOrEqual(5); // a long game has a subject for each round
    for (const s of SUBJECTS) expect(s.facts.length).toBeGreaterThanOrEqual(10);
    for (const key of ['item', 'ask']) expect(new Set(facts.map((f) => f[key].toLowerCase())).size).toBe(facts.length);
    for (const s of SUBJECTS) expect(new Set(s.facts.map((f) => f.value)).size).toBe(s.facts.length);
  });
  it('says where each came from and when it was checked', () => {
    for (const f of facts) {
      expect(f.source, f.item).toMatch(/^https:\/\/\S+$/);
      expect(f.checked, f.item).toMatch(/^20\d\d-\d\d-\d\d$/);
      expect(f.value > 0 && Number.isInteger(f.value), f.item).toBe(true);
    }
  });
  it('keeps the words short', () => {
    for (const f of facts) {
      expect(f.item.length, f.item).toBeLessThanOrEqual(34);
      expect(f.item.split(' ').length, f.item).toBeLessThanOrEqual(7);
      expect(f.ask.length, f.ask).toBeLessThanOrEqual(62);
      expect(f.ask).toMatch(/\?$/);
    }
    for (const s of SUBJECTS) for (const word of [s.more, s.less, s.name, s.unit]) expect(word.length).toBeLessThanOrEqual(13);
  });
  it('can start from any fact, with nothing next to something too close to it', () => {
    for (const s of SUBJECTS) {
      const firsts = new Set();
      for (let seed = 1; seed < 80; seed++) {
        const line = arrange(s.facts, seeded(seed * 7919));
        expect([...line].sort((a, b) => a.value - b.value)).toEqual([...s.facts].sort((a, b) => a.value - b.value));
        for (let i = 1; i < line.length; i++) expect(apart(line[i].value, line[i - 1].value)).toBeGreaterThanOrEqual(CLOSE);
        firsts.add(line[0].item);
      }
      expect(firsts.size).toBe(s.facts.length);
    }
  });
});

describe('the tiles', () => {
  it('makes a number from any tiles in any order', () => {
    expect(worth(['4', '2', 'thousand'])).toBe(42_000);
    expect(worth(tidy(['million', '1', 'hundred', '5']))).toBe(1_500_000_000);
    expect(tidy(['million', '1', 'hundred', '5'])).toEqual(['1', '5', 'hundred', 'million']);
    expect(worth(['thousand'])).toBe(1000);
    expect(worth(['0', '7'])).toBe(7);
    expect(worth(['0', 'billion'])).toBe(0);
    expect(worth([])).toBe(0);
  });
  it('has two numbers each, and size words for half the group', () => {
    for (let n = 3; n <= 8; n++) {
      const pool = deal(n, seeded(n));
      expect([...'0123456789'].reduce((sum, t) => sum + pool[t], 0)).toBe(n * 2);
      for (const word of ['hundred', 'thousand', 'million', 'billion']) expect(pool[word]).toBe(Math.ceil(n / 2));
    }
  });
  it('gives the last tile to the first tap only', () => {
    const g = full(game(), { pool: { ...full(game()).pool, 5: 1 } });
    const one = act(g, 'b', 'take:5:1', g.beat), two = act(one, 'a', 'take:5:1', g.beat);
    expect(two.tiles).toMatchObject({ a: [], b: ['5'] });
    expect(two.pool[5]).toBe(0);
    expect(two.missed).toEqual({ a: { tile: '5', n: 1 } });
    expect(visible(two, 'a').missed).toEqual({ a: { tile: '5', n: 1 } });
    expect(visible(two, 'b').missed).toEqual({});
    expect(grab(two, 'a', '6')).toMatchObject({ missed: {}, tiles: { a: ['6'] } });
  });
  it('doesn’t make other people’s taps out of date', () => {
    const g = full(game()), next = grab(grab(g, 'a', '1', '2'), 'b', '3');
    expect(next.beat).toBe(g.beat);
    expect(act(next, 'c', 'take:4:1', g.beat).tiles.c).toEqual(['4']);
  });
  it('counts each tap once, and stops at four tiles', () => {
    const g = act(full(game()), 'a', 'take:5:1', 1);
    expect(act(g, 'a', 'take:5:1', 1)).toBe(g);
    expect(act(g, 'a', 'take:5:3', 1).tiles.a).toEqual(['5', '5']); // tap 2 was lost on the way
    expect(act(g, 'a', 'take:5:999', 1)).toBe(g);
    expect(grab(g, 'a', '1', '2', '3', '4').tiles.a).toHaveLength(4);
    for (const bad of ['take:10:2', 'take:zillion:2', 'take:5', 'drop:5:-1', 'take:5:2:3', 'take:constructor:2']) expect(act(g, 'a', bad, 1)).toBe(g);
  });
  it('puts a tile back for anyone to take, and never loses one', () => {
    let g = game(5);
    const count = (s) => Object.values(s.pool).reduce((a, b) => a + b, 0) + Object.values(s.tiles).flat().length;
    const total = count(g), random = seeded(99), tiles = Object.keys(g.pool);
    for (let i = 0; i < 400; i++) {
      const id = g.order[Math.floor(random() * 5)], verb = random() < 0.6 ? 'take' : 'drop';
      g = act(g, id, `${verb}:${tiles[Math.floor(random() * tiles.length)]}:${g.tries[id] + 1}`, g.beat);
      expect(count(g)).toBe(total);
      expect(Math.min(...Object.values(g.pool))).toBeGreaterThanOrEqual(0);
    }
  });
  it('locks an answer, and only takes one with tiles in it', () => {
    let g = full(game());
    expect(act(g, 'a', 'done', g.beat)).toBe(g);
    g = act(grab(g, 'a', '5'), 'a', 'done', g.beat);
    expect(g.done).toEqual(['a']);
    expect(act(g, 'a', 'take:6:2', g.beat)).toBe(g);
    expect(act(g, 'a', 'drop:5:2', g.beat)).toBe(g);
  });
});

describe('the points', () => {
  it('gives the closest 10, then 6, then 3, and level answers share a place', () => {
    const ranked = closest({ a: ['5'], b: ['9'], c: ['7'], d: ['1'], e: [] }, 8);
    expect(ranked.map(([id]) => id)).toEqual(['b', 'c', 'a', 'd']);
    expect(buildPoints(ranked)).toEqual({ b: 10, c: 10, a: 3, d: 0 });
  });
  it('shows the answer when everyone is done, or time is up', () => {
    let g = full(game());
    g = grab(grab(g, 'a', '5'), 'b', '6', 'billion');
    const timeUp = skip(g);
    expect(timeUp.phase).toBe('built');
    expect(timeUp.ranked).toHaveLength(2);
    expect(timeUp.scores.c).toBe(0);
    g = all(grab(g, 'c', '7'), 'done');
    expect(g.phase).toBe('built');
    expect(Object.values(g.scores).sort((x, y) => y - x)).toEqual([10, 6, 3]);
  });
  it('gives 1 for a right vote, 2 from five in a row, and double in the last round', () => {
    expect(voteAll(voting(3), ['a', 'b']).gained).toEqual({ a: 1, b: 1 });
    expect(voteAll(voting(3, { step: 4 }), ['a', 'b', 'c']).gained).toEqual({ a: 1, b: 1, c: 1 });
    expect(voteAll(voting(3, { step: 5 }), ['a', 'b']).gained).toEqual({ a: 2, b: 2 });
    expect(voteAll(voting(3, { step: 5, round: 4 }), ['a', 'b']).gained).toEqual({ a: 4, b: 4 });
  });
});

describe('the run', () => {
  it('ends when more than half are wrong', () => {
    expect([goesOn(1, 3), goesOn(2, 3), goesOn(2, 4), goesOn(1, 4), goesOn(2, 5), goesOn(3, 5)]).toEqual([false, true, true, false, false, true]);
    const on = voteAll(voting(4), ['a', 'b']);
    expect(on).toMatchObject({ phase: 'seen', on: true, best: 1 });
    expect(isRunOver(on)).toBe(false);
    expect(act(on, 'a', 'next', on.beat)).toBe(on); // the next one comes by itself
    expect(skip(on)).toMatchObject({ phase: 'vote', step: 1, votes: {} });
    const off = voteAll(voting(4), ['a']);
    expect(isRunOver(off)).toBe(true);
    expect(all(off, 'next')).toMatchObject({ phase: 'build', round: 2, step: -1 });
  });
  it('counts no vote as wrong, and a vote can’t be changed', () => {
    const g = voting(3), one = act(g, 'a', `vote:${truth(g)}`, g.beat);
    expect(act(one, 'a', 'vote:higher', g.beat)).toBe(one);
    expect(act(one, 'a', 'vote:lower', g.beat)).toBe(one);
    expect(skip(one)).toMatchObject({ right: ['a'], on: false });
  });
  it('ends when every fact is used up', () => {
    let g = voting(3);
    for (let i = 0; i < 9; i++) { g = voteAll(g, g.order); if (i < 8) g = skip(g); }
    expect(g).toMatchObject({ on: true, best: 9 });
    expect(isRunOver(g)).toBe(true);
    expect(skip(g).phase).toBe('build');
  });
  it('has less time each go, down to 4 seconds, with a moment for a late tap', () => {
    expect([0, 1, 5, 6, 8].map(voteMs)).toEqual([10_000, 9000, 5000, 4000, 4000]);
    expect(deadline(voting(3)).ms).toBe(10_500);
  });
  it('plays every length to the end, with a different subject each round', () => {
    for (const [length, rounds] of [['short', 3], ['medium', 4], ['long', 5]]) {
      let g = game(4, length);
      const names = [];
      for (let i = 0; i < 200 && g.phase !== 'over'; i++) { if (g.phase === 'build') names.push(g.subject.name); g = g.phase === 'vote' ? voteAll(g, ['a']) : skip(grab(g, 'a', '1', '2')); }
      expect(g).toMatchObject({ phase: 'over', winner: 'a', round: rounds });
      expect(new Set(names).size).toBe(rounds);
    }
  });
});

describe('level at the top', () => {
  const last = (scores) => ({ ...voteAll(voting(3, { round: 4 }), []), scores });
  const decider = (scores = { a: 9, b: 9, c: 3 }) => skip(last(scores), seeded(3));
  it('is settled by the people who are level, for no points', () => {
    expect(upNext(last({ a: 9, b: 9, c: 3 }))).toBe('decider');
    const g = decider();
    expect(g).toMatchObject({ phase: 'vote', level: ['a', 'b'], step: 0 });
    expect(act(g, 'c', 'vote:higher', g.beat)).toBe(g);
    const seen = voteAll(g, ['b']);
    expect(seen).toMatchObject({ phase: 'seen', level: ['b'], scores: { a: 9, b: 9, c: 3 } });
    expect(skip(seen)).toMatchObject({ phase: 'over', winner: 'b' });
  });
  it('goes on while they’re all right or all wrong, then it’s luck', () => {
    let g = decider({ a: 9, b: 9, c: 9 });
    for (let i = 0; i < 9; i++) { expect(g.phase).toBe('vote'); g = voteAll(g, i % 2 ? [] : ['a', 'b', 'c']); expect(g.level).toEqual(['a', 'b', 'c']); g = skip(g, () => 0.5); }
    expect(g).toMatchObject({ phase: 'over', winner: 'b' });
  });
  it('needs no settling when one person is ahead', () => expect(skip(last({ a: 9, b: 8, c: 3 }))).toMatchObject({ phase: 'over', winner: 'a' }));
});

describe('what each phone may see', () => {
  it('hides answers, other people’s tiles and what’s to come while they build', () => {
    const g = grab(grab(full(game()), 'a', '1'), 'b', '2'), seen = visible(g, 'a');
    expect(seen.plan).toBeUndefined();
    expect(seen.items).toEqual([{ item: g.items[0].item }]);
    expect(seen.tiles).toEqual({ a: ['1'] });
    expect(seen.tries).toEqual({ a: 1 });
    expect(visible(g, 'late')).toMatchObject({ tiles: {}, tries: {}, missed: {} });
  });
  it('hides votes and the new number until time is up', () => {
    const g = act(act(voting(3), 'a', 'vote:higher', 3), 'b', 'vote:lower', 3), seen = visible(g, 'a');
    expect(seen.votes).toEqual({ a: 'higher', b: 'in' });
    expect(seen.items).toEqual([g.items[0], { item: g.items[1].item }]);
    expect(visible(skip(g), 'a').items).toEqual(g.items.slice(0, 2));
    expect(visible(skip(g), 'a').votes).toEqual({ a: 'higher', b: 'lower' });
  });
  it('never sends an answer early, in a whole game', () => {
    let g = game(3);
    for (let i = 0; i < 200 && g.phase !== 'over'; i++) {
      const known = g.phase === 'build' ? 0 : g.phase === 'vote' ? g.step + 1 : g.step + 2;
      const sent = visible(g, 'a').items;
      expect(sent.filter((x) => 'value' in x)).toHaveLength(known);
      expect(sent.length).toBeLessThanOrEqual(Math.max(1, g.step + 2));
      g = skip(g);
    }
  });
});

describe('leaving', () => {
  it('puts their tiles back, and doesn’t wait for them', () => {
    let g = grab(full(game(4)), 'd', '5', '6');
    const pool = g.pool[5];
    g = remove(g, 'd');
    expect(g.pool[5]).toBe(pool + 1);
    expect(g.tiles.d).toBeUndefined();
    g = act(act(grab(grab(g, 'a', '1'), 'b', '2'), 'a', 'done', g.beat), 'b', 'done', g.beat);
    expect(remove(g, 'c').phase).toBe('built');
  });
  it('counts the votes when the last one voting leaves', () => {
    let g = voting(3);
    g = act(act(g, 'a', 'vote:higher', g.beat), 'b', 'vote:higher', g.beat);
    expect(remove(g, 'c')).toMatchObject({ phase: 'seen', order: ['a', 'b'] });
  });
  it('goes on when everyone left is ready', () => {
    let g = skip(game(3));
    g = act(act(g, 'a', 'next', g.beat), 'b', 'next', g.beat);
    expect(remove(g, 'c').phase).toBe('vote');
  });
  it('settles a tie when only one of them is left', () => {
    const g = { ...voting(3), level: ['a', 'b'] };
    expect(remove(g, 'b')).toMatchObject({ phase: 'over', winner: 'a' });
    expect(remove(g, 'c')).toMatchObject({ phase: 'vote', level: ['a', 'b'] });
  });
  it('is over with one left', () => expect(remove(remove(game(3), 'a'), 'b')).toMatchObject({ phase: 'over', winner: 'c' }));
});
