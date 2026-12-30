// Every game must fit the shared shape, described in src/games/index.js, and stay on the baseline.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('location', { search: '?sample' }); // include the sample game
vi.stubGlobal('matchMedia', () => ({ matches: false }));
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
const { games } = await import('../src/games/index.js');
const { LENGTHS } = await import('../src/lengths.js');
const { MAX_PLAYERS } = await import('../src/profile.js');
const { isTheme, themeFor } = await import('../src/themes.js');

const PARTS = ['settings', 'tag', 'create', 'act', 'skip', 'remove', 'waitingOn', 'visible', 'deadline', 'art', 'view', 'guide'];
const everyone = Array.from({ length: MAX_PLAYERS }, (_, i) => `p${i + 1}`);

it('lists the sample game only when asked', () => expect(Object.keys(games)).toEqual(['hogwash', 'one-more-round', 'spoof', 'hot-to-trot', 'liars-dice', 'higher-lower', 'pigs-on-ice', 'sample']));

describe.each(Object.values(games))('$name', (game) => {
  const start = (n = game.min, mode = game.modes[0].id, length = 'medium') => game.create(everyone.slice(0, n), { mode, length, first: 0 });

  it('has every part', () => {
    for (const part of PARTS) expect(game[part], part).toBeTypeOf('function');
    for (const text of [game.id, game.name, game.blurb, game.colour]) expect(text).toBeTruthy();
    expect(game.min).toBeGreaterThanOrEqual(2);
    expect(game.max).toBeLessThanOrEqual(MAX_PLAYERS);
    expect(game.themes.length && game.themes.every(isTheme)).toBe(true);
    if (game.themes.includes('cards')) expect(game.suit).toMatch(/^(heart|diamond|club|spade)$/);
    expect(game.modes.every((m) => m.id && m.name && m.blurb)).toBe(true);
  });

  it('starts in every type, length and group size, with a state that survives being saved and sent', () => {
    for (const { id: mode } of game.modes) for (const { id: length } of LENGTHS) for (let n = game.min; n <= game.max; n++) {
      const state = start(n, mode, length);
      expect(state).toMatchObject({ mode, phase: expect.any(String) });
      expect([...state.order].sort()).toEqual(everyone.slice(0, n));
      expect(JSON.parse(JSON.stringify(state))).toEqual(state);
      expect(game.tag(game.settings(mode, length, n))).toEqual(expect.any(String));
      for (const id of [...state.order, 'late']) expect(game.visible(state, id).phase).toBe(state.phase);
      expect(state.order).toEqual(expect.arrayContaining(game.waitingOn(state)));
    }
  });

  it('ignores nonsense from other phones', () => {
    const state = start();
    for (const action of [undefined, null, 5, {}, [], '', 'constructor', ':::', '__proto__:1']) {
      for (const at of [0, 1, NaN, undefined]) expect(game.act(state, 'stranger', action, at, Math.random)).toBe(state);
      for (const id of state.order) expect(game.act(state, id, action, 0, Math.random)).toBe(state);
    }
  });

  it('can always be moved on, and ends when one player is left', () => {
    let state = start(3);
    for (let i = 0; i < 20 && state.phase !== 'over'; i++) {
      const next = game.skip(state);
      expect(next).not.toBe(state);
      const due = game.deadline(next);
      if (due) expect(due).toMatchObject({ key: expect.any(String), ms: expect.any(Number), then: expect.any(Function) });
      state = next;
    }
    state = start(3);
    state = game.remove(game.remove(state, state.order[0]), state.order[1]);
    expect(state).toMatchObject({ phase: 'over', winner: expect.any(String) });
    expect(game.waitingOn(state)).toEqual([]);
    expect(game.deadline(state)).toBeNull();
  });
});

describe('the shared baseline', () => {
  const folders = readdirSync('src/games', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const files = folders.flatMap((folder) => readdirSync(`src/games/${folder}`).filter((f) => f.endsWith('.js')).map((f) => [folder, f, readFileSync(`src/games/${folder}/${f}`, 'utf8')]));

  it.each(files)('%s/%s uses only shared parts', (folder, file, code) => {
    const allowed = file === 'rules.js' ? /^(\.\/|\.\.\/\.\.\/lengths\.js$)/ : /^(\.\/|\.\.\/\.\.\/(kit|art)\/|\.\.\/\.\.\/lengths\.js$|lit-html)/;
    for (const [, from] of code.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)) expect(from).toMatch(allowed);
    // Phone features go through the kit, so a phone that runs one game runs them all.
    expect(code).not.toMatch(/\b(navigator|localStorage|sessionStorage|fetch|XMLHttpRequest|WebSocket|RTCPeerConnection|DeviceMotionEvent|devicemotion|matchMedia|AudioContext|getUserMedia|indexedDB)\b/);
    if (file === 'rules.js') expect(code).not.toMatch(/\b(document|window|setTimeout|Math\.random\(|Date\.now)\b/);
  });
  it('gives every game an index.js, rules.js and view.js', () => {
    for (const folder of folders) for (const file of ['index', 'rules', 'view']) expect(existsSync(`src/games/${folder}/${file}.js`)).toBe(true);
  });
});

describe('3D', () => {
  // Three.js is as big as the rest of the site put together. It stays in one folder, and only a game's scene.js reaches that,
  // through import(), so nobody downloads it until they open a game that needs it.
  const all = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => [f.replaceAll('\\', '/'), readFileSync(`src/${f}`, 'utf8')]);
  const imports = (code) => [...code.matchAll(/(?:from|import)\s*(\(?)\s*['"]([^'"]+)['"]/g)].map(([, late, from]) => ({ late: Boolean(late), from }));
  it('imports Three.js in src/kit/3d and nowhere else', () => {
    expect(all.filter(([, code]) => imports(code).some(({ from }) => /^three(\/|$)/.test(from))).map(([f]) => f.replace(/[^/]+$/, ''))).toEqual(expect.arrayContaining(['kit/3d/']));
    for (const [file, code] of all) if (!file.startsWith('kit/3d/')) for (const { from } of imports(code)) expect(from, file).not.toMatch(/^three(\/|$)/);
  });
  it('reaches it only from a scene.js that is loaded when it’s needed', () => {
    for (const [file, code] of all) for (const { from, late } of imports(code)) {
      if (/kit\/3d\/(?!coats)/.test(from)) expect(file).toMatch(/^games\/[^/]+\/scene\.js$/);
      if (/^games\//.test(file) && from === './scene.js') expect(late, file).toBe(true);
    }
  });
});

describe('styles', () => {
  it('uses the pub’s style, or the game’s own if it can’t', () => {
    expect(themeFor('pop', games.hogwash)).toBe('pop');
    expect(themeFor('pop', games.sample)).toBe('plain');
    expect(themeFor('pop')).toBe('pop');
    expect(themeFor('gone')).toBe('pop');
    expect(themeFor('pub', games['one-more-round'])).toBe('pub');
    expect(themeFor('pop', games['one-more-round'])).toBe('pop');
    expect(themeFor('plain', games['one-more-round'])).toBe('plain');
    expect(themeFor('pub', games.hogwash)).toBe('pub');
    expect(themeFor('cards', games.spoof)).toBe('cards');
    expect(themeFor('cards', games.sample)).toBe('plain');
    for (const id of ['hogwash', 'one-more-round', 'spoof', 'hot-to-trot', 'liars-dice', 'higher-lower']) expect(themeFor('wall', games[id])).toBe('wall');
    for (const id of ['hogwash', 'one-more-round', 'spoof', 'hot-to-trot', 'liars-dice', 'higher-lower']) expect(themeFor('neon', games[id])).toBe('neon');
    for (const id of ['wall', 'neon']) expect(themeFor(id, games.sample)).toBe('plain');
    for (const id of ['pop', 'pub', 'plain', 'cards', 'wall', 'neon']) expect(themeFor(id, games['pigs-on-ice'])).toBe('pop');
  });
});

describe('Lone Wolf rules', () => {
  const { sample } = games;
  const pick = (g, picks) => Object.entries(picks).reduce((s, [id, n]) => sample.act(s, id, `pick:${n}`, g.round), g);
  const game = () => sample.create(['a', 'b', 'c'], { mode: 'classic', length: 'short' });
  it('scores the highest number nobody else picked, and hides picks until then', () => {
    const half = pick(game(), { a: 5, b: 5 });
    expect(sample.visible(half, 'a').picks).toEqual({ a: 5, b: 'in', c: null });
    const done = pick(half, { c: 2 });
    expect(done).toMatchObject({ phase: 'reveal', scored: { id: 'c', points: 2 }, scores: { a: 0, b: 0, c: 2 } });
    expect(sample.skip(done)).toMatchObject({ phase: 'picking', round: 2, picks: { a: null, b: null, c: null } });
    expect(pick({ ...game(), scores: { a: 5, b: 0, c: 0 } }, { a: 4, b: 1, c: 1 })).toMatchObject({ phase: 'over', winner: 'a' });
  });
});
