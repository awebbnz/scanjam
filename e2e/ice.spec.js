// Pigs on Ice in 3D. In its own file because it needs a browser with graphics, which here are drawn in software. play.spec.js plays the flat version.
import { expect, test } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] } });

const phone = async (browser) => {
  const page = await (await browser.newContext()).newPage(); // with movement, to see the slide
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  return page;
};
const pull = async (page, dy) => {
  const box = await page.locator('.arena').boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + dy, { steps: 3 }); await page.mouse.up();
};

test('two phones play in 3D, see the same slide, and carry on flat if the phone takes the graphics back', async ({ browser }) => {
  test.setTimeout(120_000);
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  const fetched = [];
  mia.on('request', (r) => { if (/three/.test(r.url())) fetched.push(r.url()); });
  await host.goto('/');
  await host.getByRole('button', { name: 'Open a pub' }).click();
  await host.getByLabel('Your name').fill('Sam');
  await host.getByRole('button', { name: 'Open the doors' }).click();
  await mia.goto(await host.locator('svg.qr').getAttribute('data-link'));
  await mia.getByLabel('Your name').fill('Mia');
  await mia.getByRole('button', { name: 'Go in' }).click();
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await expect(mia.getByRole('heading', { name: 'Pick a game' })).toBeVisible();
  expect(fetched).toEqual([]); // nobody downloads the 3D until this game is chosen
  await host.getByRole('button', { name: 'Choose Pigs on Ice' }).click();
  await host.getByRole('button', { name: 'Start the game' }).click();
  for (const p of [host, mia]) await expect(p.locator('canvas.in3d')).toBeVisible({ timeout: 30_000 });
  expect(fetched.length).toBeGreaterThan(0);

  await expect(host.getByText('Pull back, let go.')).toBeVisible();
  await pull(host, 4); // barely a pull, so it doesn't count
  await expect(host.getByText('Pull back, let go.')).toBeVisible();
  await pull(host, 98);
  await expect(host.getByText('Waiting for 1 more.')).toBeVisible();
  await expect(mia.locator('.whosin li').first()).toContainText('In');
  await mia.waitForTimeout(500);
  expect(await mia.evaluate(async () => { // nothing is moving, so nothing is drawn
    const real = window.requestAnimationFrame; let asked = 0;
    window.requestAnimationFrame = (go) => { asked++; return real(go); };
    await new Promise((done) => { setTimeout(done, 400); });
    window.requestAnimationFrame = real;
    return asked;
  })).toBe(0);
  await mia.getByRole('button', { name: 'Stay put' }).click();
  await expect(mia.getByText('Look out!')).toBeVisible();
  await expect(host.getByText('5 points!')).toBeVisible({ timeout: 20_000 });
  for (const p of [host, mia]) await expect(p.getByText('Go 2 of 10')).toBeVisible({ timeout: 20_000 });

  await mia.locator('canvas.in3d').evaluate((c) => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await expect(mia.locator('main.ice > canvas:not(.in3d)')).toBeVisible({ timeout: 10_000 });
  for (const p of [host, mia]) expect(p.errors).toEqual([]);
});
