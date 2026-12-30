import { expect, test } from '@playwright/test';

async function phone(browser, options = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return page;
}

async function openRoom(page, name = 'Sam', pub = 'The White Swan', address = '/') {
  await page.goto(address);
  await page.getByRole('button', { name: 'Open a pub' }).click();
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Name your pub').fill(pub);
  await page.getByRole('button', { name: 'Open the doors' }).click();
  return page.locator('svg.qr').getAttribute('data-link');
}

async function join(page, link, name) {
  await page.goto(link);
  await expect(page.getByRole('heading', { name: 'Join Sam @ The White Swan' })).toBeVisible({ timeout: 15_000 });
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Go in' }).click();
  await expect(page.getByText('in the pub')).toBeVisible();
}

async function startHogwash(host, type = 'Classic') {
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Hogwash' }).click();
  await host.getByRole('button', { name: type }).click();
  await host.getByRole('button', { name: 'Start the game' }).click();
}

async function tossBoth(page) {
  await page.getByRole('button', { name: 'Toss the first pig' }).click();
  await page.getByRole('button', { name: 'Toss the second pig' }).click();
}

const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const type of ['Classic', 'Last Orders', 'Hog Wild', 'Pork Scratchings']) test(`three phones play a whole game of ${type}, then another`, async ({ browser }) => {
  test.setTimeout(120_000); // a full game takes a while on GitHub's machines
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await expect(host.getByText('3 in the pub')).toBeVisible();
  await startHogwash(host, type);

  const all = [host, mia, tom];
  // A button can vanish as we reach for it, when the last roll's result arrives. Look again if so.
  const tap = (button) => button.click({ timeout: 1000 }).catch(() => {});
  await expect(host.getByText('How a turn works')).toBeVisible();
  const over = host.getByRole('button', { name: 'Play again' });
  for (let i = 0; i < 600 && !(await over.isVisible()); i++) {
    for (const p of all) {
      const pass = p.getByRole('button', { name: /^(Pass to|See who won)/ });
      const bank = p.getByRole('button', { name: /^Bank/ });
      const roll = p.getByRole('button', { name: /^(Roll again|Toss the)/ });
      const bet = p.locator('.choices button').first();
      if (await bet.isVisible()) await tap(bet);
      else if (await pass.isVisible()) await tap(pass);
      else if (await bank.isVisible() && (await p.locator('.pot b').textContent({ timeout: 1000 }).catch(() => 0)) >= 20) await tap(bank);
      else if (await roll.isVisible()) await tap(roll);
      expect(await noSideScroll(p)).toBe(true);
    }
  }
  for (const p of all) await expect(p.getByText(/wins?!/)).toBeVisible();
  const scores = await Promise.all(all.map((p) => p.locator('.ranks').innerText()));
  expect(new Set(scores).size).toBe(1);

  await expect(mia.getByText(/[Cc]hampion of The White Swan/)).toBeVisible();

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
  await expect(host.getByRole('button', { name: 'Toss the first pig' })).toBeVisible();
  await expect(mia.getByText('Lost the host’s phone')).toBeHidden({ timeout: 30_000 });
  await tossBoth(host);
  await expect(mia.getByText(/on the line|points? gone|no points to lose/)).toBeVisible();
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
  await expect(tom.getByRole('button', { name: 'Toss the first pig' })).toBeVisible();
});

test('joining by code, a wrong code, and closing the room', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  const code = (await openRoom(host)).split('#')[1];
  const enter = async (value) => {
    await mia.getByRole('button', { name: 'Join a pub' }).click();
    await mia.getByLabel(/four characters/).fill(value);
    await mia.getByRole('button', { name: 'Find the pub' }).click();
  };
  await mia.goto('/');
  await enter('ZZZZ');
  await expect(mia.getByText('Can’t find a pub with the code ZZZZ')).toBeVisible({ timeout: 15_000 }); // PeerJS takes about 5 s to say so
  await mia.getByRole('button', { name: 'Back' }).click();
  await enter(code.toLowerCase());
  await mia.getByLabel('Your name').fill('Mia');
  await expect(mia.getByRole('radio', { name: 'White, taken' })).toBeDisabled();
  await mia.getByRole('button', { name: 'Go in' }).click();
  await expect(host.getByText('2 in the pub')).toBeVisible();
  await host.getByRole('button', { name: 'Close the pub' }).click();
  await expect(mia.getByText('The White Swan has closed')).toBeVisible();
});

test('the result stays hidden until the pigs land', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser, { reducedMotion: 'no-preference' }), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await startHogwash(host);
  await host.getByRole('button', { name: 'Toss the first pig' }).click();
  await expect(host.getByText('Here it goes')).toBeVisible();
  await host.getByRole('button', { name: 'Toss the second pig' }).click();
  await expect(host.getByText('Here it goes')).toBeVisible();
  await expect(host.locator('.headline').getByText(/^(\+\d+|Split!|Pig Pile!)$/)).toBeVisible();
});

test('losing the connection service does not stop the room', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  let down = false;
  const sockets = [];
  await host.routeWebSocket(/peerjs|9101/, (ws) => {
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
  await expect(host.getByText('3 in the pub')).toBeVisible();

  down = true;
  for (const ws of sockets) await ws.close();
  await expect(host.getByText('Can’t reach the connection service')).toBeVisible();
  await startHogwash(host); // people already here can still play
  await expect(mia.getByText('Sam is rolling')).toBeVisible();
});

// Desktop browsers have no motion sensor, so play recorded-style readings into the page.
const shakePhone = (page) => page.evaluate(async () => {
  for (let i = 0; i < 60; i++) {
    const x = i < 35 ? 25 * Math.sin(i / 1.5) : 0;
    window.dispatchEvent(new DeviceMotionEvent('devicemotion', { acceleration: { x, y: 0, z: 0 } }));
    await new Promise((done) => setTimeout(done, 16));
  }
});
const asIPhone = (page, answer) => page.addInitScript((reply) => {
  DeviceMotionEvent.requestPermission = async () => {
    if (!navigator.userActivation.isActive) throw new DOMException('needs a tap', 'NotAllowedError');
    window.asked = true;
    return reply;
  };
}, answer);

test('shaking rolls, once per shake, and only on your turn', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  await asIPhone(host, 'granted');
  await join(mia, await openRoom(host), 'Mia');
  await startHogwash(host);
  await shakePhone(host); // tapping is still chosen
  await expect(host.getByRole('button', { name: 'Toss the first pig' })).toBeVisible();

  await host.locator('main').getByRole('radio', { name: 'Shake' }).click();
  expect(await host.evaluate(() => window.asked)).toBe(true);
  await shakePhone(host);
  await expect(host.getByRole('button', { name: 'Shake for pig two' })).toBeVisible();
  await shakePhone(host);
  await expect(host.locator('.headline').getByText(/^(\+\d+|Split!|Pig Pile!)$/)).toBeVisible();
  const rolls = () => host.evaluate(() => JSON.parse(localStorage.getItem('scanjam.host')).room.game.state.rollId);
  expect(await rolls()).toBe(2);

  await mia.getByRole('button', { name: 'How scoring works' }).click();
  await mia.locator('dialog').getByRole('radio', { name: 'Shake' }).click();
  await mia.getByRole('button', { name: 'Got it' }).click();
  await shakePhone(mia);
  expect(await rolls()).toBe(2);
});

test('refusing motion access falls back to tapping', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  await asIPhone(host, 'denied');
  await join(mia, await openRoom(host), 'Mia');
  await startHogwash(host);
  await host.locator('main').getByRole('radio', { name: 'Shake' }).click();
  await expect(host.locator('main').getByText('Motion access is off')).toBeVisible();
  await expect(host.locator('main').getByRole('radio', { name: 'Tap' })).toBeChecked();
  await host.locator('.pigs').first().click(); // tapping the pigs works as well
  await expect(host.getByRole('button', { name: 'Toss the second pig' })).toBeVisible();
  await host.locator('.pigs').first().click();
  await expect(host.locator('.headline').getByText(/^(\+\d+|Split!|Pig Pile!)$/)).toBeVisible();
});

// Only allow relayed WebRTC, with no such relay: what two incompatible networks amount to.
const noDirectRoute = (page) => page.addInitScript(() => {
  const Real = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Real {
    constructor(config) { super({ ...config, iceTransportPolicy: 'relay' }); }
  };
});
const cut = (page, pattern) => page.routeWebSocket(pattern, (ws) => ws.close());

test('falls back to the relay, plays, and rejoins through it', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  await noDirectRoute(mia);
  const link = await openRoom(host);
  await expect(host.getByText('Direct ready')).toBeVisible();
  await expect(host.getByText('Relay ready')).toBeVisible();
  await Promise.all([join(mia, link, 'Mia'), join(tom, link, 'Tom')]);
  await expect(mia.getByText('Connected through the relay')).toBeVisible();
  await expect(tom.getByText('Connected directly')).toBeVisible();
  await startHogwash(host);
  await host.getByRole('button', { name: 'How scoring works' }).click();
  await host.getByRole('button', { name: 'Skip this turn' }).click();
  const active = await Promise.race([mia, tom].map(async (p) => {
    await p.getByRole('button', { name: 'Toss the first pig' }).waitFor();
    return p;
  }));
  if (active !== mia) {
    await host.getByRole('button', { name: 'How scoring works' }).click();
    await host.getByRole('button', { name: 'Skip this turn' }).click();
  }
  await tossBoth(mia);
  await expect(tom.getByText(/on the line|points? gone|no points to lose/)).toBeVisible();

  await mia.reload();
  await expect(mia.getByRole('button', { name: /^(Roll again|Pass to)/ })).toBeVisible({ timeout: 15_000 });
  await host.reload();
  await expect(host.getByText('Hogwash @')).toBeVisible();
  await expect(mia.getByText('Lost the host’s phone')).toBeHidden({ timeout: 30_000 });
});

test('the relay alone is enough when the direct service is down', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  await cut(host, /peerjs/);
  await cut(mia, /peerjs/);
  const link = await openRoom(host);
  await expect(host.getByText('Direct not ready')).toBeVisible();
  await join(mia, link, 'Mia');
  await expect(host.getByText('2 in the pub')).toBeVisible();
});

test('says why when nothing gets through', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await noDirectRoute(mia);
  await cut(mia, /9101/);
  await cut(tom, /peerjs|9101/);
  await Promise.all([mia.goto(link), tom.goto(link)]);
  await expect(tom.getByText('Can’t get online')).toBeVisible({ timeout: 25_000 });
  await expect(mia.getByRole('heading', { name: 'Can’t connect' })).toBeVisible({ timeout: 25_000 });
  await expect(mia.getByText('Details: direct')).toBeVisible();
});

test('everyone sees the rules of the type the host picks', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Hogwash' }).click();
  await expect(mia.getByText('Sam is choosing')).toBeVisible();
  for (const [type, goal] of [['Classic', '100 points'], ['Last Orders', '5 turns each'], ['Hog Wild', '200 points'], ['Pork Scratchings', '100 points']]) {
    await host.getByRole('button', { name: type }).click();
    await expect(mia.getByRole('heading', { name: type })).toBeVisible();
    await expect(mia.locator('.goal')).toContainText(goal);
    expect(await noSideScroll(mia)).toBe(true);
    if (type !== 'Pork Scratchings') await host.getByRole('button', { name: 'Back to game types' }).click();
  }
  await host.getByRole('button', { name: 'Start the game' }).click();
  await expect(mia.getByText('Pork Scratchings @ The White Swan')).toBeVisible();
  await mia.getByRole('button', { name: 'How scoring works' }).click();
  await expect(mia.locator('dialog').getByText('What bets win')).toBeVisible();
  await expect(mia.locator('dialog .combos li')).toHaveCount(18);
});

test('tossing one pig at a time, with the result held back', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await startHogwash(host);
  await host.getByRole('button', { name: 'Toss the first pig' }).click();
  await expect(mia.getByText('Sam has one pig to go')).toBeVisible();
  await expect(host.getByRole('button', { name: /^Bank/ })).toBeHidden();
  await host.reload(); // still halfway through afterwards
  await host.getByRole('button', { name: 'Toss the second pig' }).click();
  await expect(host.locator('.headline').getByText(/^(\+\d+|Split!|Pig Pile!)$/)).toBeVisible();
  await expect(mia.getByText(/on the line|points? gone|no points to lose/)).toBeVisible();
});

test('secret bets on the second pig', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await startHogwash(host, 'Pork Scratchings');
  await host.getByRole('button', { name: 'Toss the first pig' }).click();
  await expect(host.getByText('0 of 2 decided')).toBeVisible();
  await expect(host.getByRole('button', { name: 'Bets are open' })).toBeDisabled();
  await mia.getByRole('radio', { name: 'A pint (4)' }).click();
  await mia.getByRole('button', { name: 'Back Flop win 14' }).click();
  await expect(mia.getByText('A pint on Back Flop')).toBeVisible();
  await expect(host.getByText('1 of 2 decided')).toBeVisible();
  await expect(tom.getByText('A pint on')).toBeHidden();
  await tom.getByRole('button', { name: 'No bet' }).click();
  await host.getByRole('button', { name: 'Toss the second pig' }).click();
  for (const p of [host, tom]) await expect(p.locator('.results')).toHaveText(/^\s*Mia: Back Flop (\+14|−4)\s*$/);
  await expect(mia.locator('.results')).toContainText('You: Back Flop');
});

test('the host picks a length, and the score follows the number of players', async ({ browser }) => {
  const [host, ...guests] = await Promise.all(Array.from({ length: 5 }, () => phone(browser)));
  const link = await openRoom(host);
  await join(guests[0], link, 'Mia');
  await expect(host.getByText('Medium game')).toBeVisible();
  await host.getByRole('button', { name: 'Shorter' }).click();
  await expect(host.getByText('Swift half')).toBeVisible();
  await expect(host.getByRole('button', { name: 'Shorter' })).toBeDisabled();
  await expect(guests[0].getByText('Short game')).toBeVisible();
  // Swipe left twice: on to the longest.
  for (const name of ['The usual', 'Lock-in']) {
    await host.evaluate(() => {
      const box = document.querySelector('.carousel');
      const touch = (x) => [new Touch({ identifier: 1, target: box, clientX: x, clientY: 0 })];
      box.dispatchEvent(new TouchEvent('touchstart', { touches: touch(200), bubbles: true }));
      box.dispatchEvent(new TouchEvent('touchend', { changedTouches: touch(100), bubbles: true }));
    });
    await expect(host.locator('.carousel').getByText(name)).toBeVisible();
  }
  await expect(host.getByText('Long game')).toBeVisible();
  for (const [i, name] of ['Tom', 'Ana', 'Raj'].entries()) await join(guests[i + 1], link, name);
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Hogwash' }).click();
  await expect(guests[0].getByText('Race to 180')).toBeVisible();
  await host.getByRole('button', { name: 'Classic' }).click();
  await expect(guests[0].locator('.goal')).toHaveText('Race to 90 points.');
});

test('the host picks the style for every phone, and pop art splashes each roll', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  const look = (page) => page.evaluate(() => document.documentElement.dataset.look);
  const pickStyle = async (name) => {
    await host.getByRole('button', { name: 'Style' }).click();
    await host.getByRole('radio', { name }).click();
    await expect(host.getByRole('radio', { name })).toBeChecked();
    await host.getByRole('button', { name: 'Done' }).click();
  };
  expect(await look(mia)).toBe('pop');
  await startHogwash(host);
  const splash = (page) => page.locator('.splash');
  await host.getByRole('button', { name: 'Toss the first pig' }).click();
  await expect(splash(mia)).toHaveClass(/mini/);
  await host.getByRole('button', { name: 'Toss the second pig' }).click(); // not blocked by the splash
  await expect(splash(mia)).toHaveClass(/small|good|great|bad|awful/);
  await expect(splash(mia)).toHaveCount(0);
  await mia.reload();
  await expect(mia.locator('.scores')).toBeVisible();
  await expect(splash(mia)).toHaveCount(0); // an old roll isn't announced again

  await host.getByRole('button', { name: 'How scoring works' }).click();
  await host.getByRole('button', { name: 'End game' }).click();
  await host.getByRole('button', { name: 'Back to the lobby' }).click();
  await pickStyle('Plain');
  await expect(mia.locator('.sign')).toBeVisible();
  await expect.poll(() => look(mia)).toBe('plain');
  await startHogwash(host);
  await mia.getByRole('button', { name: 'Toss the first pig' }).click();
  await expect(host.getByText(/has one pig to go/)).toBeVisible();
  await expect(splash(host)).toHaveCount(0);
});

test('the join form stays put when the pub is found, however long the names are', async ({ browser }) => {
  const host = await phone(browser);
  const link = await openRoom(host, 'Wwwwwwwwwwww', 'The Wandering Woolly Mam');
  for (const look of ['pop', 'pub', 'cards', 'wall', 'neon', 'plain']) for (const viewport of [{ width: 375, height: 553 }, { width: 390, height: 844 }]) {
    const page = await phone(browser, { viewport });
    await page.addInitScript((id) => {
      localStorage.setItem('scanjam.look', JSON.stringify(id));
      window.tops = new Set();
      const watch = () => {
        const icon = document.querySelector('input[name=icon]');
        if (icon) window.tops.add(Math.round(icon.getBoundingClientRect().top + scrollY));
        requestAnimationFrame(watch);
      };
      watch();
    }, look);
    await page.goto(link);
    await expect(page.getByRole('heading', { name: /^Join Wwww/ })).toBeVisible({ timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    const seen = await page.evaluate(() => ({ tops: [...window.tops], fits: Math.max(...['h1.join', 'h1.join span'].map((q) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(q)); return r.getBoundingClientRect().right; })) <= innerWidth }));
    expect(seen, `${look} at ${viewport.height}`).toEqual({ tops: [expect.any(Number)], fits: true });
    await page.context().close();
  }
});

for (const [style, look, popup] of [['Pub board game', 'pub', '.splash :is(.award, .sign)'], ['Deck of cards', 'cards', '.splash.turned'], ['Wallpaper', 'wall', '.splash.picture'], ['Neon', 'neon', '.splash.lit']]) test(`Hogwash in ${style} announces each roll without blocking the next`, async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await expect(host.locator('.people')).toContainText('You');
  await host.getByRole('button', { name: 'Style' }).click();
  await host.getByRole('radio', { name: style }).click();
  await host.getByRole('button', { name: 'Done' }).click();
  await startHogwash(host);
  await expect.poll(() => mia.evaluate(() => document.documentElement.dataset.look)).toBe(look);
  const popped = () => mia.locator(popup).waitFor({ timeout: 5000 }).then(() => true, () => false);
  test.setTimeout(120_000);
  let seen = false;
  for (let rolls = 0; !seen && rolls < 15; rolls++) { // Wallpaper has none for a small score, so roll until there's a bigger one
    await host.getByRole('button', { name: /^(Toss the first pig|Roll again)/ }).click();
    await host.getByRole('button', { name: 'Toss the second pig' }).click(); // the pop-up doesn't block it
    seen = await popped();
    if (look !== 'wall') break;
  }
  expect(seen).toBe(true);
  await expect(mia.locator('.splash')).toHaveCount(0);
  for (const p of [host, mia]) { expect(await noSideScroll(p)).toBe(true); expect(p.errors).toEqual([]); }
});

const startDice = async (host, style) => {
  if (style) {
    await host.getByRole('button', { name: 'Style' }).click();
    await host.getByRole('radio', { name: style }).click();
    await host.getByRole('button', { name: 'Done' }).click();
  }
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Liar’s Dice' }).click(); // it has one type, so the rules are next
  await expect(host.getByText('The last player with dice wins.')).toBeVisible();
  await host.getByRole('button', { name: 'Start the game' }).click();
};

for (const style of ['Pop art', 'Pub board game', 'Deck of cards', 'Wallpaper', 'Neon', 'Plain']) test(`three phones play a whole game of Liar’s Dice in ${style}`, async ({ browser }) => {
  test.setTimeout(120_000);
  const all = await Promise.all([phone(browser), phone(browser, { viewport: { width: 375, height: 553 } }), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Shorter' }).click();
  await startDice(host, style);
  await expect(mia.getByText('Round 1', { exact: true })).toBeVisible();

  const tap = (button) => button.click({ timeout: 1000 }).catch(() => {}); // it can go as we reach for it
  const over = host.getByRole('button', { name: 'Play again' });
  const deadline = Date.now() + 100_000;
  for (let i = 0; !(await over.isVisible()) && Date.now() < deadline; i++) {
    for (const [j, p] of all.entries()) {
      const next = p.getByRole('button', { name: /^(On to|See who won)/ }), side = p.locator('.sides button'), liar = p.getByRole('button', { name: /^Liar!/ }), raises = p.locator('.raises button');
      if (await next.isVisible()) await tap(next);
      else if (await side.first().isVisible()) await tap(side.nth((i + j) % 2));
      else if (await liar.isVisible() && (i % 3 || !(await raises.count()))) await tap(liar);
      else if (await raises.count()) {
        await tap(raises.nth(i % 3));
        await tap(p.locator('main .actions .btn').last());
      }
      expect(await noSideScroll(p)).toBe(true);
      expect(await p.getByText('ran out of time').count()).toBe(0); // every tap counted
    }
  }
  for (const p of all) await expect(p.getByText(/wins?!/)).toBeVisible();
  expect(new Set(await Promise.all(all.map((p) => p.locator('.ranks').innerText()))).size).toBe(1);
  await over.click();
  await expect(mia.getByText('Round 1', { exact: true })).toBeVisible();
  for (const p of all) expect(p.errors).toEqual([]);
});

test('Liar’s Dice shows the dice one person at a time, keeps them secret until then, and survives a reload', async ({ browser }) => {
  const all = await Promise.all([phone(browser, { reducedMotion: 'no-preference' }), phone(browser), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await startDice(host);
  const mine = (p) => p.locator('.mine .die').evaluateAll((dice) => dice.map((d) => d.getAttribute('aria-label')).join());
  await expect(host.locator('.mine .die')).toHaveCount(6);
  await expect(host.locator('.hands')).toHaveCount(0); // nobody else's are on the page
  const before = await mine(mia);
  await mia.reload();
  await expect(mia.locator('.mine .die')).toHaveCount(6);
  expect(await mine(mia)).toBe(before);

  const whose = async () => { for (;;) for (const p of all) if (await p.locator('.raises').isVisible()) return p; };
  const first = await whose();
  await expect(first.getByRole('button', { name: 'Pick a number' })).toBeDisabled();
  await first.getByRole('button', { name: 'Four 5s' }).click(); // 18 dice, so four
  await first.getByRole('button', { name: 'Say four 5s' }).click();
  await expect(first.locator('.raises')).toHaveCount(0);
  const second = await whose();
  await expect(second.locator('.raises button')).toHaveCount(6);
  await expect(second.getByRole('button', { name: /^Go higher/ })).toBeDisabled();
  await second.getByRole('button', { name: /^Liar!/ }).click();
  await expect(host.getByText('so far')).toBeVisible();
  await expect(host.locator('.whosin b')).toHaveText(['6', '6', '6']); // the dice left don't give it away
  await expect(host.getByRole('heading', { name: /5s?!$/ })).toBeVisible();
  await expect(mia.getByRole('heading', { name: /loses? a die$/ })).toBeVisible();
  await expect(host.locator('.hands .die')).toHaveCount(18);
  await mia.reload();
  await expect(mia.getByRole('heading', { name: /loses? a die$/ })).toBeVisible();
  for (const p of all) expect(p.errors).toEqual([]);
});

async function startHigher(host, style = 'Pop art') {
  if (style !== 'Pop art') {
    await host.getByRole('button', { name: 'Style' }).click();
    await host.getByRole('radio', { name: style }).click();
    await host.getByRole('button', { name: 'Done' }).click();
  }
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Higher / Lower' }).click(); // it has one type, so the rules are next
  await expect(host.getByRole('heading', { name: 'Making a number' })).toBeVisible();
  await host.getByRole('button', { name: 'Start the game' }).click();
}

for (const style of ['Pop art', 'Pub board game', 'Deck of cards', 'Wallpaper', 'Neon', 'Plain']) test(`three phones play a whole game of Higher / Lower in ${style}`, async ({ browser }) => {
  test.setTimeout(120_000);
  const all = await Promise.all([phone(browser), phone(browser, { viewport: { width: 375, height: 553 } }), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Shorter' }).click();
  await startHigher(host, style);
  await expect(mia.locator('.hilo-pool button')).toHaveCount(14);
  const over = host.getByRole('button', { name: 'Play again' }), tap = (button) => button.click({ timeout: 1000 }).catch(() => {});
  const deadline = Date.now() + 100_000;
  while (!(await over.isVisible()) && Date.now() < deadline) {
    for (const p of all) {
      const next = p.getByRole('button', { name: /^(Now, higher|On to|Settle|See who won)/ }), done = p.getByRole('button', { name: 'That’s my answer' }), empty = p.getByRole('button', { name: 'Grab some tiles' }), higher = p.locator('.hilo-votes .btn').first();
      if (await next.isVisible()) await tap(next);
      else if (await done.isVisible()) await tap(done);
      else if (await empty.isVisible()) await tap(p.locator('.hilo-pool button:enabled').first());
      else if (await higher.isVisible() && (await higher.getAttribute('aria-pressed', { timeout: 1000 }).catch(() => 'true')) === 'false') await tap(p === tom ? p.locator('.hilo-votes .btn').last() : higher);
      expect(await noSideScroll(p)).toBe(true);
    }
  }
  for (const p of all) await expect(p.getByText(/wins?!/).first()).toBeVisible();
  const scores = await Promise.all(all.map((p) => p.locator('.ranks').innerText()));
  expect(new Set(scores).size).toBe(1);
  for (const p of all) expect(p.errors).toEqual([]);
});

test('two phones going for the last tile in Higher / Lower: one gets it, and the other is told', async ({ browser }) => {
  const all = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await startHigher(host);
  // With three people there are two of each size word. The host takes one, so there's one left.
  const word = (p) => p.locator('.hilo-pool').getByRole('button', { name: /^million/ }), mine = (p) => p.locator('.hilo-slots button:not(.soon)');
  await word(host).click();
  for (const p of [mia, tom]) await expect(word(p)).toHaveAccessibleName('million, 1 left');
  await expect(mia.locator('.hilo-slots button')).toHaveCount(0); // nobody sees what anyone else has
  await Promise.all([mia, tom].map((p) => word(p).dispatchEvent('click')));
  await expect(async () => expect(await mine(mia).count() + await mine(tom).count()).toBe(1)).toPass();
  const [won, lost] = (await mine(mia).count()) ? [mia, tom] : [tom, mia];
  await expect(lost.getByText('Someone got that one first.')).toBeVisible();
  await expect(lost.locator('.hilo-slots button')).toHaveCount(0);
  await expect(won.getByText('First tap gets it.', { exact: true })).toBeVisible();
  for (const p of all) await expect(word(p)).toBeDisabled();

  // Put back, it's there for anyone.
  await won.getByRole('button', { name: 'Put back million' }).click();
  await word(lost).click();
  await expect(mine(lost)).toHaveText('million');
  await expect(lost.getByText('First tap gets it.', { exact: true })).toBeVisible();
  for (const p of all) expect(p.errors).toEqual([]);
});

test('Higher / Lower keeps answers and votes secret, survives a reload, and lets in latecomers next time', async ({ browser }) => {
  const all = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await startHigher(host);
  await mia.locator('.hilo-pool').getByRole('button', { name: /^thousand/ }).click();
  await expect(mia.locator('.hilo-slots button:not(.soon)')).toHaveText('thousand');
  await mia.reload();
  await expect(mia.locator('.hilo-slots button')).toHaveText('thousand');
  await mia.locator('.hilo-pool').getByRole('button', { name: /^hundred/ }).click(); // taps still count after a reload
  await expect(mia.locator('.hilo-slots button:not(.soon)')).toHaveText(['hundred', 'thousand']);
  for (const p of [host, tom]) await p.locator('.hilo-pool button:enabled').first().click();
  for (const p of all) await p.getByRole('button', { name: 'That’s my answer' }).click();
  await expect(host.locator('.hilo-guesses li')).toHaveCount(3);
  await expect(host.locator('.hilo-guesses')).toContainText('100,000');
  for (const p of all) await p.getByRole('button', { name: 'Now, higher or lower?' }).click();

  await expect(mia.locator('.hilo-now .answer')).toHaveText('?');
  await mia.getByRole('button', { name: /Higher/ }).click();
  await expect(host.locator('.whosin small')).toHaveText(['…', 'In', '…']); // that they've voted, not which way
  await host.reload();
  await expect(host.locator('.hilo-now .answer')).toBeVisible({ timeout: 20_000 });
  const late = await phone(browser);
  await late.goto(link);
  await late.getByLabel('Your name').fill('Zed');
  await late.getByRole('button', { name: 'Go in' }).click();
  await expect(late.getByText(/You’re in the next game|Waiting|got it/).first()).toBeVisible({ timeout: 20_000 });
  for (const p of [...all, late]) expect(p.errors).toEqual([]);
});

test('a host alone can browse the games, and nobody else’s phone moves until one is chosen', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await host.getByRole('button', { name: 'Browse the games' }).click();
  await expect(host.locator('button.game')).toHaveCount(7);
  for (const game of await host.locator('button.game').all()) await expect(game).toBeEnabled();
  await host.getByRole('button', { name: 'Look at Hogwash' }).click();
  await host.getByRole('button', { name: 'Classic' }).click(); // a type, then its rules
  await expect(host.getByRole('button', { name: 'Needs 2 players' })).toBeDisabled();
  await host.getByRole('button', { name: 'Back to game types' }).click();
  await host.getByRole('button', { name: 'Back to games' }).click();
  await host.getByRole('button', { name: 'Look at Liar’s Dice' }).click();
  await expect(host.getByRole('button', { name: 'Needs 3 players' })).toBeDisabled();

  await join(mia, link, 'Mia');
  await expect(mia.locator('svg.qr')).toBeVisible(); // still the lobby
  await expect(host.getByText('The last player with dice wins.')).toBeVisible(); // and the host hasn't been moved
  await host.getByRole('button', { name: 'Back to games' }).click();
  await expect(host.getByText('2 in the pub')).toBeVisible();
  await host.getByRole('button', { name: 'Look at Liar’s Dice' }).click();
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Choose this game' }).click();
  for (const p of [mia, tom]) await expect(p.getByText('The last player with dice wins.')).toBeVisible();
  await host.getByRole('button', { name: 'Start the game' }).click();
  await expect(mia.getByText('Round 1', { exact: true })).toBeVisible();
  for (const p of [host, mia, tom]) expect(p.errors).toEqual([]);
});

test('browsing goes back to the lobby', async ({ browser }) => {
  const host = await phone(browser);
  await openRoom(host);
  await host.getByRole('button', { name: 'Browse the games' }).click();
  await host.getByRole('button', { name: 'Back to the lobby' }).click();
  await expect(host.locator('svg.qr')).toBeVisible();
  await expect(host.getByRole('button', { name: 'Browse the games' })).toBeVisible();
  expect(host.errors).toEqual([]);
});

test('a game for up to five can’t start with six, and says so', async ({ browser }) => {
  const all = await Promise.all(Array.from({ length: 6 }, () => phone(browser)));
  const [host, ...guests] = all, link = await openRoom(host);
  for (const [i, guest] of guests.entries()) await join(guest, link, `Guest ${i + 1}`);
  await host.getByRole('button', { name: 'Choose a game' }).click();
  const dice = host.getByRole('button', { name: 'Choose Liar’s Dice' });
  await expect(dice).toBeDisabled();
  await expect(dice).toContainText('For up to 5 players');
  await expect(host.getByRole('button', { name: 'Choose Spoof' })).toBeEnabled();
  await guests[4].close();
  await expect(dice).toBeEnabled({ timeout: 20_000 });
});

test('several games share the launcher, and one runs in its own style', async ({ browser }) => {
  const [host, mia, tom] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host, 'Sam', 'The White Swan', '/?sample');
  await join(mia, link, 'Mia');
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await expect(host.getByRole('button', { name: 'Choose Lone Wolf' })).toBeDisabled(); // needs three
  for (const name of ['Hogwash', 'One More Round']) await expect(host.getByRole('button', { name: `Choose ${name}` })).toBeEnabled();
  await join(tom, link, 'Tom').catch(() => {}); // the lobby has gone, so they land on the games
  await expect(tom.getByRole('heading', { name: 'Pick a game' })).toBeVisible();
  await host.getByRole('button', { name: 'Choose Lone Wolf' }).click();
  const look = () => mia.evaluate(() => document.documentElement.dataset.look);
  await expect.poll(look).toBe('plain'); // it has no pop art
  await expect(mia.getByText('doesn’t come in Pop art')).toBeVisible(); // said on the rules, as it has only one type
  await host.getByRole('button', { name: 'Start the game' }).click();

  const pick = (page, n) => page.getByRole('button', { name: String(n), exact: true }).click();
  await pick(host, 5);
  await expect(mia.getByRole('heading', { name: 'Pick a number' })).toBeVisible();
  await pick(mia, 5);
  await expect(mia.getByText('You picked 5')).toBeVisible();
  await pick(tom, 3);
  await expect(host.getByRole('heading', { name: 'Tom scores 3' })).toBeVisible();
  await expect(host.getByRole('heading', { name: 'Pick a number' })).toBeVisible({ timeout: 8000 }); // the next round starts itself
  await host.getByRole('button', { name: 'How scoring works' }).click();
  await host.getByRole('button', { name: 'End game' }).click();
  await expect.poll(look).toBe('pop');
  for (const p of [host, mia, tom]) expect(p.errors).toEqual([]);
});

test('icons show on every phone, and an old browser is told', async ({ browser }) => {
  const [host, mia, old] = await Promise.all([phone(browser), phone(browser), phone(browser)]);
  const link = await openRoom(host);
  await mia.goto(link);
  await mia.getByLabel('Your name').fill('Mia');
  await mia.getByRole('radio', { name: 'Crown' }).click();
  await mia.getByRole('button', { name: 'Go in' }).click();
  await expect(host.locator('.people .dot svg svg')).toHaveCount(1);

  await old.addInitScript(() => { delete window.structuredClone; });
  await old.goto('/');
  await expect(old.getByText('Missing: copying data.')).toBeVisible();
  await old.getByRole('button', { name: 'Try anyway' }).click();
  await expect(old.getByRole('button', { name: 'Open a pub' })).toBeVisible();
});

test('the background reaches both edges of a wide phone, on pages and pop-up pages', async ({ browser }) => {
  for (const viewport of [{ width: 486, height: 886 }, { width: 915, height: 412 }]) {
    const page = await phone(browser, { viewport });
    await openRoom(page);
    for (const look of ['Pop art', 'Pub board game', 'Deck of cards', 'Wallpaper', 'Neon', 'Plain']) {
      await page.getByRole('button', { name: 'Style' }).click();
      await page.getByRole('radio', { name: look }).click();
      const edges = (q) => page.locator(q).evaluate((el) => { const r = el.getBoundingClientRect(); return [r.left, el.clientWidth]; });
      expect(await edges('dialog[open]'), look).toEqual([0, viewport.width]);
      await page.getByRole('button', { name: 'Done' }).click();
      expect(await edges('main.screen'), look).toEqual([0, viewport.width]);
      expect(await noSideScroll(page)).toBe(true);
    }
    await page.context().close();
  }
});

test('the host’s form fits a small phone', async ({ browser }) => {
  const host = await phone(browser, { viewport: { width: 375, height: 553 } });
  await host.goto('/');
  await host.getByRole('button', { name: 'Open a pub' }).click();
  await expect(host.getByRole('radio', { name: 'Dartboard' })).toBeVisible();
  await expect.poll(() => host.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
});

const startRound = async (host, type = 'Classic') => {
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose One More Round' }).click();
  await host.getByRole('button', { name: type }).click();
  await host.getByRole('button', { name: 'Start the game' }).click();
};

for (const [type, style, look] of [['Classic', 'Pop art', 'pop'], ['Sneak Out', 'Pub board game', 'pub'], ['Classic', 'Deck of cards', 'cards'], ['Sneak Out', 'Wallpaper', 'wall'], ['Classic', 'Neon', 'neon'], ['Rowdy', 'Plain', 'plain']]) test(`three phones play a whole game of One More Round, ${type}, in ${style}`, async ({ browser }) => {
  test.setTimeout(180_000); // cards and results stay up long enough to read, so it takes a while
  const all = await Promise.all([phone(browser), phone(browser, { viewport: { width: 375, height: 553 } }), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Shorter' }).click(); // three nights
  await host.getByRole('button', { name: 'Style' }).click();
  await host.getByRole('radio', { name: style }).click();
  await host.getByRole('button', { name: 'Done' }).click();
  await startRound(host, type);
  await expect.poll(() => mia.evaluate(() => document.documentElement.dataset.look)).toBe(look);
  await expect(mia.getByText('Night 1 of 3')).toBeVisible();

  const tap = (button) => button.click({ timeout: 1000 }).catch(() => {}); // it can go as we reach for it
  const over = host.getByRole('button', { name: 'Play again' });
  const deadline = Date.now() + 150_000;
  let picks = 0;
  while (!(await over.isVisible()) && Date.now() < deadline) {
    for (const [i, p] of all.entries()) {
      const next = p.getByRole('button', { name: /^(On to|See who won|Level!)/ });
      const pick = p.getByRole('button', { name: (picks + i) % 4 ? /^One more/ : /^Go home/ });
      const call = p.locator('.mat[aria-pressed=false]');
      if (await next.isVisible()) await tap(next);
      else if (await pick.isVisible()) { await tap(pick); picks++; }
      else if (await call.count() === 2) await tap(call.nth(i % 2));
      expect(await noSideScroll(p)).toBe(true);
    }
  }
  for (const p of all) await expect(p.getByText(/wins?!/)).toBeVisible();
  expect(new Set(await Promise.all(all.map((p) => p.locator('.ranks').innerText()))).size).toBe(1);
  await over.click();
  await expect(mia.getByText('Night 1 of 3')).toBeVisible();
  for (const p of all) expect(p.errors).toEqual([]);
});

test('One More Round keeps picks secret, follows the Plain style, and survives a reload', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await host.getByRole('button', { name: 'Style' }).click();
  await host.getByRole('radio', { name: 'Pub board game' }).click();
  await expect.poll(() => mia.evaluate(() => document.documentElement.dataset.look)).toBe('pub');
  await host.getByRole('radio', { name: 'Plain' }).click();
  await host.getByRole('button', { name: 'Done' }).click();
  await startRound(host);
  await mia.getByRole('button', { name: /^Go home/ }).click({ timeout: 20_000 }); // once there are coins to take
  await expect(mia.getByText('You’re going home')).toBeVisible();
  await expect(host.locator('.whosin li', { hasText: 'Mia' })).toContainText('Ready');
  await expect(host.getByText(/going home|goes home/)).toBeHidden();
  await mia.reload();
  await expect(mia.getByText('You’re going home')).toBeVisible();
  await host.getByRole('button', { name: /^One more/ }).click();
  await expect(host.getByRole('heading', { name: 'Mia goes home' })).toBeVisible();
  await mia.getByRole('button', { name: /^They get barred/ }).click();
  await expect(mia.getByRole('button', { name: /^They get barred/ })).toHaveAttribute('aria-pressed', 'true');
  expect(await mia.evaluate(() => document.documentElement.dataset.look)).toBe('plain');
  await mia.getByRole('button', { name: 'How scoring works' }).click();
  await expect(mia.locator('dialog').getByText('Cab fare')).toBeVisible();
  await expect(mia.locator('dialog').getByText('Shake')).toHaveCount(0); // nothing to shake for here
});

const startSpoof = async (host, style, type = 'Classic') => {
  if (style) {
    await host.getByRole('button', { name: 'Style' }).click();
    await host.getByRole('radio', { name: style }).click();
    await host.getByRole('button', { name: 'Done' }).click();
  }
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Spoof' }).click();
  await host.locator('.modes').getByRole('button', { name: type }).click();
  await expect(host.getByText('Everyone secretly hides')).toBeVisible();
  await host.getByRole('button', { name: 'Start the game' }).click();
};

for (const [type, style] of [['Classic', 'Pop art'], ['All at Once', 'Pub board game'], ['Old School', 'Deck of cards'], ['All at Once', 'Wallpaper'], ['Old School', 'Neon'], ['Classic', 'Plain']]) test(`three phones play a whole game of Spoof, ${type}, in ${style}`, async ({ browser }) => {
  test.setTimeout(120_000);
  const all = await Promise.all([phone(browser), phone(browser, { viewport: { width: 375, height: 553 } }), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Shorter' }).click();
  await startSpoof(host, style, type);
  const first = `Round 1 of ${type === 'Old School' ? 6 : 5}`;
  await expect(mia.getByText(first)).toBeVisible();

  const tap = (button) => button.click({ timeout: 1000 }).catch(() => {}); // it can go as we reach for it
  const over = host.getByRole('button', { name: 'Play again' });
  const deadline = Date.now() + 100_000;
  let reads = 0;
  for (let i = 0; !(await over.isVisible()) && Date.now() < deadline; i++) {
    for (const [j, p] of all.entries()) {
      const hides = p.locator('.hides button'), hide = hides.nth((i + j) % ((await hides.count()) || 1)); // Old School has fewer as it goes on
      const say = p.getByRole('button', { name: /^(Pick a number|Say)/ });
      const next = p.getByRole('button', { name: /^(On to|See who won|Level!)/ });
      if (await hide.isVisible()) await tap(hide);
      else if (await say.isVisible()) {
        for (const other of all) { // anyone who can read the first guesser does it before this guess
          const read = other.locator('.reads button');
          if (await read.count()) { await tap(read.nth(i % 4)); reads++; }
        }
        const numbers = p.locator('.numbers button'); await tap(numbers.nth(Math.min(j + 2, (await numbers.count()) - 1))); await tap(p.getByRole('button', { name: /^Say/ }));
      } else if (await next.isVisible()) await tap(next);
      expect(await noSideScroll(p)).toBe(true);
    }
  }
  expect(reads > 0).toBe(type === 'Classic');
  for (const p of all) await expect(p.getByText(/wins?!/)).toBeVisible();
  expect(new Set(await Promise.all(all.map((p) => p.locator('.ranks').innerText()))).size).toBe(1);
  await over.click();
  await expect(mia.getByText(first)).toBeVisible();
  for (const p of all) expect(p.errors).toEqual([]);
});

test('Spoof lifts the cups one by one, keeps coins secret until then, and survives a reload', async ({ browser }) => {
  const [host, mia] = await Promise.all([phone(browser, { reducedMotion: 'no-preference' }), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await startSpoof(host);
  await host.getByRole('button', { name: 'Hide 3' }).click();
  await expect(host.getByRole('heading', { name: 'You hid 3' })).toBeVisible();
  await expect(mia.locator('.whosin li', { hasText: 'Sam' })).toContainText('Ready');
  await mia.getByRole('button', { name: 'Hide 1' }).click();
  await expect(host.getByRole('button', { name: 'Pick a number' })).toBeDisabled();
  await host.getByRole('button', { name: '4', exact: true }).click();
  await host.getByRole('button', { name: 'Say 4' }).click();
  await expect(mia.getByLabel('4, Sam')).toBeVisible(); // taken
  await mia.reload();
  await mia.getByRole('button', { name: '3', exact: true }).click();
  await mia.getByRole('button', { name: 'Say 3' }).click();
  await expect(host.getByText('so far')).toBeVisible();
  await expect(host.locator('.whosin li').first()).toContainText('0'); // the score doesn't give it away
  await expect(host.getByRole('heading', { name: '4 coins!' })).toBeVisible();
  await expect(host.getByText('You are spot on: +5')).toBeVisible();
  await mia.reload();
  await expect(mia.getByText('Sam is spot on: +5')).toBeVisible(); // no lifting them again
  for (const p of [host, mia]) expect(p.errors).toEqual([]);
});

const startPigs = async (host, style, type = 'Classic') => {
  if (style) {
    await host.getByRole('button', { name: 'Style' }).click();
    await host.getByRole('radio', { name: style }).click();
    await host.getByRole('button', { name: 'Done' }).click();
  }
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Hot to Trot' }).click();
  await host.locator('.modes').getByRole('button', { name: type }).click();
  await expect(host.getByText('Pigs with a head start')).toBeVisible();
  await host.getByRole('button', { name: 'Start the game' }).click();
};

for (const [type, style] of [['Classic', 'Pop art'], ['Dirty Tricks', 'Pub board game'], ['Share the Prize', 'Deck of cards'], ['Dirty Tricks', 'Wallpaper'], ['Share the Prize', 'Neon'], ['Classic', 'Plain']]) test(`three phones play a whole game of Hot to Trot, ${type}, in ${style}`, async ({ browser }) => {
  test.setTimeout(120_000);
  const all = await Promise.all([phone(browser), phone(browser, { viewport: { width: 375, height: 553 } }), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host);
  await join(mia, link, 'Mia');
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Shorter' }).click(); // four races
  await startPigs(host, style, type);
  await expect(mia.getByText('Race 1 of 4')).toBeVisible();

  const tap = (button) => button.click({ timeout: 1000 }).catch(() => {}); // it can go as we reach for it
  const over = host.getByRole('button', { name: 'Play again' });
  const deadline = Date.now() + 100_000;
  const move = type === 'Dirty Tricks' ? 'Trip' : 'Switch', did = { back: 0, Stick: 0, Double: 0, [move]: 0 };
  for (let i = 0; !(await over.isVisible()) && Date.now() < deadline; i++) {
    for (const [j, p] of all.entries()) {
      const back = p.getByRole('button', { name: /^Back a pig/ }), next = p.getByRole('button', { name: /^(On to|See who won|Level!|Still level)/ });
      const half = ['Stick', 'Double', move][(i + j) % 3], stick = p.getByRole('button', { name: /^Stick/ }), goBack = p.getByRole('button', { name: 'Go back' });
      if (await back.isVisible()) { await tap(p.locator('.lane').nth((i + j) % 4)); await tap(p.getByRole('button', { name: /^Back \w+ ?(Win|Share)/ })); did.back++; }
      else if (await goBack.isVisible()) await tap(goBack); // time ran out on us last time round
      else if (await stick.isVisible()) {
        await tap(p.getByRole('button', { name: new RegExp(`^${half}`) }));
        if (half === move) { await tap(p.locator('button.lane').nth(i % 3)); await tap(p.locator('.actions .btn').last()); }
        did[half]++;
      } else if (await next.isVisible()) await tap(next);
      expect(await noSideScroll(p)).toBe(true);
    }
  }
  for (const times of Object.values(did)) expect(times).toBeGreaterThan(0);
  for (const p of all) await expect(p.getByText(/wins?!/)).toBeVisible();
  expect(new Set(await Promise.all(all.map((p) => p.locator('.ranks').innerText()))).size).toBe(1);
  await over.click();
  await expect(mia.getByText('Race 1 of 4')).toBeVisible();
  for (const p of all) expect(p.errors).toEqual([]);
});

test('Hot to Trot plays the race out, keeps choices secret, and survives a reload', async ({ browser }) => {
  test.setTimeout(120_000);
  const [host, mia] = await Promise.all([phone(browser, { reducedMotion: 'no-preference' }), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await startPigs(host);
  const done = host.getByRole('button', { name: 'Back a pig' });
  await expect(done).toBeDisabled();
  await host.getByRole('button', { name: 'Gravy' }).click();
  await host.getByRole('button', { name: /^Back Gravy/ }).click();
  await expect(host.getByText('You’re on Gravy')).toBeVisible();
  await expect(mia.locator('.whosin li', { hasText: 'Sam' })).toContainText('Ready');
  await expect(mia.locator('.backers i')).toHaveCount(0); // not which pig
  await mia.reload();
  await mia.getByRole('button', { name: 'Biscuit' }).click();
  await mia.getByRole('button', { name: /^Back Biscuit/ }).click();
  await expect(mia.getByText('Halfway! What now?')).toBeVisible(); // straight there, with less motion
  await expect(host.locator('.run .hop')).toBeVisible();
  await expect(host.locator('.backers i')).toHaveCount(2);
  await expect(host.getByRole('button', { name: /^Stick/ })).toHaveCount(0);
  await host.getByRole('button', { name: /^Double/ }).click({ timeout: 20_000 });
  await expect(host.getByText('You doubled on Gravy')).toBeVisible();
  await expect(mia.getByText('Double', { exact: true })).toHaveCount(0);
  await mia.getByRole('button', { name: /^Switch/ }).click();
  await mia.getByRole('button', { name: 'Go back' }).click();
  await mia.getByRole('button', { name: /^Stick/ }).click();
  await expect(host.getByText('Race 1: run home')).toBeVisible();
  await expect(host.locator('.whosin li').first()).toContainText('2'); // doubling is paid, and the prize isn't given away
  await expect(host.locator('.whosin li').first()).toContainText('Double');
  const winner = await mia.locator('.sign h1').innerText();
  await mia.reload();
  await expect(mia.locator('.sign h1')).toHaveText(winner); // no running it again
  await expect(host.locator('.sign h1')).toHaveText(winner, { timeout: 60_000 });
  for (const p of [host, mia]) expect(p.errors).toEqual([]);
});

test('Dirty Tricks shows everyone who tripped which pig', async ({ browser }) => {
  test.setTimeout(120_000);
  const [host, mia] = await Promise.all([phone(browser, { reducedMotion: 'no-preference' }), phone(browser)]);
  await join(mia, await openRoom(host), 'Mia');
  await startPigs(host, null, 'Dirty Tricks');
  for (const [p, pig] of [[host, 'Gravy'], [mia, 'Biscuit']]) {
    await p.getByRole('button', { name: pig }).click();
    await p.getByRole('button', { name: new RegExp(`^Back ${pig}`) }).click();
  }
  await mia.getByRole('button', { name: /^Trip/ }).click();
  await mia.getByRole('button', { name: 'Gravy' }).click();
  await mia.getByRole('button', { name: /^Gravy ?Pay 1: back/ }).click();
  await expect(mia.getByText('You’re tripping Gravy')).toBeVisible();
  await host.getByRole('button', { name: /^Stick/ }).click({ timeout: 20_000 });
  await expect(host.getByText('Mia trips Gravy!')).toBeVisible();
  await expect(host.locator('.run .hop')).toContainText('−');
  await expect(host.locator('.sign h1')).toContainText('wins!', { timeout: 60_000 });
  for (const p of [host, mia]) expect(p.errors).toEqual([]);
});

/** Pulls back from the middle of the ice, by this many pixels, and lets go. */
async function pullBack(page, dx, dy) {
  const box = await page.locator('.arena').boundingBox({ timeout: 1000 }), x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2);
  await page.mouse.move(x + dx, y + dy);
  await page.mouse.up();
}

test('three phones, two without 3D, play a whole game of Pigs on Ice, and every phone changes to Pop art', async ({ browser }) => {
  test.setTimeout(150_000);
  const all = await Promise.all([phone(browser), phone(browser, { viewport: { width: 375, height: 553 } }), phone(browser)]);
  const [host, mia, tom] = all;
  const link = await openRoom(host, 'Sam', 'The White Swan', '/?scene=still'); // draws it flat, as a phone without WebGL2 does
  await join(mia, link.replace(/(\?[^#]*)?#/, '?scene=still#'), 'Mia');
  await join(tom, link, 'Tom');
  await host.getByRole('button', { name: 'Style' }).click();
  await host.getByRole('radio', { name: 'Neon' }).click();
  await host.getByRole('button', { name: 'Done' }).click();
  await host.getByRole('button', { name: 'Shorter' }).click();
  await host.getByRole('button', { name: 'Choose a game' }).click();
  await host.getByRole('button', { name: 'Choose Pigs on Ice' }).click(); // it has one type, so the rules are next
  await expect(host.getByText(/doesn’t come in Neon/)).toBeVisible();
  await host.getByRole('button', { name: 'Start the game' }).click();
  for (const p of all) await expect(p.locator('html')).toHaveAttribute('data-look', 'pop');
  for (const p of [host, mia]) await expect(p.locator('main.ice > canvas:not(.in3d)')).toHaveCount(1);
  const over = host.getByRole('button', { name: 'Play again' });
  const deadline = Date.now() + 130_000;
  while (!(await over.isVisible()) && Date.now() < deadline) {
    for (const p of all) {
      if (!(await p.getByText('Pull back, let go.').isVisible())) continue;
      if (p === tom) await p.getByRole('button', { name: 'Stay put' }).click({ timeout: 1000 }).catch(() => {});
      else await pullBack(p, p === host ? 0 : 6, p === host ? 98 : 60).catch(() => {});
      expect(await p.evaluate(() => [scrollY, document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth])).toEqual([0, 0, 0]);
    }
    await host.waitForTimeout(100);
  }
  for (const p of all) await expect(p.getByText(/wins?!/).first()).toBeVisible();
  const scores = await Promise.all(all.map((p) => p.locator('.ranks').innerText()));
  expect(new Set(scores).size).toBe(1);
  expect(scores[0]).not.toMatch(/^1\nTom/m); // staying on the edge never wins
  for (const p of all) expect(p.errors).toEqual([]);
  await host.getByRole('button', { name: 'Back to games' }).click();
  await expect(mia.locator('html')).toHaveAttribute('data-look', 'neon');
});
