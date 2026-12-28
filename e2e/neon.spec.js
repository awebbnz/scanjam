// Neon's full scene. In its own file because it needs a browser with graphics, which here are drawn in software.
import { expect, test } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } }); // graphics, drawn in software
const scene = (page) => page.evaluate(() => document.documentElement.dataset.scene ?? 'still');
const neon = async (browser, wish) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('scanjam.look', '"neon"'));
  await page.goto(`/?scene=${wish}`);
  await expect(page.locator('.backdrop:not([data-stale])')).toHaveCount(1, { timeout: 30_000 });
  return page;
};

test('Neon’s full scene is one canvas for the whole visit, and gives way to the still version if the phone takes the graphics back', async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await neon(browser, 'full');
  expect(await scene(page)).toBe('full');
  await page.locator('.backdrop canvas').evaluate((c) => { c.first = true; });
  await page.getByRole('button', { name: 'Open a pub' }).click();
  await page.getByLabel('Your name').fill('Sam');
  await page.getByRole('button', { name: 'Open the doors' }).click();
  await page.getByRole('button', { name: 'Style' }).click();
  await page.getByRole('radio', { name: 'Plain' }).click();
  await expect.poll(() => scene(page)).toBe('still');
  await expect(page.locator('.backdrop')).toBeHidden();
  await page.getByRole('radio', { name: 'Neon' }).click();
  await expect.poll(() => scene(page)).toBe('full');
  expect(await page.locator('.backdrop canvas').evaluateAll((all) => all.map((c) => c.first))).toEqual([true]);
  await page.locator('.backdrop canvas').evaluate((c) => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await expect.poll(() => scene(page)).toBe('still');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('.invite')).toBeVisible();
  expect(page.errors).toEqual([]);
});

test('Neon’s full scene is never drawn on a phone set to the still version', async ({ browser }) => {
  const page = await neon(browser, 'still');
  expect(await scene(page)).toBe('still');
  await expect(page.locator('.backdrop canvas')).toBeHidden();
  expect(page.errors).toEqual([]);
});

test('Neon’s full scene still starts for someone who left the style while it was loading', async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await page.addInitScript(() => localStorage.setItem('scanjam.look', '"neon"'));
  let arrived, letGo;
  const asked = new Promise((r) => { arrived = r; }), held = new Promise((r) => { letGo = r; });
  await page.route('**/art/neon/scene.js*', async (route) => { arrived(); await held; await route.continue(); });
  await page.goto('/?scene=full');
  await asked;
  await page.getByRole('button', { name: 'Open a pub' }).click();
  await page.getByLabel('Your name').fill('Sam');
  await page.getByRole('button', { name: 'Open the doors' }).click();
  await page.getByRole('button', { name: 'Style' }).click();
  await page.getByRole('radio', { name: 'Plain' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-look', 'plain');
  letGo();
  await page.waitForTimeout(3000); // the start that was under way gives up
  await page.getByRole('radio', { name: 'Neon' }).click();
  await expect.poll(() => scene(page), { timeout: 30_000 }).toBe('full');
});
