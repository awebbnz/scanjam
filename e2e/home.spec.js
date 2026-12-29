import { expect, test } from '@playwright/test';

const turned = (page, name) => page.locator(`[data-layer=${name}]`).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
/** Holds the phone at an angle for a moment, as its sensor would report it. */
const tilt = (page, gamma) => page.evaluate(async (g) => {
  const say = (now) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 10, beta: 50, gamma: now }));
  say(0);
  for (let i = 0; i < 30; i++) { say(g); await new Promise((done) => { setTimeout(done, 16); }); }
}, gamma);

test('the home screen moves with the phone, near and far parts in opposite directions', async ({ browser }) => {
  for (const way of [1, -1]) {
    const page = await (await browser.newContext({ reducedMotion: 'no-preference' })).newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Scan ’N Jam' })).toBeAttached();
    await tilt(page, 20 * way);
    expect(await turned(page, 'title') * way).toBeGreaterThan(8);
    expect(await turned(page, 'squares') * way).toBeLessThan(-4);
    await page.getByRole('button', { name: 'Open a pub' }).click(); // leaving stops it cleanly
    await expect(page.getByLabel('Name your pub')).toBeVisible();
    expect(errors).toEqual([]);
  }
});

test('the home screen drifts by itself without a sensor, and keeps still for anyone who asked for less motion', async ({ browser }) => {
  const open = async (reducedMotion) => { const page = await (await browser.newContext({ reducedMotion })).newPage(); await page.goto('/'); await expect(page.locator('[data-layer=pig]')).toBeVisible(); return page; };
  const [moving, still] = await Promise.all([open('no-preference'), open('reduce')]);
  await expect.poll(() => turned(moving, 'pig').then(Math.abs)).toBeGreaterThan(1);
  await tilt(still, 20);
  expect(await turned(still, 'pig')).toBe(0);
});
