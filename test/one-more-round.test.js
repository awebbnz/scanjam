import { describe, expect, it } from 'vitest';
import { act, callPays, createGame, deadline, remove, skip, upNext, visible } from '../src/games/one-more-round/rules.js';

const IDS = ['a', 'b', 'c', 'd'];
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const zeros = (ids, n = 0) => Object.fromEntries(ids.map((id) => [id, n]));

/** A night with these cards coming, first to last. The first is already showing. */
function night(cards, { mode = 'classic', ids = IDS, scores = zeros(ids), on = 1, nights = 5, contenders = null } = {}) {
  const g = createGame(ids, { mode, length: 'medium', random: seeded(5) });
  const cab = on === 1 || contenders ? [] : ids.filter((id) => scores[id] < Math.max(...Object.values(scores))).sort((x, y) => scores[x] - scores[y]).slice(0, Math.ceil(ids.length / 2));
  return skip({ ...g, nights, night: on, scores, contenders, cab, inn: contenders ?? ids, phase: 'reveal', card: null, seen: [], prizes: 0, pocket: 0, jar: 0, picks: {}, home: {}, deck: [...cards].reverse() });
}
/** Everyone still in picks: those named go home, the rest stay. */
const go = (g, ...ids) => g.inn.reduce((s, id) => act(s, id, ids.includes(id) ? 'go' : 'stay', g.beat), g);
const on = (g) => { expect(g.phase).toBe('reveal'); return skip(g); };

describe('a night', () => {
  it('pays 2, then 3, then 4, with 4 a time in the tip jar', () => {
    let g = night(['quiz', 'raffle', 'sing', 'board']);
    expect(g).toMatchObject({ phase: 'picking', pocket: 2, jar: 4, card: { name: 'quiz', plus: 2 } });
    g = on(go(g));
    expect(g).toMatchObject({ pocket: 5, jar: 8 });
    g = on(go(g));
    expect(g).toMatchObject({ phase: 'picking', pocket: 5, jar: 8, seen: ['sing'], card: { name: 'sing', plus: null } });
    expect(on(go(g))).toMatchObject({ pocket: 9, jar: 12 });
  });

  it('shares the jar between those who leave, and keeps the odd coins in it', () => {
    let g = go(night(['quiz', 'dog', 'raffle']), 'a', 'b', 'c');
    expect(g).toMatchObject({ phase: 'reveal', inn: ['d'], jar: 1, scores: { a: 3, b: 3, c: 3, d: 0 }, home: { a: 3, b: 3, c: 3 } });
    expect(g.left).toContainEqual({ id: 'a', pocket: 2, tips: 1 });
    g = go(on(g), 'd');
    expect(g).toMatchObject({ phase: 'home', scores: { d: 3 }, inn: [] }); // the last one out ends the night
  });

  it('bars everyone still in when a warning comes up twice', () => {
    const g = on(go(on(go(night(['quiz', 'dog', 'dog']))), 'a'));
    expect(g).toMatchObject({ phase: 'barred', card: { name: 'dog' }, scores: { a: 6, b: 0, c: 0, d: 0 } });
    expect(g.dropped).toEqual(['b', 'c', 'd'].map((id) => ({ id, kept: 0, lost: 2 })));
  });

  it('turns the next card by itself until someone has coins, and throws back repeats', () => {
    let g = night(['dog', 'dog', 'sing', 'quiz', 'dog']);
    expect(g).toMatchObject({ phase: 'opening', seen: ['dog'] });
    expect(act(g, 'a', 'go', g.beat)).toBe(g);
    g = skip(g);
    expect(g).toMatchObject({ phase: 'opening', seen: ['dog', 'sing'] });
    g = skip(g);
    expect(g).toMatchObject({ phase: 'picking', pocket: 2 });
    expect(on(go(g)).phase).toBe('barred');
  });

  it('sends home anyone who hasn’t picked in time', () => {
    const g = night(['quiz', 'raffle']);
    const half = act(g, 'a', 'stay', g.beat);
    expect(deadline(half)).toMatchObject({ ms: 15_000 });
    expect(deadline(half).then(half)).toMatchObject({ phase: 'reveal', inn: ['a'] });
  });

  it('closes if the cards ever run out, with everyone safe', () => {
    expect(on(go(night(['quiz'])))).toMatchObject({ phase: 'home', scores: { a: 3, b: 3, c: 3, d: 3 } });
  });

  it('ignores a second pick, an old one, and people who aren’t in', () => {
    const g = act(night(['quiz', 'raffle', 'tenner']), 'a', 'stay', 0);
    const picked = act(g, 'a', 'stay', g.beat);
    expect(act(picked, 'a', 'go', g.beat)).toBe(picked);
    expect(act(picked, 'b', 'go', g.beat - 1)).toBe(picked);
    expect(act(picked, 'z', 'go', g.beat)).toBe(picked);
    const gone = on(go(g, 'b'));
    expect(act(gone, 'b', 'stay', gone.beat)).toBe(gone);
  });
});

describe('ways back', () => {
  it('gives cab fare to the bottom half from the second night, never to a leader', () => {
    const scores = { a: 10, b: 0, c: 30, d: 20 };
    const start = (extra) => skip({ ...night(['quiz']), phase: 'home', scores, ...extra });
    expect(start({ night: 1 }).cab).toEqual(['a', 'b']);
    expect(start({ night: 1, scores: zeros(IDS, 7) }).cab).toEqual([]);
    expect(createGame(IDS, { mode: 'classic', length: 'medium' }).cab).toEqual([]);
    const g = on(go(on(go(on(go(night(['raffle', 'quiz', 'dog', 'dog'], { scores, on: 2 })))))));
    expect(g).toMatchObject({ phase: 'barred', pocket: 5, scores: { a: 12, b: 2, c: 30, d: 20 } });
  });

  it('pays triple on the last night, tips and calls too', () => {
    expect(night(['quiz'], { on: 5 })).toMatchObject({ pocket: 6, jar: 12, card: { plus: 6 } });
    expect(callPays({ night: 5, nights: 5, order: IDS }, 'barred')).toBe(9);
  });

  it('pays a right call, and more for “home” in a bigger group', () => {
    const left = go(night(['quiz', 'raffle', 'dog', 'dog']), 'a', 'b');
    let g = act(left, 'a', 'call:barred', left.beat);
    expect(visible(g, 'b').calls).toEqual({ a: 'in', b: null });
    expect(act(g, 'c', 'call:home', g.beat)).toBe(g); // still in
    g = on(g);
    g = act(g, 'b', 'call:barred', g.beat - 1); // sent just before the card turned
    g = act(g, 'b', 'call:home', g.beat); // a change of mind
    expect(g.calls).toEqual({ a: 'barred', b: 'home' });
    g = go(g);
    expect(act(g, 'b', 'call:barred', g.beat)).toBe(g); // too late
    const barred = on(go(on(g)));
    expect(barred).toMatchObject({ phase: 'barred', called: [{ id: 'a', coins: 3 }], scores: { a: 7, b: 4 } });
    expect(go(on(g), 'c', 'd')).toMatchObject({ phase: 'home', called: [{ id: 'b', coins: 6 }], scores: { a: 4, b: 10 } });
    expect(callPays({ night: 1, nights: 5, order: ['a', 'b', 'c'] }, 'home')).toBe(3);
  });
});

describe('game types', () => {
  it('Sneak Out grows the jar by each card, and only pays someone who leaves alone', () => {
    let g = on(go(night(['quiz', 'raffle', 'tenner'], { mode: 'sneak' })));
    expect(g).toMatchObject({ pocket: 5, jar: 5 });
    g = go(g, 'a', 'b');
    expect(g).toMatchObject({ jar: 5, scores: { a: 5, b: 5 } });
    g = go(on(g), 'c');
    expect(g).toMatchObject({ jar: 0, scores: { c: 18 } });
  });
  it('Rowdy pays 4, 6, 8 and has four kinds of warning', () => {
    expect(on(go(night(['quiz', 'raffle'], { mode: 'rowdy' })))).toMatchObject({ pocket: 10, jar: 8 });
    const { deck, card } = createGame(IDS, { mode: 'rowdy', length: 'short', random: seeded(3) });
    expect(new Set([...deck, card.name]).has('dart')).toBe(false);
  });
  it('starts each night with three of every card', () => {
    const g = createGame(IDS, { mode: 'classic', length: 'short', random: seeded(9) });
    expect(g.deck.length + 1).toBe(30);
    expect([...g.deck, g.card.name].filter((name) => name === 'dog')).toHaveLength(3);
  });
});

describe('the end', () => {
  const ready = (g) => g.order.reduce((s, id) => act(s, id, 'next', g.beat, seeded(7)), g);
  it('goes on when everyone is ready, without repeating the same shuffle', () => {
    const g = go(night(['quiz']), ...IDS);
    const some = act(g, 'a', 'next', g.beat);
    expect(some).toMatchObject({ phase: 'home', ready: ['a'] });
    expect(ready(some)).toMatchObject({ night: 2, home: {}, seen: expect.any(Array) });
    expect(skip(g, seeded(1)).deck).not.toEqual(skip(g, seeded(2)).deck);
  });
  it('names the winner after the last night', () => {
    const g = go(night(['quiz'], { on: 5, scores: { a: 1, b: 9, c: 2, d: 3 } }), ...IDS);
    expect(upNext(g)).toBe('over');
    expect(ready(g)).toMatchObject({ phase: 'over', winner: 'b' });
    expect(deadline(ready(g))).toBeNull();
  });
  it('plays an extra night between the leaders if they’re level', () => {
    let g = go(night(['quiz'], { on: 5, scores: { a: 9, b: 9, c: 2, d: 3 } }), ...IDS);
    expect(upNext(g)).toBe('extra');
    g = ready(g);
    expect(g).toMatchObject({ night: 6, contenders: ['a', 'b'], inn: ['a', 'b'], cab: [] });
    g = go(night(['quiz', 'raffle'], { on: 6, scores: g.scores, contenders: ['a', 'b'] }), 'a');
    g = go(on(g), 'b');
    expect(skip(g)).toMatchObject({ phase: 'over', winner: 'b' }); // 9 with the tips, against 6
    expect(remove(g, 'b')).toMatchObject({ phase: 'over', winner: 'a' });
  });
  it('remembers the best night', () => {
    const g = go(night(['quiz', 'raffle']), 'a');
    expect(g.best).toMatchObject({ id: 'a', coins: 6, alone: true });
    expect(go(on(g), 'b').best).toMatchObject({ id: 'b', coins: 9, night: 1 }); // 5, and the 4 tips since
  });
});

it('copes with someone being removed at any moment', () => {
  const g = night(['quiz', 'raffle', 'dog']);
  const waiting = ['a', 'b', 'c'].reduce((s, id) => act(s, id, 'stay', g.beat), g);
  expect(remove(waiting, 'd')).toMatchObject({ phase: 'reveal', order: ['a', 'b', 'c'] }); // they were the last to pick
  const alone = go(g, 'a', 'b', 'c');
  expect(skip(remove(alone, 'd'))).toMatchObject({ phase: 'home', inn: [] });
  for (let seed = 1; seed < 60; seed++) {
    const random = seeded(seed * 977);
    let s = createGame(IDS, { mode: ['classic', 'sneak', 'rowdy'][seed % 3], length: 'short', random });
    for (let i = 0; i < 3000 && s.phase !== 'over'; i++) {
      const id = IDS[Math.floor(random() * 4)];
      const roll = random();
      s = roll < 0.004 && s.order.length > 2 ? remove(s, id, random) : roll < 0.1 ? skip(s, random)
        : act(s, id, ['go', 'stay', 'stay', 'next', 'call:home', 'call:barred'][Math.floor(random() * 6)], s.beat, random);
      expect(JSON.parse(JSON.stringify(s))).toEqual(s);
      expect(s.inn.every((x) => s.order.includes(x))).toBe(true);
      expect(visible(s, 'a').deck).toBeUndefined();
      expect(Math.min(s.jar, s.pocket, ...Object.values(s.scores))).toBeGreaterThanOrEqual(0);
    }
    expect(s).toMatchObject({ phase: 'over' });
    expect(s.order).toContain(s.winner);
  }
});
