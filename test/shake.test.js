import { describe, expect, it } from 'vitest';
import { shakeDetector, strengthReader } from '../src/ui/shake.js';

// Feed readings every 16 ms. strength is a function of time in ms.
function run(feed, from, to, strength) {
  let shakes = 0;
  for (let t = from; t < to; t += 16) if (feed(strength(t), t)) shakes++;
  return shakes;
}
const shaking = (t) => 25 * Math.abs(Math.sin((t / 1000) * Math.PI * 4));
const still = () => 0.3;

describe('shake detector', () => {
  it('counts one long shake once', () => {
    expect(run(shakeDetector(), 0, 5000, shaking)).toBe(1);
  });
  it('needs a rest before the next shake', () => {
    const feed = shakeDetector();
    expect(run(feed, 0, 1500, shaking)).toBe(1);
    expect(run(feed, 1500, 1700, still)).toBe(0);
    expect(run(feed, 1700, 3000, shaking)).toBe(0); // too soon
    expect(run(feed, 3000, 3600, still)).toBe(0);
    expect(run(feed, 3600, 5000, shaking)).toBe(1);
  });
  it('ignores walking and a single bump', () => {
    expect(run(shakeDetector(), 0, 10000, (t) => shaking(t) * 0.3)).toBe(0);
    expect(run(shakeDetector(), 0, 3000, (t) => (t > 1000 && t < 1060 ? 40 : 0))).toBe(0);
  });
});

it('removes gravity when the phone does not', () => {
  const read = strengthReader();
  let last;
  for (let i = 0; i < 50; i++) last = read({ accelerationIncludingGravity: { x: 0, y: 9.8, z: 0 } });
  expect(last).toBeLessThan(0.1);
  expect(read({ accelerationIncludingGravity: { x: 25, y: 9.8, z: 0 } })).toBeGreaterThan(14);
  expect(read({ acceleration: { x: null }, accelerationIncludingGravity: null })).toBeNull();
});
