import { describe, expect, it } from 'vitest';
import { act, createGame, deadline, holding, opening, raises, remove, settings, skip, SLOW_MS, TURN_MS, visible } from '../src/games/liars-dice/rules.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const IDS = ['a', 'b', 'c', 'd', 'e'];
/** A round about to start with these dice, as { a: [2, 5], b: [] }. a goes first. */
const game = (dice, more = {}) => {
  const order = Object.keys(dice), hand = Object.fromEntries(order.map((id) => [id, dice[id].length]));
  return { ...createGame(order, { mode: 'classic', length: 'short', random: () => 0 }), dice, hand, total: Object.values(hand).reduce((a, b) => a + b, 0), scores: Object.fromEntries(order.map((id) => [id, 1])), ...more };
};
const go = (g, ...steps) => steps.reduce((s, action) => act(s, s.turn, action, s.beat, seeded(7)), g);
const next = (g) => g.order.reduce((s, id) => act(s, id, 'next', g.beat, seeded(7)), g);

describe('the start', () => {
  it('gives fewer dice to bigger groups, and more in a longer game', () => {
    expect([3, 4, 5].map((n) => settings('classic', 'medium', n).each)).toEqual([6, 4, 3]);
    expect([3, 4, 5].map((n) => settings('classic', 'short', n).each)).toEqual([4, 3, 2]);
    expect([3, 4, 5].map((n) => settings('classic', 'long', n).each)).toEqual([7, 5, 4]);
    expect(settings('classic', 'medium', 2)).toEqual(settings('classic', 'medium', 3)); // the launcher asks before enough are in
    expect(settings('classic', 'medium', 8)).toEqual(settings('classic', 'medium', 5));
  });
  it('rolls dice from 1 to 6, and lets anyone go first', () => {
    const firsts = new Set(), faces = new Set();
    for (let i = 1; i < 60; i++) {
      const g = createGame(IDS, { mode: 'classic', length: 'medium', random: seeded(i * 7919) });
      firsts.add(g.turn);
      for (const die of Object.values(g.dice).flat()) faces.add(die);
      expect(g.total).toBe(15);
    }
    expect([...firsts].sort()).toEqual(IDS);
    expect([...faces].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('saying how many', () => {
  it('sets how many the first person says from the dice left', () => {
    expect([18, 15, 12, 8, 7, 3, 2].map(opening)).toEqual([4, 3, 2, 2, 1, 1, 1]);
    expect(raises({ said: null, total: 15 })).toEqual([[3, 2], [3, 3], [3, 4], [3, 5], [3, 6]]);
  });
  it('goes up by a bigger number, or one more of any', () => {
    expect(raises({ said: { count: 3, face: 5 }, total: 15 })).toEqual([[3, 6], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6]]);
    expect(raises({ said: { count: 3, face: 2 }, total: 15 })).toHaveLength(9);
    expect(raises({ said: { count: 4, face: 5 }, total: 4 })).toEqual([[4, 6]]);
    expect(raises({ said: { count: 4, face: 6 }, total: 4 })).toEqual([]);
  });
  it('takes only a step up, from whoever’s turn it is, once', () => {
    const g = game({ a: [2, 3], b: [4, 5], c: [5, 6] });
    expect(act(g, 'b', 'say:1:4', g.beat)).toBe(g);
    for (const wrong of ['say:2:4', 'say:1:1', 'say:1:7', 'say:0:3', 'liar', 'pick:true', 'next']) expect(act(g, 'a', wrong, g.beat)).toBe(g);
    const said = act(g, 'a', 'say:1:4', g.beat);
    expect(said).toMatchObject({ turn: 'b', said: { id: 'a', count: 1, face: 4, late: false } });
    expect(act(said, 'a', 'say:1:5', g.beat)).toBe(said);
    for (const wrong of ['say:1:4', 'say:1:3', 'say:3:2']) expect(act(said, 'b', wrong, said.beat)).toBe(said);
    expect(act(said, 'b', 'say:2:2', said.beat).turn).toBe('c');
  });
  it('goes past people who are out', () => {
    expect(go(game({ a: [2], b: [], c: [3, 4] }), 'say:1:2').turn).toBe('c');
  });
});

describe('“Liar!”', () => {
  it('costs whoever said it a die if there were enough. Pigs count', () => {
    const g = go(game({ a: [1, 3], b: [4, 5], c: [5, 6] }), 'say:1:5', 'say:2:5', 'say:3:5', 'liar');
    expect(g).toMatchObject({ phase: 'result', liar: 'a', result: { count: 3, truth: true, loser: 'a', returned: [] }, hand: { a: 1, b: 2, c: 2 } });
    expect(next(g)).toMatchObject({ phase: 'saying', round: 2, turn: 'a', total: 5, said: null });
  });
  it('costs whoever was doubted a die if there weren’t', () => {
    const g = go(game({ a: [2, 3], b: [4, 5], c: [5, 6] }), 'say:1:3', 'say:2:3', 'liar');
    expect(g).toMatchObject({ liar: 'c', result: { count: 1, truth: false, loser: 'b' }, hand: { a: 2, b: 1, c: 2 } });
    expect(next(g).turn).toBe('b');
  });
  it('puts someone out with their last die, and the next along goes first', () => {
    const g = go(game({ a: [2], b: [4, 5], c: [5, 6] }), 'say:1:3', 'liar');
    expect(g).toMatchObject({ result: { loser: 'a' }, hand: { a: 0 } });
    expect(next(g)).toMatchObject({ turn: 'b', dice: { a: [] }, scores: { a: 1, b: 2, c: 2 } });
  });
  it('is the only thing left at the very top', () => {
    const g = game({ a: [6, 6], b: [6], c: [6] }, { said: { id: 'c', count: 4, face: 6 } });
    expect(skip(g)).toMatchObject({ phase: 'result', liar: 'a', late: true, result: { truth: true, loser: 'a' } });
  });
  it('ends the game when one person has dice', () => {
    const g = go(game({ a: [2], b: [4, 5], c: [] }, { back: ['c'] }), 'say:1:3', 'liar');
    expect(g.phase).toBe('result');
    expect(next(g)).toMatchObject({ phase: 'over', winner: 'b' });
  });
});

describe('winning your way back', () => {
  const doubted = () => go(game({ a: [2, 3], b: [4, 5], c: [], d: [] }), 'say:1:3', 'say:2:3', 'liar'); // b said it, and there's one
  it('asks everyone who’s out for the first time, and the right ones get one die', () => {
    const g = doubted();
    expect(g).toMatchObject({ phase: 'backing', picks: { c: null, d: null }, hand: { a: 2, b: 2 } });
    expect(act(g, 'a', 'pick:lie', g.beat)).toBe(g);
    const half = act(g, 'c', 'pick:lie', g.beat);
    expect(act(half, 'c', 'pick:true', g.beat)).toBe(half);
    const done = act(half, 'd', 'pick:true', g.beat);
    expect(done).toMatchObject({ phase: 'result', hand: { a: 2, b: 1, c: 1, d: 0 }, back: ['c'], result: { right: ['c'], returned: ['c'] } });
    expect(next(done)).toMatchObject({ phase: 'saying', total: 4 });
    expect(next(done).dice.c).toHaveLength(1);
  });
  it('doesn’t wait for ever, and asks again next time', () => {
    const g = skip(doubted());
    expect(g).toMatchObject({ phase: 'result', back: [], hand: { c: 0, d: 0 } });
    expect(go(next(g), 'say:1:6', 'liar').phase).toBe('backing');
  });
  it('works once, and not once the game is won', () => {
    const out = go(game({ a: [2, 3], b: [4, 5], c: [] }, { back: ['c'] }), 'say:1:3', 'liar');
    expect(out).toMatchObject({ phase: 'result', picks: {} });
    const last = go(game({ a: [2], b: [4, 5], c: [] }), 'say:1:3', 'liar');
    expect(last.phase).toBe('backing');
    expect(act(last, 'c', 'pick:lie', last.beat)).toMatchObject({ hand: { a: 0, c: 0 }, back: [], result: { right: ['c'], returned: [] } });
    expect(go(game({ a: [2], b: [4], c: [] }), 'say:1:3', 'liar').phase).toBe('result'); // one of them must go, so there's nothing to win
  });
});

describe('running out of time', () => {
  it('says the lowest step up, and gives less time until they press something', () => {
    const g = game({ a: [2, 3], b: [4, 5], c: [5, 6] });
    expect(deadline(g).ms).toBe(TURN_MS);
    const first = skip(g, () => 0.5);
    expect(first).toMatchObject({ turn: 'b', slow: ['a'], said: { count: 1, face: 4, late: true } });
    const round = go(first, 'say:1:6');
    expect(skip(round)).toMatchObject({ said: { count: 2, face: 2, late: true } });
    const again = go(round, 'say:2:2');
    expect(deadline(again).ms).toBe(SLOW_MS);
    expect(go(again, 'say:2:3').slow).toEqual([]);
  });
});

describe('someone leaving', () => {
  const three = () => game({ a: [2, 3], b: [4, 5], c: [5, 6] });
  it('keeps their dice in the round, and moves on if it was their turn', () => {
    const g = go(three(), 'say:1:5');
    const gone = remove(g, 'b');
    expect(gone).toMatchObject({ turn: 'c', total: 6, stray: [4, 5], order: ['a', 'c'], beat: g.beat + 1 });
    expect(go(gone, 'say:2:5', 'liar').result).toMatchObject({ count: 2, truth: true, loser: 'a' });
    expect(next(go(gone, 'liar'))).toMatchObject({ total: 3, stray: [] });
  });
  it('still settles what they said, and nobody loses a die for them', () => {
    const g = remove(go(three(), 'say:1:3', 'say:2:3'), 'b');
    const done = go(g, 'liar');
    expect(done).toMatchObject({ result: { count: 1, truth: false, loser: null }, hand: { a: 2, c: 2 } });
    expect(next(done)).toMatchObject({ phase: 'saying', turn: 'c' });
  });
  it('ends it when one is left with dice, even if someone could have come back', () => {
    expect(remove(game({ a: [2, 3], b: [4], c: [] }), 'a')).toMatchObject({ phase: 'over', winner: 'b' });
    const won = go(game({ a: [2], b: [4, 5], c: [] }, { back: ['c'] }), 'say:1:3', 'liar');
    expect(remove(won, 'b')).toMatchObject({ phase: 'over', winner: 'a' }); // the winner left before the end
  });
  it('doesn’t hold up the picks or the next round', () => {
    const g = go(game({ a: [2, 3], b: [4, 5], c: [] }), 'say:1:3', 'liar');
    expect(remove(g, 'c').phase).toBe('result');
    const done = go(three(), 'say:1:3', 'liar');
    const ready = act(act(done, 'b', 'next', done.beat), 'c', 'next', done.beat);
    expect(remove(ready, 'a')).toMatchObject({ phase: 'saying', turn: 'b' });
  });
  it('works for anyone at any point', () => {
    for (let seed = 1; seed < 400; seed++) {
      const random = seeded(seed * 104729), n = 3 + (seed % 3);
      let g = createGame(IDS.slice(0, n), { mode: 'classic', length: 'medium', random });
      for (let i = Math.floor(random() * 60); i > 0 && g.phase !== 'over'; i--) g = random() < 0.4 && g.said && g.phase === 'saying' ? act(g, g.turn, 'liar', g.beat, random) : skip(g, random);
      while (g.phase !== 'over') {
        g = remove(g, g.order[Math.floor(random() * g.order.length)], random);
        if (g.phase !== 'over') { expect(holding(g).length).toBeGreaterThan(g.phase === 'result' ? 0 : 1); if (g.phase === 'saying') expect(g.hand[g.turn]).toBeGreaterThan(0); g = skip(g, random); }
      }
      expect(g.order).toContain(g.winner);
    }
  });
});

describe('secrets', () => {
  const dice = { a: [2, 3], b: [4, 5], c: [], d: [] };
  it('hides everyone else’s dice until they’re up', () => {
    const g = game(dice, { back: ['d'], stray: [6] });
    expect(visible(g, 'a').dice).toEqual({ a: [2, 3], b: null, c: [], d: [] });
    expect(visible(g, 'c').dice).toEqual({ a: null, b: null, c: [], d: [] });
    expect(visible(g, 'late').dice).toEqual({ a: null, b: null, c: [], d: [] });
    expect(visible(g, 'a').stray).toBeUndefined();
    expect(visible(g, 'd')).toEqual(g); // out for good, so they see it all
  });
  it('hides who people think is right', () => {
    let g = go(game({ ...dice, e: [] }, { back: ['e'] }), 'say:1:3', 'liar');
    g = act(g, 'c', 'pick:lie', g.beat);
    expect(visible(g, 'c').picks).toEqual({ c: 'lie', d: null });
    for (const id of ['a', 'd', 'e']) expect(visible(g, id).picks).toEqual({ c: 'in', d: null });
    expect(visible(skip(g), 'a').dice).toEqual({ ...dice, e: [] });
  });
});

it('always ends, with one winner, whatever people press', () => {
  for (let seed = 1; seed < 300; seed++) {
    const random = seeded(seed * 7919), n = 3 + (seed % 3);
    let g = createGame(IDS.slice(0, n), { mode: 'classic', length: ['short', 'medium', 'long'][seed % 3], random }), steps = 0;
    for (; g.phase !== 'over' && steps < 5000; steps++) {
      if (g.phase === 'saying') g = random() < 0.25 && g.said ? act(g, g.turn, 'liar', g.beat, random) : skip(g, random);
      else if (g.phase === 'backing') g = act(g, Object.keys(g.picks).find((id) => g.picks[id] === null), random() < 0.5 ? 'pick:true' : 'pick:lie', g.beat, random);
      else g = skip(g, random);
      expect(JSON.parse(JSON.stringify(g))).toEqual(g);
    }
    expect(g.phase).toBe('over');
    expect(holding(g)).toEqual([g.winner]);
    expect(new Set(Object.values(g.scores)).size).toBe(n - 1); // only the last two share a round
  }
});
