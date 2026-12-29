import { describe, expect, it } from 'vitest';
import { act, createGame, deadline, guesser, guessing, isDone, range, remove, settings, skip, upNext, visible } from '../src/games/spoof/rules.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const game = (ids = ['a', 'b', 'c'], more = {}) => createGame(ids, { mode: 'classic', length: 'medium', ...more });
const hideAll = (g, coins) => Object.entries(coins).reduce((s, [id, n]) => act(s, id, `hide:${n}`, g.beat), g);
const guess = (g, ...said) => said.reduce((s, n) => (n === null ? skip(s) : act(s, guesser(s), `guess:${n}`, s.beat)), g);
const next = (g, seed = 3) => g.order.reduce((s, id) => act(s, id, 'next', g.beat, seeded(seed)), g);

describe('a round', () => {
  it('hides, guesses in turn, then counts', () => {
    let g = hideAll(game(), { a: 3, b: 0 });
    expect(g.phase).toBe('hiding');
    g = hideAll(g, { c: 2 });
    expect(g).toMatchObject({ phase: 'guessing', target: 'a' });
    expect(guesser(g)).toBe('a');
    g = guess(g, 6, 5, 4);
    expect(g).toMatchObject({ phase: 'result', scores: { a: 0, b: 5, c: 0 }, result: { total: 5, off: 0, best: ['b'] } });
  });
  it('gives 2 to the closest when nobody is spot on, and to both if they’re level', () => {
    const g = hideAll(game(), { a: 1, b: 1, c: 1 });
    expect(guess(g, 6, 5, 7).scores).toEqual({ a: 0, b: 2, c: 0 });
    expect(guess(g, 2, 4, 7).scores).toEqual({ a: 2, b: 2, c: 0 });
  });
  it('refuses a taken number, an impossible one, someone else’s turn and an old tap', () => {
    const g = hideAll(game(), { a: 2, b: 0, c: 1 });
    for (const n of [0, 1, 9, 10, 99]) expect(act(g, 'a', `guess:${n}`, g.beat)).toBe(g);
    expect(act(g, 'b', 'guess:4', g.beat)).toBe(g);
    const on = guess(g, 4);
    expect(act(on, 'b', 'guess:4', on.beat)).toBe(on);
    expect(act(on, 'b', 'guess:7', on.beat)).toBe(on); // b hid none, so 6 at most
    expect(act(on, 'b', 'guess:5', g.beat)).toBe(on);
  });
  it('can’t be hidden twice, or with more than 3', () => {
    const g = act(game(), 'a', 'hide:3', 1);
    expect(act(g, 'a', 'hide:1', 1)).toBe(g);
    expect(act(g, 'b', 'hide:4', 1)).toBe(g);
  });
});

describe('reading the first guesser', () => {
  const ready = () => hideAll(game(), { a: 3, b: 0, c: 1 });
  it('opens after the first guess, can be changed, and pays 1', () => {
    let g = ready();
    expect(act(g, 'b', 'read:3', g.beat)).toBe(g);
    g = guess(g, 6);
    expect(act(g, 'a', 'read:3', g.beat)).toBe(g); // not about yourself
    const before = g.beat;
    g = guess(act(act(g, 'c', 'read:1', g.beat), 'b', 'read:2', g.beat), 5);
    g = act(g, 'c', 'read:3', before); // tapped just before b guessed
    g = guess(g, 4);
    expect(g).toMatchObject({ result: { readers: ['c'], won: { c: 6 } }, scores: { a: 0, b: 0, c: 6 } });
    expect(act(g, 'b', 'read:3', g.beat)).toBe(g);
  });
  it('is left out with 2 players', () => expect(hideAll(game(['a', 'b']), { a: 1, b: 1 }).target).toBeNull());
  it('is void if they go, but their coins still count', () => {
    let g = guess(ready(), 6);
    g = remove(act(g, 'b', 'read:3', g.beat), 'a');
    expect(g).toMatchObject({ phase: 'guessing', target: null, stray: 3 });
    expect(guesser(g)).toBe('b');
    expect(guess(g, 5, 4)).toMatchObject({ result: { total: 4, readers: [] }, scores: { b: 0, c: 5 } });
  });
});

describe('secrets', () => {
  it('sends each phone only its own coins and read until the cups are up', () => {
    let g = act(game(), 'a', 'hide:3', 1);
    expect(visible(g, 'b').coins).toEqual({ a: 'in', b: null, c: null });
    g = guess(hideAll(g, { b: 0, c: 1 }), 6);
    g = act(g, 'b', 'read:2', g.beat);
    expect(visible(g, 'c')).toMatchObject({ coins: { a: 'in', b: 'in', c: 1 }, reads: { b: 'in' }, result: null });
    expect(visible(g, 'late').coins).toEqual({ a: 'in', b: 'in', c: 'in' });
    expect(visible(remove(g, 'a'), 'b')).not.toHaveProperty('stray');
    expect(visible(guess(g, 5, 4), 'c').coins).toEqual({ a: 3, b: 0, c: 1 });
  });
});

describe('running out of time', () => {
  it('hides a random number, then misses the guess and gets less time until the next one', () => {
    let g = skip(act(game(), 'b', 'hide:2', 1), () => 0.99);
    expect(g).toMatchObject({ phase: 'guessing', coins: { a: 3, b: 2, c: 3 }, dealt: ['a', 'c'] });
    expect(deadline(g).ms).toBe(15_000);
    g = guess(g, null, 5, 8);
    expect(g).toMatchObject({ phase: 'result', slow: ['a'], guesses: { a: null }, result: { best: ['c'] } });
    g = skip(g, seeded(3));
    g = hideAll(g, { a: 1, b: 1, c: 1 });
    while (guesser(g) !== 'a') g = guess(g, guesser(g) === 'b' ? 5 : 4);
    expect(deadline(g).ms).toBe(5_000);
    expect(act(g, 'a', 'guess:3', g.beat).slow).toEqual([]);
  });
  it.each(['classic', 'together', 'old'])('ends by itself if everyone has gone in %s', (mode) => {
    let g = game(undefined, { mode });
    for (let i = 0; i < 200 && g.phase !== 'over'; i++) g = skip(g, seeded(i + 1));
    expect(g.phase).toBe('over');
  });
  it('copes when nobody guesses', () => {
    const g = guess(skip(game()), null, null, null);
    expect(g).toMatchObject({ phase: 'result', result: { off: null, best: [], won: {} } });
  });
});

describe('the whole game', () => {
  it('sends the leader first and last place last, and moves the start round between games', () => {
    expect(game(['a', 'b', 'c'], { first: 4 }).order).toEqual(['b', 'c', 'a']);
    const g = next({ ...guess(hideAll(game(), { a: 0, b: 0, c: 0 }), 1, 2, 0), scores: { a: 1, b: 9, c: 4 } });
    expect(g).toMatchObject({ phase: 'hiding', round: 2, order: ['b', 'c', 'a'], line: ['b', 'c', 'a'] });
  });
  it('sets the number of rounds by the size of the group', () => {
    expect([2, 4, 5, 6, 7, 8].map((n) => settings('classic', 'medium', n).rounds)).toEqual([8, 8, 7, 7, 5, 5]);
  });
  const last = (scores) => ({ ...game(), round: 8, scores });
  it('pays double in the last round, then ends', () => {
    const g = guess(hideAll(last({ a: 0, b: 9, c: 0 }), { a: 1, b: 1, c: 1 }), 3, 4, 5);
    expect(g).toMatchObject({ scores: { a: 10, b: 9, c: 0 }, level: ['a'] });
    expect(next(g)).toMatchObject({ phase: 'over', winner: 'a' });
  });
  it('plays extra rounds for the leaders only, until one is closest', () => {
    let g = guess(hideAll(last({ a: 0, b: 10, c: 3 }), { a: 1, b: 1, c: 1 }), 3, 4, 5);
    expect(upNext(g)).toBe('extra');
    g = next(g);
    expect(g).toMatchObject({ phase: 'hiding', round: 9 });
    expect([...g.line].sort()).toEqual(['a', 'b']);
    g = hideAll(g, { a: 1, b: 1, c: 1 });
    expect(g.target).toBeNull();
    const again = next(guess(g, 2, 4)); // both one out
    expect(again).toMatchObject({ phase: 'hiding', round: 10 });
    const done = guess(g, 4, 3);
    expect(done).toMatchObject({ scores: { a: 10, b: 10, c: 3 }, level: [g.line[1]] }); // no points for it
    expect(next(done)).toMatchObject({ phase: 'over', winner: g.line[1] });
    expect(remove(g, 'a')).toMatchObject({ phase: 'over', winner: 'b' });
  });
  it.each(['classic', 'together', 'old'])('survives anyone being removed at any moment in %s', (mode) => {
    for (let seed = 1; seed <= 300; seed++) {
      const random = seeded(seed);
      let g = game(['a', 'b', 'c', 'd', 'e'], { mode, length: 'short' });
      for (let i = 0; i < 400 && g.phase !== 'over'; i++) {
        const id = g.order[Math.floor(random() * g.order.length)];
        if (random() < 0.02) g = remove(g, id, random);
        else if (random() < 0.05) g = skip(g, random);
        else g = act(g, id, ['hide', 'guess', 'read'][Math.floor(random() * 3)] + `:${Math.floor(random() * 16)}`, g.beat, random);
        if (g.phase === 'result') g = next(g, seed);
        expect(new Set(g.order).size).toBe(g.order.length);
        if (g.phase === 'guessing') expect(g.order).toContain(guesser(g) ?? guessing(g)[0]);
      }
      while (g.phase !== 'over') g = skip(g, random);
      expect(g.order).toContain(g.winner);
    }
  });
});

describe('All at Once', () => {
  const together = (ids, more = {}) => ({ ...game(ids, { mode: 'together' }), ...more });
  const say = (g, said) => Object.entries(said).reduce((s, [id, n]) => act(s, id, `guess:${n}`, g.beat), g);
  it('takes guesses in any order, lets people say the same, and keeps them secret', () => {
    let g = hideAll(together(), { a: 1, b: 1, c: 1 });
    expect(g).toMatchObject({ phase: 'guessing', target: null });
    g = say(g, { c: 3, a: 3 });
    expect(act(g, 'c', 'guess:4', g.beat)).toBe(g);
    expect(act(g, 'b', 'guess:8', g.beat)).toBe(g); // b hid one, so 7 at most
    expect(visible(g, 'b').guesses).toEqual({ c: 'in', a: 'in' });
    expect(guessing(g)).toEqual(['b']);
    expect(say(g, { b: 5 })).toMatchObject({ phase: 'result', scores: { a: 5, b: 0, c: 5 } });
  });
  it('shows everyone the leader’s coins, and what that rules out', () => {
    const ended = { ...guess(hideAll(game(), { a: 0, b: 0, c: 0 }), 1, 2, 0), mode: 'together' };
    let g = next({ ...ended, scores: { a: 1, b: 9, c: 4 } });
    expect(g.shown).toBe('b');
    g = act(g, 'b', 'hide:2', g.beat);
    expect(visible(g, 'a').coins.b).toBe('in'); // not until everyone has hidden
    g = hideAll(g, { a: 1, c: 3 });
    expect(visible(g, 'a').coins).toEqual({ a: 1, b: 2, c: 'in' });
    expect([range(g, 'a'), range(g, 'b')]).toEqual([[3, 6], [2, 8]]);
    expect(remove(g, 'b')).toMatchObject({ shown: null, stray: 2, phase: 'guessing' });
    expect(next({ ...ended, scores: { a: 5, b: 5, c: 5 } }).shown).toBeNull();
    const two = { ...hideAll(together(['a', 'b']), { a: 1, b: 1 }) };
    expect(next({ ...skip(two), scores: { a: 5, b: 0 } }).shown).toBeNull();
  });
  it('counts when time runs out, or the last one to guess leaves', () => {
    const g = say(hideAll(together(), { a: 1, b: 1, c: 1 }), { a: 4, b: 5 });
    expect(skip(g)).toMatchObject({ phase: 'result', guesses: { c: null }, result: { best: ['a'] } });
    expect(remove(g, 'c')).toMatchObject({ phase: 'result', result: { total: 3, best: ['a'] } });
    const one = remove(say(hideAll(together(), { a: 1, b: 1, c: 1 }), { b: 5 }), 'a');
    expect(one).toMatchObject({ phase: 'guessing', beat: g.beat }); // c's tap still counts
  });
  it('pays triple in the last round, and plays off a shared lead', () => {
    const g = say(hideAll(together(undefined, { round: 8 }), { a: 1, b: 1, c: 1 }), { a: 3, b: 3, c: 5 });
    expect(g).toMatchObject({ scores: { a: 15, b: 15, c: 0 }, level: ['a', 'b'] });
    const extra = hideAll(next(g), { a: 1, b: 1, c: 1 });
    expect(guessing(extra).sort()).toEqual(['a', 'b']);
    expect(next(say(extra, { a: 3, b: 5 }))).toMatchObject({ phase: 'over', winner: 'a' });
  });
});

describe('Old School', () => {
  const old = (more = {}) => ({ ...game(undefined, { mode: 'old' }), ...more });
  it('takes a coin from whoever is spot on, and nobody else', () => {
    const g = guess(hideAll(old(), { a: 1, b: 1, c: 1 }), 4, 3, 5);
    expect(g).toMatchObject({ target: null, hand: { a: 3, b: 2, c: 3 }, scores: { a: 0, b: 1, c: 0 } });
    expect(guess(hideAll(old(), { a: 1, b: 1, c: 1 }), 4, 2, 5)).toMatchObject({ hand: { a: 3, b: 3, c: 3 }, result: { won: {} } });
  });
  it('lets nobody hide more than they have left, and narrows the total', () => {
    let g = old({ hand: { a: 1, b: 3, c: 2 } });
    expect(act(g, 'a', 'hide:2', g.beat)).toBe(g);
    g = hideAll(g, { a: 1, b: 0, c: 2 });
    expect(['a', 'b', 'c'].map((id) => range(g, id))).toEqual([[1, 6], [0, 3], [2, 6]]);
    for (let seed = 1; seed < 30; seed++) expect(skip(old({ hand: { a: 1, b: 3, c: 2 } }), seeded(seed)).coins.a).toBeLessThan(2);
  });
  it('ends as soon as someone has none left', () => {
    const g = guess(hideAll(old({ round: 4, hand: { a: 3, b: 1, c: 2 }, scores: { a: 0, b: 2, c: 1 } }), { a: 1, b: 1, c: 1 }), 4, 3, 5);
    expect(isDone(g)).toBe(true);
    expect(next(g)).toMatchObject({ phase: 'over', winner: 'b' });
    expect(next(remove(g, 'b'))).toMatchObject({ phase: 'hiding', round: 5 }); // they left, so it goes on
  });
  it('is won by whoever has fewest when the rounds run out, with an extra round if they’re level', () => {
    const last = (scores, hand) => guess(hideAll(old({ round: 10, scores, hand }), { a: 0, b: 0, c: 0 }), 1, 2, 3);
    expect(next(last({ a: 0, b: 2, c: 1 }, { a: 3, b: 1, c: 2 }))).toMatchObject({ phase: 'over', winner: 'b' });
    const g = hideAll(next(last({ a: 1, b: 1, c: 0 }, { a: 2, b: 2, c: 3 })), { a: 1, b: 1, c: 1 });
    expect([...g.line].sort()).toEqual(['a', 'b']);
    expect(next(guess(g, 3, 5))).toMatchObject({ phase: 'over', winner: g.line[0] });
  });
});
