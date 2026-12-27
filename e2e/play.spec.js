import { expect, test } from '@playwright/test';

async function phone(browser, options = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return page;
}

async function openRoom(page, name = 'Sam') {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start a room' }).click();
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Open the room' }).click();
  return page.locator('svg.qr').getAttribute('data-link');
}

async function join(page, link, name) {
  await page.goto(link);
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Join the room' }).click();
  await expect(page.getByText('You’re in!')).toBeVisible();
}

async function startHogwash(host) {
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Play', exact: true }).click();
}

const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('three phones play a whole game, then another', async ({ browser }) => {
  test.setTimeout(120_000); // a full game takes a while on GitHub's machines
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await expect(host.getByText('3 players in')).toBeVisible();
  await startHogwash(host);

  const all = [host, mia, tom];
  // A button can vanish as we reach for it, when the last roll's result arrives. Look again if so.
  const tap = (button) => button.click({ timeout: 1000 }).catch(() => {});
  await expect(host.getByText('How a turn works')).toBeVisible();
  const over = host.getByRole('button', { name: 'Play again' });
  for (let i = 0; i < 600 && !(await over.isVisible()); i++) {
    for (const p of all) {
      const pass = p.getByRole('button', { name: /^Pass to/ });
      const bank = p.getByRole('button', { name: /^Bank/ });
      const roll = p.getByRole('button', { name: /^Roll/ });
      if (await pass.isVisible()) await tap(pass);
      else if (await bank.isVisible() && (await p.locator('.pot b').textContent({ timeout: 1000 }).catch(() => 0)) >= 20) await tap(bank);
      else if (await roll.isVisible()) await tap(roll);
      expect(await noSideScroll(p)).toBe(true);
    }
  }
  for (const p of all) await expect(p.getByText(/wins?!/)).toBeVisible();
  const scores = await Promise.all(all.map((p) => p.locator('.ranks').innerText()));
  expect(new Set(scores).size).toBe(1);

  await over.click();
  await expect(mia.getByRole('heading', { name: 'Your turn, Mia' })).toBeVisible(); // first turn moves round
  for (const p of all) expect(p.errors).toEqual([]);
});

test('a guest and then the host reload mid-game and carry on', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await startHogwash(host);
  await expect(mia.getByText('Sam is rolling')).toBeVisible();

  await mia.reload();
  await expect(mia.getByText('Sam is rolling')).toBeVisible();

  await host.reload();
  await expect(host.getByRole('button', { name: 'Roll the pigs' })).toBeVisible();
  await expect(mia.getByText('Lost the host’s phone')).toBeHidden({ timeout: 30_000 });
  await host.getByRole('button', { name: 'Roll the pigs' }).click();
  await expect(mia.getByText(/on the line|points? gone/)).toBeVisible();
});

test('host can skip and remove someone who drops out', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await startHogwash(host);
  await mia.context().close();
  await host.getByRole('button', { name: 'How scoring works' }).click();
  await host.getByRole('button', { name: 'Skip this turn' }).click();
  await expect(host.getByText('Mia has dropped out')).toBeVisible({ timeout: 25_000 });
  await host.getByRole('button', { name: 'Remove' }).click();
  await expect(tom.getByRole('button', { name: 'Roll the pigs' })).toBeVisible();
});

test('joining by code, a wrong code, and closing the room', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  const code = (await openRoom(host)).split('#')[1];
  const enter = async (value) => {
    await mia.getByRole('button', { name: 'Join a room' }).click();
    await mia.getByLabel(/four characters/).fill(value);
    await mia.getByRole('button', { name: 'Find the room' }).click();
  };
  await mia.goto('/');
  await enter('ZZZZ');
  await expect(mia.getByText('Can’t find room ZZZZ')).toBeVisible({ timeout: 15_000 }); // PeerJS takes about 5 s to say so
  await mia.getByRole('button', { name: 'Back' }).click();
  await enter(code.toLowerCase());
  await mia.getByLabel('Your name').fill('Mia');
  await expect(mia.getByRole('radio', { name: 'White, taken' })).toBeDisabled();
  await mia.getByRole('button', { name: 'Join the room' }).click();
  await expect(host.getByText('2 players in')).toBeVisible();
  await host.getByRole('button', { name: 'Close room' }).click();
  await expect(mia.getByText('The host closed the room.')).toBeVisible();
});

test('the result stays hidden until the pigs land', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser, { reducedMotion: 'no-preference' }), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await startHogwash(host);
  await host.getByRole('button', { name: 'Roll the pigs' }).click();
  await expect(host.getByText('Here they go')).toBeVisible();
  await expect(host.getByText(/^(\+\d+|Split!|Pig Pile!)$/)).toBeVisible();
});

test('losing the connection service does not stop the room', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  let down = false;
  const sockets = [];
  await host.routeWebSocket(/peerjs/, (ws) => {
    if (down) ws.close();
    else sockets.push(ws, ws.connectToServer());
  });
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  down = true;
  for (const ws of sockets) await ws.close();
  await expect(host.getByText('Can’t reach the connection service')).toBeVisible();

  down = false;
  await expect(host.getByText('Keep this phone open')).toBeVisible({ timeout: 15_000 });
  await join(tom, link, 'Tom');
  await expect(host.getByText('3 players in')).toBeVisible();

  down = true;
  for (const ws of sockets) await ws.close();
  await expect(host.getByText('Can’t reach the connection service')).toBeVisible();
  await startHogwash(host); // people already here can still play
  await expect(mia.getByText('Sam is rolling')).toBeVisible();
});
