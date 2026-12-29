import { describe, expect, it } from 'vitest';
import { drift, tiltReader } from '../src/ui/sway.js';

const held = { alpha: 40, beta: 50, gamma: 0 }; // how people hold a phone
const steady = (read, event, from, to) => { let got; for (let t = from; t <= to; t += 16) got = read(event, t); return got; };

describe('tilt', () => {
  it('counts the way the phone is held as level', () => {
    for (const way of [held, { alpha: 0, beta: 0, gamma: 0 }, { alpha: 200, beta: 88, gamma: 5 }]) {
      const [x, y] = steady(tiltReader(), way, 0, 500);
      expect(x).toBeCloseTo(0);
      expect(y).toBeCloseTo(0);
    }
  });

  it('knows left from right and up from down, up to a limit', () => {
    const lean = (change) => { const read = tiltReader(); read(held, 0); return read({ ...held, ...change }, 16); };
    expect(lean({ gamma: 8 })[0]).toBeGreaterThan(0.3);
    expect(lean({ gamma: -8 })[0]).toBeLessThan(-0.3);
    expect(lean({ beta: 58 })[1]).toBeGreaterThan(0.3);
    expect(lean({ beta: 42 })[1]).toBeLessThan(-0.3);
    expect(lean({ gamma: 60 })[0]).toBe(1);
  });

  it('does not jump where the angles flip', () => {
    const jump = (from, to) => { const read = tiltReader(); read(from, 0); return Math.max(...read(to, 16).map(Math.abs)); };
    expect(jump({ alpha: 359.9, beta: 50, gamma: 0 }, { alpha: 0.1, beta: 50, gamma: 0 })).toBeLessThan(0.05);
    expect(jump({ alpha: 10, beta: 50, gamma: 89.9 }, { alpha: 190, beta: 130, gamma: -89.9 })).toBeLessThan(0.05);
  });

  it('settles on a new way of holding it', () => {
    const read = tiltReader();
    read(held, 0);
    const lying = { ...held, gamma: 15 };
    expect(read(lying, 16)[0]).toBeGreaterThan(0.5);
    expect(steady(read, lying, 32, 20000)[0]).toBeCloseTo(0, 1);
  });

  it('ignores a phone that sends empty readings', () => {
    expect(tiltReader()({ alpha: null, beta: null, gamma: null }, 0)).toBe(null);
  });

  it('only drifts gently without one', () => {
    for (let t = 0; t < 60000; t += 250) expect(Math.max(...drift(t).map(Math.abs))).toBeLessThanOrEqual(0.5);
  });
});
