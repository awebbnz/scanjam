import { describe, expect, it } from 'vitest';
import {
  act, createGame, currentPlayer, removePlayer, MODES, rollPigs, scoreRoll, skipTurn, visible, BETS, betsOn, combinations, helpLevel, HELP, poseOdds, POSE_ODDS, closeBets, deadline,
} from '../src/games/hogwash/rules.js';

// Random source that replays fixed values: [touching?, pig one, pig two]
const seq = (...v) => () => v.shift();
const NO = 0.5; // not touching
const PLAIN = 0.1, SPOT = 0.5, BACK = 0.7;
const splitRoll = () => seq(NO, PLAIN, SPOT);
const backs = () => seq(NO, BACK, BACK);
const pile = () => seq(0, PLAIN, PLAIN);

describe('scoring', () => {
  it.each([
    ['sideSpot', 'sideSpot', 'score', 1], ['sidePlain', 'sidePlain', 'score', 1],
    ['sideSpot', 'sidePlain', 'split', 0], ['back', 'back', 'score', 20],
    ['feet', 'feet', 'score', 20], ['nose', 'nose', 'score', 40],
    ['cheek', 'cheek', 'score', 60], ['back', 'feet', 'score', 10],
    ['nose', 'cheek', 'score', 25], ['nose', 'sidePlain', 'score', 10],
  ])('%s + %s', (a, b, kind, points) => {
    expect(scoreRoll(a, b)).toMatchObject({ kind, points });
    expect(scoreRoll(b, a)).toMatchObject({ kind, points });
  });
  it('touching beats any pose', () => {
    expect(scoreRoll('cheek', 'cheek', true)).toMatchObject({ kind: 'pile', points: 0 });
  });
});

describe('turns', () => {
  it('adds up rolls, then banks and moves on', () => {
    let g = createGame(['a', 'b']);
    g = act(g, 'a', 'roll', g.rollId, backs());
    g = act(g, 'a', 'roll', g.rollId, backs());
    expect(g).toMatchObject({ pot: 40, scores: { a: 0 } });
    g = act(g, 'a', 'bank', g.rollId);
    expect(g).toMatchObject({ pot: 0, scores: { a: 40, b: 0 } });
    expect(currentPlayer(g)).toBe('b');
  });
  it('a split loses the pot but keeps banked points', () => {
    let g = { ...createGame(['a', 'b']), scores: { a: 34, b: 0 }, pot: 27 };
    g = act(g, 'a', 'roll', g.rollId, splitRoll());
    expect(g).toMatchObject({ phase: 'lost', lost: 27, pot: 0, scores: { a: 34 } });
    expect(currentPlayer(act(g, 'a', 'pass', g.rollId))).toBe('b');
  });
  it('a pile loses banked points too', () => {
    let g = { ...createGame(['a', 'b']), scores: { a: 34, b: 9 }, pot: 27 };
    g = act(g, 'a', 'roll', g.rollId, pile());
    expect(g).toMatchObject({ phase: 'lost', lost: 61, scores: { a: 0, b: 9 } });
  });
  it('ignores out-of-turn and invalid actions', () => {
    const g = createGame(['a', 'b']);
    expect(act(g, 'b', 'roll', g.rollId, backs())).toBe(g);
    expect(act(g, 'a', 'bank', g.rollId)).toBe(g);
    expect(act(g, 'a', 'pass', g.rollId)).toBe(g);
    expect(act(g, 'a', 'nonsense', g.rollId)).toBe(g);
  });
  it('ignores a double tap', () => {
    const g = createGame(['a', 'b']);
    const once = act(g, 'a', 'roll', 0, backs());
    expect(act(once, 'a', 'roll', 0, backs())).toBe(once);
  });
  it('skipping loses the pot', () => {
    const g = { ...createGame(['a', 'b']), pot: 9, scores: { a: 5, b: 0 } };
    expect(skipTurn(g)).toMatchObject({ turn: 1, pot: 0, scores: { a: 5 } });
  });
  it('banking the target starts the last round, and the highest score wins', () => {
    const at = (scores, extra) => ({ ...createGame(['a', 'b', 'c']), scores, ...extra });
    const bank = (g, pot) => act({ ...g, pot }, currentPlayer(g), 'bank', g.rollId);
    let g = act({ ...at({ a: 80, b: 95, c: 0 }) }, 'a', 'roll', 0, backs());
    expect(g.allowed).toBeNull();
    g = act(g, 'a', 'bank', g.rollId);
    expect(g).toMatchObject({ phase: 'rolling', turn: 1, allowed: 1, scores: { a: 100 }, winner: null });
    g = bank(g, 20); // passes the target too: no extra round
    expect(g).toMatchObject({ turn: 2, allowed: 1 });
    const done = skipTurn(g);
    expect(done).toMatchObject({ phase: 'over', winner: 'b' });
    expect(act(done, 'a', 'roll', done.rollId, backs())).toBe(done);
    // The last in the round wins at once. Level leaders play on.
    const late = at({ a: 90, b: 0, c: 95 }, { turn: 2, taken: { a: 1, b: 1, c: 0 } });
    expect(bank(late, 5)).toMatchObject({ phase: 'over', winner: 'c' });
    expect(bank(bank(at({ a: 95, b: 95, c: 0 }), 5), 5)).toMatchObject({ phase: 'rolling', turn: 2 });
    expect(skipTurn(bank(bank(at({ a: 95, b: 95, c: 0 }), 5), 5))).toMatchObject({ level: ['a', 'b'], turn: 0 });
  });
});

describe('game types', () => {
  const start = (mode, extra) => ({ ...createGame(['a', 'b', 'c'], { mode }), ...extra });
  const bank = (g, pot) => { const ready = { ...g, pot }; return act(ready, currentPlayer(g), 'bank', g.rollId); };

  it('sets the target from the length and the number of players', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const targets = (length, mode) => [2, 4, 5, 6, 7, 8].map((n) => createGame(ids.slice(0, n), { mode, length }).target);
    expect(targets('short')).toEqual([50, 50, 30, 30, 20, 20]);
    expect(targets('medium')).toEqual([100, 100, 60, 60, 40, 40]);
    expect(targets('long')).toEqual([150, 150, 90, 90, 60, 60]);
    expect(targets('medium', 'wild')).toEqual([200, 200, 120, 120, 80, 80]);
    expect(createGame(ids, { mode: 'scratchings' }).scores.a).toBe(8);
    expect(createGame(ids, { mode: 'orders', length: 'short' })).toMatchObject({ target: null, turns: 3, allowed: 3 });
    const g = start('classic', { target: 50 });
    expect(bank(g, 49).phase).toBe('rolling');
    expect(bank(g, 49).allowed).toBeNull();
    expect(bank(g, 50).allowed).toBe(1);
  });
  it('Hog Wild multiplies each roll and starts again next turn', () => {
    let g = start('wild');
    g = act(g, 'a', 'roll', g.rollId, backs());
    g = act(g, 'a', 'roll', g.rollId, backs());
    g = act(g, 'a', 'roll', g.rollId, backs());
    expect(g).toMatchObject({ pot: 20 + 40 + 60, last: { points: 60, times: 3 } });
    g = act(g, 'a', 'bank', g.rollId);
    g = act(g, 'b', 'roll', g.rollId, backs());
    expect(g).toMatchObject({ pot: 20, last: { times: 1 } });
  });
  it('Last Orders gives five turns each, and the best score wins', () => {
    let g = start('orders');
    for (let i = 0; i < 14; i++) g = bank(g, i === 0 ? 200 : 1);
    expect(g).toMatchObject({ phase: 'rolling', turn: 2 });
    expect(bank(g, 1)).toMatchObject({ phase: 'over', winner: 'a' });
  });
  it('Last Orders: only level leaders play on, until one is ahead', () => {
    let g = start('orders');
    for (let i = 0; i < 15; i++) g = bank(g, i % 3 === 1 ? 1 : 5);
    expect(g).toMatchObject({ phase: 'rolling', level: ['a', 'c'], turn: 0 });
    g = bank(g, 5);
    expect(currentPlayer(g)).toBe('c');
    g = bank(g, 5);
    expect(g).toMatchObject({ phase: 'rolling', level: ['a', 'c'], turn: 0 });
    g = skipTurn(g);
    expect(bank(g, 1)).toMatchObject({ phase: 'over', winner: 'c' });
  });
  it('Last Orders ends properly when the last person to play leaves', () => {
    let g = start('orders');
    for (let i = 0; i < 14; i++) g = bank(g, i % 3 === 0 ? 9 : 1);
    expect(removePlayer(g, 'c')).toMatchObject({ phase: 'over', winner: 'a' });
  });
  it('rotates who starts, and rejects unknown types', () => {
    expect(createGame(['a', 'b', 'c'], { first: 4 }).order).toEqual(['b', 'c', 'a']);
    expect(() => createGame(['a', 'b'], { mode: 'constructor' })).toThrow();
  });
});

describe('one pig at a time', () => {
  const seeded = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);

  // Pork Scratchings pauses for bets, so it has no both-at-once version to compare with.
  it.each(Object.keys(MODES).filter((mode) => !MODES[mode].bets))('gives exactly the same %s games as tossing both', (mode) => {
    const play = (seed, separately) => {
      const random = seeded(seed);
      let g = createGame(['a', 'b'], { mode });
      const seen = [];
      while (g.phase !== 'over') {
        const id = currentPlayer(g);
        if (g.phase === 'lost') g = act(g, id, 'pass', g.rollId, random);
        else if (g.pot >= 20) g = act(g, id, 'bank', g.rollId, random);
        else if (separately) {
          g = act(g, id, 'toss', g.rollId, random);
          expect(g.phase).toBe('half');
          g = act(g, id, 'toss', g.rollId, random);
        } else g = act(g, id, 'roll', g.rollId, random);
        const { rollId, ...rest } = g;
        seen.push(rest);
      }
      return seen;
    };
    for (let seed = 1; seed <= 100; seed++) expect(play(seed, true)).toEqual(play(seed, false));
  });
  it('hides the second pig, and allows no banking or double tap between them', () => {
    const start = { ...createGame(['a', 'b']), pot: 15 };
    const g = act(start, 'a', 'toss', 0, seq(NO, BACK, SPOT));
    expect(visible(g)).toMatchObject({ first: 'back', last: null });
    expect(JSON.stringify(visible(g))).not.toContain('sideSpot');
    expect(act(g, 'a', 'bank', g.rollId)).toBe(g);
    expect(act(g, 'a', 'toss', 0)).toBe(g);
  });
  it('skipping halfway does not dodge a pile', () => {
    const start = { ...createGame(['a', 'b']), scores: { a: 60, b: 0 } };
    expect(skipTurn(act(start, 'a', 'toss', 0, pile()))).toMatchObject({ turn: 1, scores: { a: 0 } });
  });
});

describe('odds', () => {
  const seeded = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const splits = (help, n = 200_000) => {
    const random = seeded(11);
    let count = 0;
    for (let i = 0; i < n; i++) count += rollPigs(random, help).kind === 'split';
    return count / n;
  };
  it('add up to one', () => expect(POSE_ODDS.reduce((sum, [, odds]) => sum + odds, 0)).toBeCloseTo(1, 9));
  it('help means many more strong poses but only slightly fewer splits', () => {
    const [none, some, most] = HELP.map((help) => splits(help));
    expect(none).toBeCloseTo(0.156, 2);
    expect(some).toBeLessThan(none);
    expect(most).toBeGreaterThan(none - 0.025);
    const strong = HELP.map((help) => poseOdds(help).slice(4).reduce((sum, [, odds]) => sum + odds, 0));
    expect(strong[1] / strong[0]).toBeCloseTo(2, 6);
    expect(strong[2] / strong[0]).toBeCloseTo(3, 6);
    for (const help of HELP) {
      const odds = poseOdds(help).map(([, chance]) => chance);
      expect(odds.reduce((a, b) => a + b)).toBeCloseTo(1, 9);
      expect(Math.min(...odds)).toBeGreaterThan(0);
    }
  });
  it('help the bottom half, and the bottom quarter more', () => {
    const levels = (...scores) => {
      const ids = scores.map((_, i) => `p${i}`);
      const g = { ...createGame(ids), scores: Object.fromEntries(ids.map((id, i) => [id, scores[i]])) };
      return ids.map((id) => helpLevel(g, id));
    };
    expect(levels(10, 5)).toEqual([0, 1]);
    expect(levels(30, 20, 10)).toEqual([0, 0, 1]);
    expect(levels(10, 40, 30, 20)).toEqual([2, 0, 0, 1]);
    expect(levels(8, 7, 6, 5, 4, 3, 2, 1)).toEqual([0, 0, 0, 0, 1, 1, 2, 2]);
    expect(levels(0, 0, 0, 0)).toEqual([0, 0, 0, 0]);
    expect(levels(50, 50, 0, 0)).toEqual([0, 0, 1, 1]);
  });
  it('are applied in play, but never shown to phones', () => {
    // 0.89 is a pig on its feet normally, but a nose dive for someone in last place.
    const at = (scores, mode, extra) => act({ ...createGame(['a', 'b'], { mode }), scores, ...extra }, 'a', 'toss', 0, seq(0.5, 0.89, 0.1));
    expect(at({ a: 50, b: 0 }).first).toBe('feet');
    expect(at({ a: 0, b: 50 }).first).toBe('nose');
    // A roll that can be bet on keeps the normal odds. Later rolls in the turn don't.
    expect(at({ a: 0, b: 50 }, 'scratchings').first).toBe('feet');
    expect(at({ a: 0, b: 50 }, 'scratchings', { streak: 1, pot: 5 }).first).toBe('nose');
    expect(Object.keys(visible(at({ a: 0, b: 50 }), 'a')).join()).not.toMatch(/help/i);
  });
});

it('the rules page pictures every combination, once', () => {
  const poses = POSE_ODDS.map(([pose]) => pose);
  const { bad, ...rest } = combinations();
  const key = (pigs) => [...pigs].sort().join();
  const shown = [...Object.values(rest).flat(), bad[0]].map((c) => key(c.pigs));
  const all = new Set(poses.flatMap((a) => poses.map((b) => key([a, b]))));
  for (const k of [...all]) if (k.includes('sidePlain') && !/side.*side/.test(k)) all.delete(k); // drawn with the spot side
  expect(shown.toSorted()).toEqual([...all].toSorted());
  expect(bad.map((c) => c.kind)).toEqual(['split', 'pile']);
});

describe('Pork Scratchings', () => {
  const held = (a, b, touching = false) => ({ pigs: [a, b], touching, ...scoreRoll(a, b, touching) });
  const open = (a, b, extra) => ({
    ...createGame(['a', 'b', 'c'], { mode: 'scratchings' }), phase: 'betting', first: a, held: held(a, b), rollId: 1, bets: { b: null, c: null }, ...extra,
  });
  const bet = (g, id, what) => act(g, id, `bet:${what}`, g.rollId);
  const toss = (g) => act(g, 'a', 'toss', g.rollId);

  it('opens bets on the first roll of a turn only, for everyone else', () => {
    const start = createGame(['a', 'b', 'c'], { mode: 'scratchings' });
    expect(start.scores).toEqual({ a: 20, b: 20, c: 20 });
    expect(act(start, 'a', 'toss', 0, Math.random)).toMatchObject({ phase: 'betting', bets: { b: null, c: null } });
    expect(act({ ...start, streak: 1, pot: 5 }, 'a', 'toss', 0, Math.random)).toMatchObject({ phase: 'half', bets: null });
  });
  it('waits for everyone, then pays winners and charges losers, not the roller', () => {
    let g = bet(open('sideSpot', 'sidePlain'), 'b', 'split:pint');
    expect(toss(g)).toBe(g);
    g = bet(g, 'c', 'back:half');
    expect(g.phase).toBe('half');
    expect(toss(g)).toMatchObject({ phase: 'lost', scores: { a: 20, b: 30, c: 18 }, bets: null,
      results: [{ id: 'b', change: 10 }, { id: 'c', change: -2 }] });
  });
  it('rejects bets that are changed, unaffordable, made up, or by the roller', () => {
    const g = open('back', 'back', { scores: { a: 20, b: 3, c: 20 } });
    for (const what of ['back:pint', 'split:half', 'constructor:half', 'back:toString', 'back', '']) expect(bet(g, 'b', what)).toBe(g);
    expect(bet(g, 'a', 'back:half')).toBe(g);
    const placed = bet(g, 'b', 'back:half');
    expect(bet(placed, 'b', 'better:half')).toBe(placed);
    expect(act(g, 'b', 'bet:back:half', 0)).toBe(g);
  });
  it('gives a free half to anyone who cannot cover one', () => {
    const broke = () => open('back', 'back', { scores: { a: 20, b: 1, c: 0 } });
    let g = bet(bet(broke(), 'b', 'back:half'), 'c', 'better:half');
    expect(toss(g)).toMatchObject({ scores: { b: 8, c: 0 }, results: [{ change: 7, free: true }, { change: 0, free: true }] });
    g = broke();
    expect(bet(g, 'c', 'back:pint')).toBe(g);
  });
  it('a pile beats every bet', () => {
    const g = bet(bet(open('back', 'back', { held: held('back', 'back', true) }), 'b', 'back:pint'), 'c', 'none');
    expect(toss(g)).toMatchObject({ scores: { a: 0, b: 16, c: 20 }, results: [{ id: 'b', change: -4 }] });
  });
  it('shows each player only their own bet', () => {
    const g = bet(open('back', 'nose'), 'b', 'better:pint');
    expect(visible(g, 'b').bets.b).toEqual({ on: 'better', stake: 4, free: false });
    for (const id of ['a', 'c']) expect(visible(g, id).bets).toEqual({ b: 'in', c: null });
  });
  it('closes after a while, or when the last undecided player leaves', () => {
    const g = bet(open('back', 'back'), 'b', 'back:half');
    expect(deadline(g).then(g).phase).toBe('half');
    expect(deadline(closeBets(g))).toBeNull();
    expect(removePlayer(g, 'c').phase).toBe('half');
    expect(toss(closeBets(g)).results).toHaveLength(1);
  });
  it('a bet cannot start the last round', () => {
    let g = bet(bet(open('back', 'feet', { scores: { a: 20, b: 95, c: 20 } }), 'b', 'better:pint'), 'c', 'none');
    g = toss(g);
    expect(g).toMatchObject({ phase: 'rolling', scores: { b: 111 }, allowed: null });
    g = act(g, 'a', 'bank', g.rollId);
    expect(act({ ...g, pot: 1 }, 'b', 'bank', g.rollId)).toMatchObject({ phase: 'rolling', allowed: 1 });
  });
  it('pays close to fair odds, leaning towards the bettor', () => {
    let seed = 7;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const tally = {};
    for (let i = 0; i < 300_000; i++) {
      const { pigs: [first, second], kind } = rollPigs(random);
      for (const on of betsOn(first)) {
        const t = tally[`${first} ${on}`] ??= { n: 0, sum: 0 };
        t.n += 1;
        t.sum += kind !== 'pile' && BETS[on].wins(first, second) ? BETS[on].pays : -1;
      }
    }
    for (const [key, { n, sum }] of Object.entries(tally)) if (n > 20_000) {
      expect(sum / n, key).toBeGreaterThan(-0.15);
      expect(sum / n, key).toBeLessThan(0.16);
    }
  });
});

describe('leaving', () => {
  it('keeps the turn with the right player', () => {
    const g = { ...createGame(['a', 'b', 'c']), turn: 1, pot: 5 };
    expect(currentPlayer(removePlayer(g, 'a'))).toBe('b');
    expect(removePlayer(g, 'a').pot).toBe(5);
    expect(currentPlayer(removePlayer(g, 'b'))).toBe('c');
    expect(removePlayer(g, 'b').pot).toBe(0);
    expect(currentPlayer(removePlayer({ ...g, turn: 2 }, 'c'))).toBe('a');
  });
  it('last player left wins', () => {
    expect(removePlayer(createGame(['a', 'b']), 'a')).toMatchObject({ phase: 'over', winner: 'b' });
  });
});

it('about 1 roll in 6 loses the turn, as the coach tip says', () => {
  let s = 1;
  const random = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  let lost = 0;
  for (let i = 0; i < 50000; i++) if (rollPigs(random).kind !== 'score') lost++;
  expect(lost / 50000).toBeGreaterThan(0.15);
  expect(lost / 50000).toBeLessThan(0.185);
});
